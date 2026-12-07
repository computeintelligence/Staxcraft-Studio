import { parse } from 'acorn';

/**
 * Syntax gate for generated code.
 *
 * Every JavaScript file and every inline `<script>` block in index.html is
 * parsed with Acorn before it is handed to the preview, so a truncated or
 * unbalanced file is caught with its exact line instead of surfacing as
 * "Uncaught SyntaxError: Unexpected end of input" in the sandbox.
 */

const SCRIPT_TAG = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
const SKIP_TYPES = /^(application\/(?:ld\+)?json|importmap|speculationrules|text\/template)$/i;

function scriptType(attributes) {
  const match = /type\s*=\s*["']([^"']+)["']/i.exec(attributes || '');
  return match ? match[1].trim() : '';
}

/** Line number (1-based) of a character offset. */
function lineAt(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i += 1) {
    if (text[i] === '\n') line += 1;
  }
  return line;
}

function snippetAt(code, line, radius = 2) {
  const lines = String(code || '').split('\n');
  const start = Math.max(0, line - 1 - radius);
  const end = Math.min(lines.length, line + radius);
  return lines
    .slice(start, end)
    .map((text, offset) => `${start + offset + 1} | ${text}`)
    .join('\n');
}

function parseError(code, sourceType) {
  try {
    parse(code, {
      ecmaVersion: 'latest',
      sourceType,
      allowAwaitOutsideFunction: true,
      allowHashBang: true,
      locations: true,
    });
    return null;
  } catch (error) {
    const line = error?.loc?.line || 1;
    const column = (error?.loc?.column ?? 0) + 1;
    const message = String(error?.message || 'Invalid JavaScript').replace(/\s*\(\d+:\d+\)\s*$/, '');
    return { line, column, message };
  }
}

/** Every inline script block in an HTML document, with its start line. */
export function inlineScripts(html) {
  const text = String(html || '');
  const blocks = [];
  SCRIPT_TAG.lastIndex = 0;
  let match = SCRIPT_TAG.exec(text);
  while (match) {
    const attributes = match[1] || '';
    const code = match[2] || '';
    const type = scriptType(attributes);
    const hasSrc = /\bsrc\s*=/i.test(attributes);
    const openTagEnd = match.index + match[0].indexOf('>') + 1;
    const startLine = lineAt(text, openTagEnd);
    if (!hasSrc && code.trim() && !SKIP_TYPES.test(type)) {
      blocks.push({ code, startLine, sourceType: type === 'module' ? 'module' : 'script' });
    }
    match = SCRIPT_TAG.exec(text);
  }
  return blocks;
}

/**
 * Validates the project's JavaScript. Returns `{ ok, errors }` where each error
 * carries the file, line, message and a short code snippet for the repair turn.
 */
export function validateFiles(files = {}) {
  const errors = [];

  const scripts = Object.entries(files || {})
    .filter(([path, content]) => /\.js$/i.test(path) && typeof content === 'string')
    .map(([path, content]) => ({ path, content }));

  scripts.forEach(({ path, content }) => {
    const problem = parseError(content.replace(/^\uFEFF/, ''), 'script');
    if (problem) {
      errors.push({
        file: path,
        line: problem.line,
        column: problem.column,
        message: problem.message,
        snippet: snippetAt(content, problem.line),
      });
    }
  });

  const html = files?.['index.html'];
  if (typeof html === 'string') {
    inlineScripts(html).forEach(({ code, startLine, sourceType }) => {
      const problem = parseError(code, sourceType);
      if (problem) {
        const line = startLine + problem.line - 1;
        errors.push({
          file: 'index.html',
          line,
          column: problem.column,
          message: problem.message,
          snippet: snippetAt(html, line),
        });
      }
    });
  }

  return { ok: errors.length === 0, errors: errors.slice(0, 3) };
}

/** The text a repair turn sends back to the agent. */
export function describeErrors(errors = []) {
  return errors
    .map(
      (error) =>
        `${error.file} — line ${error.line}, column ${error.column}: ${error.message}\n${error.snippet}`
    )
    .join('\n\n');
}

/**
 * Local files index.html loads but the project does not contain. A model that
 * stops early leaves `./app.js` dangling, and the app then renders without any
 * behaviour — so the agent is sent back to write them.
 */
export function missingLocalAssets(files = {}) {
  const html = String(files?.['index.html'] || '');
  const referenced = new Set();
  for (const match of html.matchAll(/<script\b[^>]*\bsrc=["'](?:\.\/)?([^"':]+\.js)["']/gi)) {
    referenced.add(match[1]);
  }
  for (const match of html.matchAll(/<link\b[^>]*\bhref=["'](?:\.\/)?([^"':]+\.css)["']/gi)) {
    referenced.add(match[1]);
  }
  return [...referenced].filter((path) => !Object.prototype.hasOwnProperty.call(files, path));
}

