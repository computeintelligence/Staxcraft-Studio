import { supabase, isUnauthorized, refreshSessionOnce } from '@/api/supabaseClient';
import { localBackendSource } from '@/lib/aiLocalBackend';
import { schemaSeed } from '@/lib/aiSeed';
import { missingCoreFiles, missingPlanParts, needsPlan, parsePlan, projectReadiness, schemaTables } from '@/lib/aiPlan';
import {
  looksIncomplete,
  mergeContinuation,
  missingLocalAssets,
  validateFiles,
  wiringIssues,
} from '@/lib/aiSyntax';

/**
 * Client half of the AI builder.
 *
 * The Edge Function performs one model step at a time (including silent
 * continuation of a cut-off file); this module runs the agent loop, applies the
 * tool calls to the project files, gates every result through a syntax check,
 * and assembles those files into the sandboxed document the preview renders.
 */

export const AI_MODEL_LABEL = 'Cloudflare AI';

export const STARTER_PROMPTS = [
  'A personal finance tracker with budgets, categories and monthly charts',
  'A recipe box where I can save recipes, search them and plan the week',
  'A habit tracker with streaks, a weekly grid and gentle reminders',
  'An invoice generator with line items, tax and a printable invoice',
  'A flashcard study app with decks, spaced repetition and progress',
  'A team standup board with today, blockers and done columns',
];

const MAX_STEPS = 24;
const MAX_REPAIRS = 2;
const MAX_COMPLETIONS = 2;
const PLACEHOLDER_RE =
  /(?:\/\/\s*\.\.\.\s*(?:rest|remaining|existing|unchanged|more)|#\s*\.\.\.\s*rest|\/\*\s*\.\.\.\s*(?:rest|remaining|existing)|<!--\s*\.\.\.\s*(?:rest|remaining|more|existing))/i;

export function normalizePath(value) {
  const path = String(value || '')
    .replace(/^\.?\//, '')
    .replace(/\\/g, '/')
    .replace(/[^\w./-]/g, '')
    .trim();
  return path || 'index.html';
}

export function fileLanguage(path) {
  if (/\.html?$/i.test(path)) return 'html';
  if (/\.css$/i.test(path)) return 'css';
  if (/\.js$/i.test(path)) return 'js';
  return 'text';
}

function escapeScript(text) {
  return String(text).replace(/<\/script/gi, '<\\/script');
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]));
}

/** Reports runtime errors, console output and storage back to the studio. */
function previewRuntime(storage) {
  const seed = JSON.stringify(storage || {}).replace(/</g, '\\u003c');
  return `(function () {
  var send = function (kind, message, extra) {
    try {
      parent.postMessage(Object.assign({ source: 'ai-preview', kind: kind, message: String(message).slice(0, 2000) }, extra || {}), '*');
    } catch (e) {}
  };
  window.addEventListener('error', function (event) {
    var target = event.target;
    if (target && target !== window && target.tagName) {
      var asset = String(target.src || target.href || '');
      send('error', 'Could not load ' + target.tagName.toLowerCase() + ': ' + asset.slice(0, 160), {
        origin: 'resource',
        url: asset.slice(0, 300)
      });
      return;
    }
    send('error', (event.message || 'Script error') + (event.lineno ? ' (line ' + event.lineno + ')' : ''), {
      origin: 'client',
      stack: String((event.error && event.error.stack) || '').slice(0, 1600),
      file: String(event.filename || ''),
      line: event.lineno || 0
    });
  }, true);
  window.addEventListener('unhandledrejection', function (event) {
    var reason = event.reason;
    send('error', 'Unhandled rejection: ' + ((reason && reason.message) || reason), {
      origin: 'promise',
      stack: String((reason && reason.stack) || '').slice(0, 1600)
    });
  });
  var originalError = console.error;
  console.error = function () {
    send('console', Array.prototype.map.call(arguments, function (value) {
      return (value && value.message) || String(value);
    }).join(' '), { origin: 'console' });
    originalError.apply(console, arguments);
  };

  // Network failures: a 4xx/5xx or a rejected request is the most common real
  // bug in a full-stack app, so it is reported with its status, URL and body.
  var nativeFetch = window.fetch;
  if (typeof nativeFetch === 'function') {
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : String((input && input.url) || '');
      return nativeFetch.call(window, input, init).then(function (response) {
        if (!response.ok) {
          response.clone().text().then(function (body) {
            send('error', 'Request failed with HTTP ' + response.status + ': ' + url.slice(0, 140) + '\\n' + String(body || '').slice(0, 600), {
              origin: 'network',
              status: response.status,
              url: url.slice(0, 300),
              body: String(body || '').slice(0, 900)
            });
          }).catch(function () {});
        }
        return response;
      }, function (error) {
        send('error', 'Request failed: ' + ((error && error.message) || error) + ' — ' + url.slice(0, 140), {
          origin: 'network',
          url: url.slice(0, 300)
        });
        throw error;
      });
    };
  }

  // The preview frame is sandboxed without a same-origin origin, so the real
  // localStorage throws. Back it with a store the parent keeps for this app.
  var data = ${seed};
  var persist = function () {
    try { parent.postMessage({ source: 'ai-preview', kind: 'storage', data: data }, '*'); } catch (e) {}
  };
  var api = {
    getItem: function (key) { key = String(key); return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null; },
    setItem: function (key, value) { data[String(key)] = String(value); persist(); },
    removeItem: function (key) { delete data[String(key)]; persist(); },
    clear: function () { data = {}; persist(); },
    key: function (index) { return Object.keys(data)[index] || null; }
  };
  Object.defineProperty(api, 'length', { get: function () { return Object.keys(data).length; } });
  try { Object.defineProperty(window, 'localStorage', { configurable: true, value: api }); } catch (e) {}
  try { Object.defineProperty(window, 'sessionStorage', { configurable: true, value: api }); } catch (e) {}
})();`;
}