/**
 * The completion gate: what a build must satisfy before it is called finished.
 * A build that renders but does nothing is not done, so this checks the wiring
 * the preview cannot infer — every referenced asset exists, index.html actually
 * loads the behaviour, and a page with controls has something listening.
 */
export function wiringIssues(files = {}) {
  const issues = [];
  const html = String(files?.['index.html'] || '');
  // Generated apps are modular (lib/, components/, app.js), so the wiring is
  // judged across every script, not only the entry file.
  const jsFiles = Object.entries(files || {}).filter(
    ([path, content]) => /\.js$/i.test(path) && typeof content === 'string' && content.trim()
  );
  const app = jsFiles.map(([, content]) => content).join('\n');
  if (!html.trim()) return issues;

  missingLocalAssets(files).forEach((path) => issues.push(`index.html loads ${path}, but ${path} does not exist.`));
  jsFiles
    .map(([path]) => path)
    .filter((path) => !new RegExp(`<script\\b[^>]*\\bsrc=["'](?:\\./)?${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`, 'i').test(html))
    .forEach((path) => issues.push(`index.html never loads ./${path}, so that script does not run.`));

  // A document or stylesheet that stops mid-way still renders, so the gate
  // names it instead of shipping a half-drawn app.
  if (looksIncomplete('index.html', html)) issues.push('index.html is cut off before it closes — write the complete document.');
  const css = String(files?.['styles.css'] || '');
  if (css.trim() && looksIncomplete('styles.css', css)) issues.push('styles.css is cut off — close every rule.');

  if (app.trim() && !/<script\b[^>]*\bsrc=["'](?:\.\/)?[^"':]+\.js["']/i.test(html)) {
    issues.push('index.html loads no local script, so no behaviour runs.');
  }

  const controls = (html.match(/<(button|form|input|select|textarea)\b/gi) || []).length;
  const listeners =
    (app.match(/addEventListener\s*\(/g) || []).length +
    (app.match(/\bon(click|submit|change|input)\s*=/gi) || []).length;
  if (controls > 0 && app.trim() && listeners === 0) {
    issues.push('app.js registers no event listeners, so the buttons and forms do nothing.');
  }

  return issues;
}

/** True when every bracket, string and comment in the source is closed. */
export function isBalancedSource(source, kind = 'js') {
  const src = String(source || '');
  const stack = [];
  let quote = null;
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    const next = src[i + 1];
    if (quote) {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === quote) {
        quote = null;
        i += 1;
        continue;
      }
      if (quote === '`' && ch === '$' && next === '{') {
        stack.push('${');
        quote = null;
        i += 2;
        continue;
      }
      i += 1;
      continue;
    }
    if (ch === '/' && next === '/') {
      const nl = src.indexOf('\n', i);
      i = nl === -1 ? src.length : nl;
      continue;
    }
    if (ch === '/' && next === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end === -1 ? src.length : end + 2;
      continue;
    }
    if (ch === '"' || ch === "'" || (ch === '`' && kind === 'js')) {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === '{' || ch === '(' || ch === '[') {
      stack.push(ch);
      i += 1;
      continue;
    }
    if (ch === '}' || ch === ')' || ch === ']') {
      const open = stack.pop();
      const pair = { '}': '{', ')': '(', ']': '[' };
      if (open !== pair[ch] && open !== '${') return false;
      i += 1;
      continue;
    }
    i += 1;
  }
  return stack.length === 0 && quote === null;
}

/** A generated file that still needs its tail continued. */
export function looksIncomplete(path, content) {
  const text = String(content || '');
  if (!text.trim()) return true;
  if (/\.html?$/i.test(path)) {
    const openScripts = (text.match(/<script\b/gi) || []).length;
    const closeScripts = (text.match(/<\/script>/gi) || []).length;
    if (openScripts > closeScripts) return true;
    return /<html[\s>]/i.test(text) && !/<\/html>/i.test(text);
  }
  if (/\.js$/i.test(path)) return !validateFiles({ [path]: text }).ok;
  if (/\.css$/i.test(path)) return !isBalancedSource(text, 'css');
  return false;
}

/** Appends a continuation without repeating the lines the model echoed back. */
export function mergeContinuation(existing, continuation) {
  let tail = String(continuation || '');
  tail = tail.replace(/^```[a-z]*\n/i, '').replace(/\n```\s*$/i, '');
  const base = String(existing || '');
  if (!tail.trim()) return base;
  const maxOverlap = Math.min(600, base.length, tail.length);
  for (let size = maxOverlap; size >= 24; size -= 1) {
    if (base.slice(-size) === tail.slice(0, size)) return base + tail.slice(size);
  }
  const needsNewline = base.length > 0 && !base.endsWith('\n') && !tail.startsWith('\n');
  return base + (needsNewline ? '\n' : '') + tail;
}