/**
 * Click-to-edit inspector. Runs inside the sandboxed frame, so it reports the
 * picked element to the studio over postMessage instead of touching the DOM
 * from the parent.
 */
function inspectorRuntime() {
  return `(function () {
  if (window.__aiInspect) return;
  window.__aiInspect = true;
  var hovered = null;
  var badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;display:none;padding:3px 7px;border-radius:7px;background:#6f5bff;color:#fff;font:600 11px/1.5 ui-sans-serif,system-ui,-apple-system,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35);white-space:nowrap;max-width:80vw;overflow:hidden;text-overflow:ellipsis';
  var style = document.createElement('style');
  style.textContent = '[data-ai-inspect-hover]{outline:2px solid #8f7dff !important;outline-offset:2px !important;cursor:crosshair !important}';
  var mount = function () {
    document.documentElement.appendChild(style);
    document.documentElement.appendChild(badge);
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  var selectorFor = function (el) {
    if (!el || el.nodeType !== 1) return '';
    if (el.id) return '#' + el.id;
    var parts = [];
    var node = el;
    var depth = 0;
    while (node && node.nodeType === 1 && depth < 4) {
      var part = node.tagName.toLowerCase();
      var classes = Array.prototype.filter.call(node.classList || [], function (name) {
        return name && name.length < 40 && !/^(is-|has-|js-)/.test(name);
      }).slice(0, 2);
      if (classes.length) part += '.' + classes.join('.');
      var parent = node.parentElement;
      if (parent) {
        var sameTag = Array.prototype.filter.call(parent.children, function (child) {
          return child.tagName === node.tagName;
        });
        if (sameTag.length > 1) part += ':nth-of-type(' + (sameTag.indexOf(node) + 1) + ')';
      }
      parts.unshift(part);
      node = parent;
      depth += 1;
      if (node && node.id) { parts.unshift('#' + node.id); break; }
    }
    return parts.join(' > ');
  };

  var clearHover = function () {
    if (hovered) hovered.removeAttribute('data-ai-inspect-hover');
    hovered = null;
    badge.style.display = 'none';
  };

  document.addEventListener('mouseover', function (event) {
    var target = event.target;
    if (!target || target === badge || target.nodeType !== 1 || target === document.documentElement || target === document.body) return;
    if (hovered !== target) clearHover();
    hovered = target;
    target.setAttribute('data-ai-inspect-hover', '');
    var label = selectorFor(target);
    badge.textContent = label;
    var rect = target.getBoundingClientRect();
    var top = rect.top > 28 ? rect.top - 24 : rect.bottom + 6;
    badge.style.left = Math.max(4, Math.min(rect.left, window.innerWidth - 120)) + 'px';
    badge.style.top = Math.max(4, top) + 'px';
    badge.style.display = 'block';
  }, true);

  document.addEventListener('mouseleave', clearHover, true);

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || target.nodeType !== 1) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    var label = selectorFor(target);
    var text = String(target.innerText || target.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 160);
    try {
      parent.postMessage({
        source: 'ai-preview',
        kind: 'inspect',
        selector: label,
        tag: target.tagName.toLowerCase(),
        text: text,
        outerHTML: String(target.outerHTML || '').slice(0, 1500)
      }, '*');
    } catch (e) {}
    clearHover();
  }, true);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') clearHover();
  }, true);
})();`;
}

const EMPTY_DOCUMENT = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body>
    <main style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#0b0b12;color:#e8e8f0">
      <div style="text-align:center">
        <p style="font-size:14px;letter-spacing:.08em;text-transform:uppercase;opacity:.55">Base44 Studio</p>
        <h1 style="font-size:22px;margin:8px 0 0">Your app is being built…</h1>
      </div>
    </main>
  </body>
</html>`;

/**
 * The order generated scripts run in: helpers first, then components, then the
 * entry. Each file becomes its own `<script>`, so a broken file can never glue
 * itself onto the next one (the source of "Unexpected end of input" and
 * "async is not defined" in the preview).
 */
export function orderedScripts(files = {}) {
  const rank = (path) =>
    /^lib\//i.test(path) ? 0 : /^components\//i.test(path) ? 1 : /^app\.js$/i.test(path) ? 3 : 2;
  return Object.entries(files || {})
    .filter(([path, content]) => /\.js$/i.test(path) && typeof content === 'string')
    .map(([path, content], index) => ({ path, content, index }))
    .sort((a, b) => rank(a.path) - rank(b.path) || a.index - b.index);
}

/**
 * Drops the `<link>`/`<script>` tags that point at local files, which are
 * inlined below and would otherwise 404 inside the preview. Repeats until
 * nothing changes: one pass can leave a tag behind when a removed tag sits
 * inside another one.
 */
function stripLocalAssetTags(input) {
  const patterns = [
    /<link\b[^>]*href=["'](?:\.\/)?[^"':]+\.css["'][^>]*>/gi,
    /<script\b[^>]*src=["'](?:\.\/)?[^"':]+\.js["'][^>]*>\s*<\/script>/gi,
  ];
  let text = String(input);
  let previous = '';
  while (text !== previous) {
    previous = text;
    for (const pattern of patterns) text = text.replace(pattern, '');
  }
  return text;
}

/**
 * Turns the project files into one self-contained document.
 * `runtime: false` produces the clean export (no preview hooks, no inspector).
 */
export function assembleDocument(files = {}, options = {}) {
  const { storage, inspect = false, runtime = true } = options;
  const html = String(files['index.html'] || '').trim();
  const css = Object.entries(files)
    .filter(([path]) => /\.css$/i.test(path))
    .map(([, content]) => String(content))
    .join('\n\n');
  const scripts = orderedScripts(files);

  let doc = html || EMPTY_DOCUMENT;
  if (!/<!doctype/i.test(doc)) doc = `<!doctype html>\n${doc}`;
  if (!/<meta[^>]+viewport/i.test(doc)) {
    doc = /<head[^>]*>/i.test(doc)
      ? doc.replace(/<head[^>]*>/i, (match) => `${match}<meta name="viewport" content="width=device-width, initial-scale=1" />`)
      : `<head><meta name="viewport" content="width=device-width, initial-scale=1" /></head>${doc}`;
  }

  // Local files are inlined below, so their tags would only 404 inside srcdoc.
  doc = stripLocalAssetTags(doc);

  const head = [];
  if (runtime) {
    head.push(`<script>${escapeScript(previewRuntime(storage))}</script>`);
    // The data layer runs before the app's scripts so a full-stack app can
    // query it on load, with rows seeded from the generated schema.
    head.push(
      `<script data-ai-backend="local">${escapeScript(localBackendSource(schemaTables(files), schemaSeed(files)))}</script>`
    );
    if (inspect) head.push(`<script>${escapeScript(inspectorRuntime())}</script>`);
  }
  if (css) head.push(`<style data-ai-file="styles.css">${css}</style>`);
  const script = scripts
    .map(({ path, content }) => `<script data-ai-file="${path}">${escapeScript(content)}</script>`)
    .join('\n');

  const injected = head.join('');
  doc = /<\/head>/i.test(doc)
    ? doc.replace(/<\/head>/i, `${injected}</head>`)
    : `<head>${injected}</head>${doc}`;
  doc = /<\/body>/i.test(doc) ? doc.replace(/<\/body>/i, `${script}</body>`) : `${doc}${script}`;
  return doc;
}

/** A single portable `.html` file with every local asset inlined. */
export function buildStandaloneHtml(name, files) {
  let doc = assembleDocument(files, { runtime: false });
  if (!/<title[^>]*>[^<]*\S[^<]*<\/title>/i.test(doc)) {
    const title = escapeHtml(name || 'App');
    doc = /<head[^>]*>/i.test(doc)
      ? doc.replace(/<head[^>]*>/i, (match) => `${match}<title>${title}</title>`)
      : doc;
  }
  return doc;
}

const storageKey = (projectId) => `ai-preview-storage:${projectId || 'draft'}`;

export function readPreviewStorage(projectId) {
  try {
    const raw = localStorage.getItem(storageKey(projectId));
    const value = raw ? JSON.parse(raw) : {};
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

export function writePreviewStorage(projectId, data) {
  try {
    localStorage.setItem(storageKey(projectId), JSON.stringify(data || {}));
  } catch {
    /* storage can be full or blocked; the preview just stops persisting */
  }
}

function invokeError(message, status = 0) {
  return Object.assign(new Error(message), { status });
}

/** Reads the real reason out of a failed function response, whatever its shape. */
async function readFailure(error) {
  const response = error?.context;
  const status = Number(response?.status || 0);
  let message = '';
  let code = '';

  if (response) {
    try {
      const body = await response.clone().json();
      message = String(body?.error || body?.message || body?.msg || '');
      code = String(body?.code || '');
      if (!message && body?.code) message = String(body.code);
    } catch {
      try {
        message = String(await response.clone().text()).trim().slice(0, 300);
      } catch {
        /* the response carried no readable body */
      }
    }
  }

  if (status === 401 || status === 403) return invokeError('Your session expired — please sign in again.', status);
  if (/worker_limit|idle_timeout/i.test(message)) {
    return invokeError('The build step ran out of time. Try again, or ask for a smaller change.', status);
  }
  if (!message) {
    message = status
      ? `The AI service answered with HTTP ${status}. Try again in a moment.`
      : error?.message || 'The AI request failed.';
  }
  const failure = invokeError(message, status);
  if (code) failure.code = code;
  return failure;
}

async function invoke(mode, payload, signal) {
  const body = { mode, ...payload };
  let { data, error } = await supabase.functions.invoke('aiBuilder', { body, signal });

  // Same recovery as the build calls: a 401 means the request carried no valid
  // session, so refresh the token once and repeat before reporting a sign-in
  // problem to a user who is signed in.
  if (error && isUnauthorized(error) && !signal?.aborted && (await refreshSessionOnce())) {
    ({ data, error } = await supabase.functions.invoke('aiBuilder', { body, signal }));
  }

  if (error) throw await readFailure(error);
  return data || {};
}

/**
 * A failed step is retried once. Only a dead session or a request the service
 * refused outright is skipped, because repeating those cannot succeed.
 */
function worthRetrying(error) {
  if (error?.name === 'AbortError') return false;
  const status = Number(error?.status || 0);
  return !(status === 401 || status === 403 || status === 413);
}

/**
 * Every step is retried once before it is surfaced: the files are untouched, so
 * repeating it is safe, and a slow, flaky or empty step no longer loses a build.
 */
async function invokeWithRetry(mode, payload, signal, onRetry) {
  try {
    return await invoke(mode, payload, signal);
  } catch (error) {
    if (error?.name === 'AbortError' || !worthRetrying(error)) throw error;
    onRetry?.();
    return invoke(mode, payload, signal);
  }
}

/**
 * Live Workers AI availability for the account, probed by the Edge Function
 * with a one-token request. Used to show the real state in the studio and to
 * clear a quota error once Cloudflare restores the free allocation.
 */
export async function checkAiStatus() {
  try {
    const data = await invoke('status', {});
    return {
      available: Boolean(data.available),
      reason: String(data.reason || ''),
      detail: String(data.detail || ''),
      checkedAt: String(data.checkedAt || ''),
    };
  } catch (error) {
    return {
      available: false,
      reason: error?.code === 'quota' ? 'quota' : 'unreachable',
      detail: String(error?.message || ''),
      checkedAt: '',
    };
  }
}

function parseArgs(call) {
  try {
    const parsed = JSON.parse(call?.function?.arguments || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

/** Applies one tool call to the working file set. */
function applyCall(call, files, emit) {
  const name = String(call?.function?.name || '');
  const args = parseArgs(call);
  let working = files;
  let result = '';
  let finish = false;

  if (name === 'write_file') {
    const path = normalizePath(args.path);
    const content = String(args.content ?? '');
    // An unreadable or empty write_file must never blank a file that already
    // exists — the model is asked to send it again instead.
    if (!content.trim()) {
      return {
        working,
        result: `Refused: write_file for ${path} carried no content, so nothing was saved. Send the complete file with write_file.`,
        finish,
        args,
      };
    }
    if (PLACEHOLDER_RE.test(content)) {
      return { working, result: `Refused: ${path} contained a placeholder comment. Write the complete file content with no "rest of code" markers.`, finish, args };
    }
    working = { ...working, [path]: content };
    emit({ type: 'file', path, content });
    result = `Saved ${path} (${content.length} characters).`;
  } else if (name === 'replace_code_block' || name === 'replace_in_file') {
    const path = normalizePath(args.path);
    const search = String(args.search_block ?? args.find ?? '');
    const replacement = String(args.replace_block ?? args.replace ?? '');
    const current = working[path];
    if (typeof current !== 'string') {
      result = `${path} does not exist. Use write_file instead.`;
    } else if (!search) {
      result = 'search_block was empty. Copy the exact text to replace from the file.';
    } else if (!current.includes(search)) {
      result = `That exact text was not found in ${path}. Read the file, then retry with a verbatim snippet or use write_file.`;
    } else if (current.indexOf(search) !== current.lastIndexOf(search)) {
      result = `That text appears more than once in ${path}. Include more surrounding text so it is unique.`;
    } else if (PLACEHOLDER_RE.test(replacement)) {
      result = 'Refused: replace_block contained a placeholder comment. Write the real replacement code.';
    } else {
      const next = current.replace(search, () => replacement);
      working = { ...working, [path]: next };
      emit({ type: 'file', path, content: next });
      result = `Updated ${path}.`;
    }
  } else if (name === 'read_file') {
    const path = normalizePath(args.path);
    result = Object.prototype.hasOwnProperty.call(working, path) ? working[path] : `${path} does not exist.`;
  } else if (name === 'list_files') {
    result = Object.keys(working).join(', ') || 'No files yet.';
  } else if (name === 'delete_file') {
    const path = normalizePath(args.path);
    const next = { ...working };
    delete next[path];
    working = next;
    emit({ type: 'delete', path });
    result = `Deleted ${path}.`;
  } else if (name === 'finish') {
    finish = true;
    result = 'Build finished.';
  } else {
    result = `Unknown tool: ${name}`;
  }

  return { working, result, finish, args, name };
}

/**
 * The repair turn gets the error and a ±40-line window around it instead of the
 * whole project, so a patch is one small, fast request.
 */
export function fileWindow(content, line, radius = 40) {
  const lines = String(content || '').split('\n');
  const at = Math.min(Math.max(1, Number(line) || 1), Math.max(1, lines.length));
  const start = Math.max(1, at - radius);
  const end = Math.min(lines.length, at + radius);
  return { start, end, text: lines.slice(start - 1, end).join('\n') };
}

/** Applies the model's `{ file, search_block, replace_block }` patch. */
export function applyPatch(files, patch) {
  const path = normalizePath(patch?.file);
  const search = String(patch?.search_block ?? '');
  const replacement = String(patch?.replace_block ?? '');
  const current = files?.[path];
  if (typeof current !== 'string' || !search || !current.includes(search)) return null;
  if (PLACEHOLDER_RE.test(replacement)) return null;
  const index = current.indexOf(search);
  return { ...files, [path]: current.slice(0, index) + replacement + current.slice(index + search.length) };
}

function toolResult(call, content) {
  return {
    role: 'tool',
    tool_call_id: String(call?.id || call?.function?.name || 'tool'),
    content: String(content).slice(0, 20_000),
  };
}

function withFiles(working, emit) {
  emit({ type: 'files', files: working });
}

/** The instruction that turns the plan into the build turn. */
function buildInstruction(plan, isNew) {
  return [
    'Implement this Full-Stack Build Plan exactly — every page, table, endpoint and state it lists.',
    plan.text,
    isNew
      ? 'Write one file per turn, in this order: schema.sql (when the plan has data), index.html, styles.css, lib/*.js, components/*.js (one screen each), app.js last as the entry that wires them, then any api/*.ts. Every file stays small — complete files only, no placeholders, no stubs.'
      : 'Change only what the plan adds. Use replace_code_block on the existing files and keep everything that already works.',
    'Call finish when every planned page, table and handler exists and the code is valid.',
  ].join('\n\n');
}

/**
 * Runs the agent until it finishes, stops calling tools, or runs out of steps.
 * `onEvent` receives progress for the UI: status, thinking, text, file, delete,
 * model, files.
 */
export async function runAgent({ messages, files = {}, onEvent = (_event) => {}, signal = null, plan: existingPlan = null, model: chosenModel = '' }) {
  const emit = onEvent;
  let working = { ...files };
  // A retry replays a transcript that already contains tool turns; keep their
  // metadata so the model API accepts it.
  let conversation = messages.map(({ role, content, tool_calls, tool_call_id }) => ({
    role,
    content,
    ...(tool_calls ? { tool_calls } : {}),
    ...(tool_call_id ? { tool_call_id } : {}),
  }));
  let model = '';
  let summary = '';
  let name = '';
  let plan = existingPlan && existingPlan.text ? existingPlan : null;
  let stack = plan?.stack || 'static';
  let completions = 0;
  let missingAttempts = 0;
  let wiringAttempts = 0;
  const isNew = Object.keys(working).length === 0;
  const requestText = String(
    [...messages].reverse().find((message) => message.role === 'user')?.content || ''
  );

  // One exit for every path, so a stopped or failed run still returns the files
  // written so far, the transcript to resume from, and an actionable error.
  const finishRun = (extra = {}) => {
    const finalCheck = validateFiles(working);
    const stillMissing = missingCoreFiles(working);
    const wiring = wiringIssues(working);
    if (!summary) {
      summary =
        !stillMissing.length && !wiring.length && finalCheck.ok
          ? 'Your app is built and previewing. Ask for a change to refine it.'
          : 'The build stopped before the agent finished. Retry the step to continue.';
    }
    if (!extra.failed && stillMissing.length) {
      summary = `The build stopped before the screens were written — ${stillMissing.join(', ')} ${stillMissing.length === 1 ? 'is' : 'are'} missing. Retry the step to continue.`;
    }
    const readiness = projectReadiness(working, plan);
    return {
      files: working,
      messages: [...conversation, { role: 'assistant', content: summary }],
      summary,
      name,
      model,
      plan,
      stack: plan?.stack === 'fullstack' || readiness.level === 'fullstack' ? 'fullstack' : stack,
      readiness,
      valid: finalCheck.ok,
      errors: finalCheck.ok ? [] : finalCheck.errors,
      failed: Boolean(extra.failed),
      error: String(extra.error || ''),
      errorCode: String(extra.errorCode || ''),
      retryMessages: extra.retryMessages || null,
    };
  };

  // A syntax error is repaired with one surgical patch: the failing file, the
  // error and a ±40-line window go to the model, which answers with
  // `{ file, search_block, replace_block }`. No full-file rewrite, so a fix
  // lands in seconds and cannot introduce a fresh truncation.
  const repairSyntax = async (initialErrors) => {
    let current = initialErrors;
    for (let attempt = 1; attempt <= MAX_REPAIRS; attempt += 1) {
      const target = current[0];
      if (!target) return validateFiles(working).ok;
      const started = Date.now();
      const win = fileWindow(working[target.file], target.line);
      emit({
        type: 'status',
        label: `Patching ${target.file} line ${target.line} (Attempt ${attempt}/${MAX_REPAIRS})…`,
      });

      let reply;
      try {
        reply = await invokeWithRetry(
          'repair',
          {
            error: target.message,
            file: target.file,
            line: target.line,
            window: win.text,
            windowStart: win.start,
            model: chosenModel,
          },
          signal,
          () => emit({ type: 'status', label: 'The model was slow — retrying the patch…' })
        );
      } catch (error) {
        if (error?.name === 'AbortError') throw error;
        // The repair could not run: keep the files and report the syntax
        // error, which the studio surfaces with its own Fix action.
        emit({ type: 'status', label: 'The repair step failed — keeping your files.' });
        break;
      }
      if (reply.model && reply.model !== model) {
        model = reply.model;
        emit({ type: 'model', model });
      }
      if (reply.fallback) emit({ type: 'fallback', requested: reply.requestedModel, model: reply.model });

      const patched = applyPatch(working, reply.patch);
      if (!patched) {
        emit({ type: 'status', label: 'The patch did not match the file — asking again…' });
        continue;
      }
      const path = normalizePath(reply.patch.file);
      working = patched;
      emit({ type: 'file', path, content: working[path] });

      const check = validateFiles(working);
      if (check.ok) {
        withFiles(working, emit);
        emit({ type: 'status', label: `Patched ${path} in ${((Date.now() - started) / 1000).toFixed(1)}s.` });
        return true;
      }
      current = check.errors;
    }
    return validateFiles(working).ok;
  };

  // 1. Architect-first: a Full-Stack Build Plan before the first file of a new
  // app, and before a major feature on an existing one.
  if (needsPlan(requestText, isNew)) {
    emit({ type: 'status', label: isNew ? 'Planning the full-stack build…' : 'Planning this feature…' });
    try {
      const reply = await invoke('plan', { messages: conversation.slice(-3), files: working, model: chosenModel }, signal);
      if (reply.model) {
        model = reply.model;
        emit({ type: 'model', model });
      }
      if (reply.fallback) emit({ type: 'fallback', requested: reply.requestedModel, model: reply.model });
      const parsed = parsePlan(reply.plan);
      if (parsed) {
        plan = parsed;
        stack = parsed.stack;
        emit({ type: 'plan', plan: parsed });
        conversation = [
          ...conversation,
          { role: 'assistant', content: parsed.text },
          { role: 'user', content: buildInstruction(parsed, isNew) },
        ];
      }
    } catch (error) {
      if (error?.name === 'AbortError') throw error;
      // A missing plan is not fatal: the build continues without one.
    }
  }

  // A model that stops early leaves index.html pointing at a file that was
  // never written; send it back instead of showing a half-built app.
  const requestMissing = (missing) => {
    // A model that keeps naming a file differently would otherwise burn the
    // whole step budget re-asking for it; two nudges are enough.
    if (missingAttempts >= 2) return false;
    missingAttempts += 1;
    const list = missing.join(' and ');
    emit({ type: 'status', label: `Writing ${list}…` });
    conversation = [
      ...conversation,
      {
        role: 'user',
        content: `index.html loads ${list}, but ${missing.length === 1 ? 'that file does' : 'those files do'} not exist yet. Write ${list} now with write_file using the complete file content, then call finish.`,
      },
    ];
  };

  // A full-stack plan is only done when its schema and edge functions exist.
  const requestGaps = () => {
    if (completions >= MAX_COMPLETIONS) return false;
    const gaps = missingPlanParts(working, plan);
    if (!gaps.length) return false;
    completions += 1;
    emit({ type: 'status', label: `Completing the plan — writing ${gaps.join(' and ')}…` });
    conversation = [
      ...conversation,
      {
        role: 'user',
        content: `The plan is not complete: ${gaps.join(', ')} ${gaps.length === 1 ? 'is' : 'are'} missing. Write ${gaps.join(', ')} now with write_file — complete and valid, matching the tables and calls already in the app — then call finish again.`,
      },
    ];
    return true;
  };

  // The completion gate: a build that renders but does nothing is not done.
  const requestWiring = (issues) => {
    if (wiringAttempts >= 2) return false;
    wiringAttempts += 1;
    emit({ type: 'status', label: 'Checking that every control is wired…' });
    conversation = [
      ...conversation,
      {
        role: 'user',
        content: `The build is not complete yet:\n- ${issues.join('\n- ')}\nFix these with replace_code_block or write_file — complete files only — then call finish again.`,
      },
    ];
    return true;
  };

  const droppedNote =
    'A write_file in your last turn could not be read (its arguments were incomplete), so it was not applied. Re-send that file with write_file, keeping it inside the size budget.';

  /**
   * Asks for the tail of a file that stopped mid-way and stitches it on. Used
   * both for a `write_file` the function salvaged and for any file the model
   * left open when it ran out of tokens.
   */
  const continueFile = async (path, content) => {
    let current = String(content || '');
    for (let round = 0; round < 2 && looksIncomplete(path, current); round += 1) {
      emit({ type: 'status', label: `Completing ${path}…` });
      try {
        const more = await invokeWithRetry('continue', { path, content: current, model: chosenModel }, signal, () =>
          emit({ type: 'status', label: `The model was slow — retrying ${path}…` })
        );
        if (more.model && more.model !== model) {
          model = more.model;
          emit({ type: 'model', model });
        }
        if (more.fallback) emit({ type: 'fallback', requested: more.requestedModel, model: more.model });
        current = mergeContinuation(current, String(more.text || ''));
      } catch (error) {
        if (error?.name === 'AbortError') throw error;
        // The syntax gate below sends the incomplete file to a repair turn.
        break;
      }
    }
    return current;
  };

  // 2. The tool loop.
  for (let step = 0; step < MAX_STEPS; step += 1) {
    emit({
      type: 'status',
      label: step === 0 ? (isNew ? 'Writing the app files…' : 'Reading the current app…') : 'Thinking about the next step…',
    });

    let reply;
    try {
      reply = await invokeWithRetry('build', { messages: conversation, files: working, model: chosenModel }, signal, () =>
        emit({ type: 'status', label: 'The model was slow — retrying this step…' })
      );
    } catch (error) {
      if (error?.name === 'AbortError') throw error;
      // The step failed twice. Nothing is lost: every file already written is
      // saved, and the transcript to resume from is returned to the studio.
      const message = error?.message || 'The AI request failed.';
      emit({ type: 'status', label: 'This step failed — your files are saved.' });
      // The reason rides on the error card; the transcript keeps the state, so
      // the same long message is not printed twice in the panel.
      summary = 'That step failed, so nothing new was written. Your files are saved — retry the step, or resume the build to carry on.';
      return finishRun({ failed: true, error: message, errorCode: error?.code || '', retryMessages: conversation });
    }
    if (reply.model && reply.model !== model) {
      model = reply.model;
      emit({ type: 'model', model });
    }
    // The chosen model could not run (paid plan / unavailable), so the account
    // answered on a fallback — the studio says so instead of hiding it.
    if (reply.fallback) emit({ type: 'fallback', requested: reply.requestedModel, model: reply.model });
    if (reply.continuations > 0) emit({ type: 'status', label: 'Completing a long file…' });

    const text = String(reply.message?.content || '').trim();
    if (text) emit({ type: 'text', text });

    const truncated = reply.truncated && reply.truncated.path ? reply.truncated : null;
    const calls = Array.isArray(reply.message?.tool_calls) ? reply.message.tool_calls : [];
    const dropped = Number(reply.dropped || 0) > 0;

    if (!calls.length && !truncated) {
      // Nothing usable came back. Ask once more for the unreadable file, then
      // check the real completion gates instead of ending on a silent step.
      if (dropped) {
        conversation = [...conversation, { role: 'user', content: droppedNote }];
        continue;
      }
      const missing = missingLocalAssets(working);
      if (missing.length && requestMissing(missing)) continue;
      if (requestGaps()) continue;
      const wiring = wiringIssues(working);
      if (wiring.length && requestWiring(wiring)) continue;
      summary = text || 'Done.';
      const check = validateFiles(working);
      if (!check.ok) {
        emit({ type: 'status', label: 'Validating the generated code…' });
        const repaired = await repairSyntax(check.errors);
        if (!repaired) {
          summary = 'The generated code did not pass the syntax check. Retry the step, or ask for a fix.';
          return finishRun({ failed: true, error: summary, retryMessages: conversation });
        }
      }
      break;
    }

    // Only a real tool turn joins the transcript. A cut-off file with no calls
    // is completed below and reported as a user message, so a request never
    // ends on an assistant turn (which the model API cannot continue from).
    if (calls.length) conversation = [...conversation, { role: 'assistant', content: text, tool_calls: calls }];

    // A file that hit the token limit comes back as text so far; ask for the
    // rest and merge it before anything is validated or rendered.
    if (truncated) {
      const path = normalizePath(truncated.path);
      const content = await continueFile(path, String(truncated.content || ''));
      working = { ...working, [path]: content };
      emit({ type: 'file', path, content });
      if (!calls.length) {
        conversation = [
          ...conversation,
          {
            role: 'user',
            content: `${path} is saved and complete (${content.length} characters). Continue with the next planned file, or call finish when every file exists and is valid.`,
          },
        ];
      }
    }

    let finished = false;
    let finishArgs = null;
    const written = [];
    for (const call of calls) {
      const toolName = String(call?.function?.name || '');
      if (toolName === 'write_file') emit({ type: 'status', label: `Writing ${normalizePath(parseArgs(call).path)}…` });
      else if (toolName === 'replace_code_block' || toolName === 'replace_in_file') {
        emit({ type: 'status', label: `Editing ${normalizePath(parseArgs(call).path)}…` });
      } else if (toolName === 'read_file') emit({ type: 'status', label: 'Reading the current files…' });

      const applied = applyCall(call, working, emit);
      working = applied.working;
      if (applied.name === 'write_file' || applied.name === 'replace_code_block' || applied.name === 'replace_in_file') {
        written.push(normalizePath(applied.args?.path));
      }
      if (applied.finish) {
        finished = true;
        finishArgs = applied.args;
      }
      conversation = [...conversation, toolResult(call, applied.result)];
    }
    if (dropped) conversation = [...conversation, { role: 'user', content: droppedNote }];

    // The model ran out of tokens while writing: finish any file it left open
    // before the syntax gate sees it, instead of reporting a broken build.
    if (reply.finish_reason === 'length') {
      for (const path of [...new Set(written)]) {
        const content = working[path];
        if (typeof content !== 'string' || !looksIncomplete(path, content)) continue;
        working = { ...working, [path]: await continueFile(path, content) };
        emit({ type: 'file', path, content: working[path] });
      }
    }

    withFiles(working, emit);

    const check = validateFiles(working);
    if (!check.ok) {
      emit({ type: 'status', label: 'Validating the generated code…' });
      const repaired = await repairSyntax(check.errors);
      if (!repaired) {
        summary = 'The generated code did not pass the syntax check. Retry the step, or ask for a fix.';
        return finishRun({ failed: true, error: summary, retryMessages: conversation });
      }
    }

    // A finished build is still checked for the wiring the preview cannot see:
    // every referenced asset exists and the controls actually do something.
    if (finished) {
      const missing = missingLocalAssets(working);
      if (missing.length && requestMissing(missing)) continue;
      if (requestGaps()) continue;
      const wiring = wiringIssues(working);
      if (wiring.length && requestWiring(wiring)) continue;
      summary = String(finishArgs?.summary || text || 'Your app is ready.');
      name = String(finishArgs?.name || '');
      stack = String(finishArgs?.stack || stack);
      break;
    }
  }

  return finishRun();
}

/** A friendly project name from the first request, used until the model names the app. */
export function nameFromPrompt(prompt) {
  const words = String(prompt || '')
    .replace(/[^\w\s'-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6)
    .join(' ');
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : 'Untitled app';
}

export function downloadHtml(name, files) {
  const blob = new Blob([buildStandaloneHtml(name, files)], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${String(name || 'app').replace(/[^\w-]+/g, '-').toLowerCase()}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
