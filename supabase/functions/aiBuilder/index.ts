import { serve } from '../_shared/serve.ts';
import { createClientFromRequest } from '../_shared/supabaseShim.ts';
import {
  CONTINUE_INSTRUCTION,
  PLANNING_PROMPT,
  REPAIR_PROMPT,
  SELECTABLE_MODELS,
  SYSTEM_PROMPT,
  aiAvailability,
  callModel,
  fileContext,
  looksTruncated,
  salvageTruncatedCall,
  sanitizeMessages,
  tailLines,
} from '../_shared/aiBuilderAgent.ts';
import { TANSTACK_START_PROMPT } from '../_shared/tanstackPrompt.ts';

/**
 * One step of the AI app builder agent.
 *
 * The browser drives the loop: it sends the transcript and the current project
 * files, receives the model's next message (text and/or tool calls), applies the
 * tool calls to the files, and calls again. Keeping each request to a single
 * model step stays well inside the Edge Function wall-clock limit.
 *
 * A step that is cut off by the token limit comes back as `truncated` (the file
 * path plus the text written so far) instead of a broken tool call, and the
 * browser asks `mode: "continue"` for the rest. Continuation lives in the
 * browser because one generation can outlast the function's wall clock.
 */

const MODES = new Set(['build', 'repair', 'plan', 'continue', 'status']);

type Call = { id: string; type: string; function: { name: string; arguments: string } };

function tryParse(raw: string): Record<string, unknown> | null {
  try {
    const value = JSON.parse(raw);
    return value && typeof value === 'object' ? value : null;
  } catch {
    return null;
  }
}

/** Reads the strict JSON patch a repair turn answers with. */
function parsePatch(raw: string): { file: string; search_block: string; replace_block: string } | null {
  const text = String(raw || '').replace(/```[a-z]*/gi, '').trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  const value = tryParse(text.slice(start, end + 1));
  if (!value) return null;
  const file = String(value.file || '').trim();
  const search = String(value.search_block ?? '');
  const replace = String(value.replace_block ?? '');
  if (!file || !search.trim() || !replace.trim()) return null;
  return { file, search_block: search, replace_block: replace };
}

/**
 * Pulls a cut-off `write_file` out of the tool calls. The remaining calls stay
 * valid so the browser can apply them normally.
 */
function extractTruncated(reply: { message: { tool_calls?: Call[] }; finishReason: string }) {
  const calls: Call[] = Array.isArray(reply.message.tool_calls) ? reply.message.tool_calls : [];
  const kept: Call[] = [];
  let truncated: { path: string; content: string } | null = null;
  let dropped = 0;

  for (const call of calls) {
    const name = String(call?.function?.name || '');
    if (name !== 'write_file') {
      kept.push(call);
      continue;
    }
    const raw = String(call?.function?.arguments || '');
    const parsed = tryParse(raw);
    if (parsed) {
      const path = String(parsed.path || '');
      const content = String(parsed.content ?? '');
      if (!path) {
        kept.push(call);
        continue;
      }
      // Only a genuine token-limit cut with real partial text is continued;
      // a complete file or an empty chunk is applied normally (an empty one is
      // refused by the browser so it cannot blank the file).
      if (content.trim() && reply.finishReason === 'length' && looksTruncated(path, content)) {
        truncated = { path, content };
        continue;
      }
      kept.push(call);
      continue;
    }
    // Invalid JSON means the arguments were cut off mid-string.
    const salvaged = salvageTruncatedCall(raw);
    if (salvaged && salvaged.content.trim()) {
      truncated = salvaged;
      continue;
    }
    // A write_file whose arguments cannot be read must never be applied — it
    // would arrive at the browser as an empty file and wipe real progress.
    dropped += 1;
  }

  return { calls: kept, truncated, dropped };
}

async function handler(req: Request) {
  const base44 = await createClientFromRequest(req);
  const user = await base44.auth
    .me()
    .catch((error) => (error.status === 401 ? null : Promise.reject(error)));
  if (!user) return Response.json({ error: 'Please sign in to build an app.' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const mode = MODES.has(String(body.mode)) ? String(body.mode) : 'build';
  const messages = sanitizeMessages(body.messages);
  const files = body.files && typeof body.files === 'object' ? body.files : {};
  // The model picked in the studio, if it is one the picker offers. An unknown
  // value is ignored so the default chain answers instead.
  const requestedModel = SELECTABLE_MODELS.includes(String(body.model || '')) ? String(body.model) : '';
  // True when the account answered on a different model than the one picked in
  // the studio (a paid-only or unknown model falls back), so the studio can
  // say which model actually wrote the code.
  const fallbackOf = (model: string) => Boolean(requestedModel && model && model !== requestedModel);

  // Whether the account's Workers AI allocation answers right now, so the
  // studio can show the real state (and clear it) instead of waiting for a
  // build to fail with a quota error.
  if (mode === 'status') {
    const status = await aiAvailability();
    return Response.json({ ...status, checkedAt: new Date().toISOString() });
  }

  // A syntax error is fixed with one targeted patch: the failing file, the
  // error and a ±40-line window in, a strict JSON `{file, search_block,
  // replace_block}` out. No tool round-trips and no full-file rewrite, so a
  // repair finishes in seconds and cannot add a fresh truncation.
  if (mode === 'repair') {
    const file = String(body.file || 'app.js');
    const error = String(body.error || '').slice(0, 600);
    const line = Number(body.line || 0);
    const window = String(body.window || '').slice(0, 14_000);
    if (!window.trim()) return Response.json({ error: 'Send the failing code window.' }, { status: 400 });
    const reply = await callModel(
      [
        { role: 'system', content: REPAIR_PROMPT },
        {
          role: 'user',
          content: [
            `File: ${file}`,
            `Error: ${error}`,
            `Around line: ${line}`,
            '',
            'CODE WINDOW (line numbers are for reference only — never include them in search_block):',
            window,
          ].join('\n'),
        },
      ],
      {
        toolChoice: 'none',
        temperature: 0.1,
        maxTokens: 1600,
        timeoutMs: 45_000,
        reasoningEffort: 'low',
        model: requestedModel || undefined,
      }
    );
    const patch = parsePatch(reply.message.content);
    return Response.json({
      model: reply.model,
      requestedModel,
      fallback: fallbackOf(reply.model),
      patch,
      raw: patch ? '' : String(reply.message.content || '').slice(0, 400),
    });
  }

  // The architect step: a fast, tool-free Full-Stack Build Plan the browser
  // feeds into the build. Existing files are listed (names only) so a plan for
  // a new feature extends the app instead of replacing it.
  if (mode === 'plan') {
    if (!messages.length) return Response.json({ error: 'Send a request first.' }, { status: 400 });
    const paths = Object.keys(files).filter((path) => typeof path === 'string' && path);
    const inventory = paths.length
      ? `\n\nThe project already has these files: ${paths.join(', ')}. Plan the change inside this app — keep its existing structure.`
      : '';
    const reply = await callModel(
      [
        { role: 'system', content: PLANNING_PROMPT + inventory },
        ...messages.slice(-4).map(({ role, content }) => ({ role, content: String(content).slice(0, 8000) })),
      ],
      {
        toolChoice: 'none',
        temperature: 0.35,
        maxTokens: 1400,
        timeoutMs: 45_000,
        // The plan decides the schema, routes and components, so it gets the
        // model's full reasoning budget.
        reasoningEffort: 'high',
        model: requestedModel || undefined,
      }
    );
    const plan = reply.message.content.trim();
    const stack = /^STACK:\s*full-stack/im.test(plan) ? 'fullstack' : 'static';
    return Response.json({ model: reply.model, requestedModel, fallback: fallbackOf(reply.model), plan, stack });
  }

  // The continuation of a file that stopped mid-way. Plain text, no tools.
  if (mode === 'continue') {
    const path = String(body.path || 'app.js');
    const content = String(body.content || '');
    const reply = await callModel(
      [
        {
          role: 'system',
          content: `You are completing a generated web file. ${CONTINUE_INSTRUCTION}`,
        },
        {
          role: 'user',
          content: [
            `The file is ${path} and it was cut off.`,
            CONTINUE_INSTRUCTION,
            '',
            'LAST LINES ALREADY WRITTEN (do not repeat them):',
            tailLines(content, 60),
          ].join('\n'),
        },
      ],
      {
        toolChoice: 'none',
        temperature: 0.2,
        maxTokens: 4000,
        timeoutMs: 60_000,
        // A continuation finishes code that already exists, so speed wins.
        reasoningEffort: 'low',
        model: requestedModel || undefined,
      }
    );
    return Response.json({
      model: reply.model,
      requestedModel,
      fallback: fallbackOf(reply.model),
      text: reply.message.content || '',
    });
  }

  if (!messages.length) {
    return Response.json({ error: 'Send a message to start building.' }, { status: 400 });
  }
  // A transcript that ends on an assistant turn is normal after a cut-off file
  // was continued or a step failed between turns. Nudge the model instead of
  // rejecting the step, so a build never dead-ends on its own bookkeeping.
  if (messages[messages.length - 1].role === 'assistant') {
    messages.push({
      role: 'user',
      content: 'Continue with the next step. Call finish when the app is complete and every file is valid.',
    });
  }
  if (JSON.stringify(messages).length > 400_000) {
    return Response.json({ error: 'This project is too large for one request. Start a new app.' }, { status: 413 });
  }

  const context = fileContext(files as Record<string, string>);
  // Workers AI requires the system message to be first, so the files ride in it.
  const system = body.template === 'tanstack' ? TANSTACK_START_PROMPT : SYSTEM_PROMPT;
  const conversation: Record<string, unknown>[] = [
    { role: 'system', content: `${system}\n\nCURRENT PROJECT FILES\n\n${context}` },
    ...messages,
  ];

  // A full file can take a minute on the larger model; the browser continues
  // anything that is still cut off at this budget.
  const reply = await callModel(conversation, {
    timeoutMs: 110_000,
    // The first version is architected properly; repairs and edits (their own
    // modes) run at low effort so a fix lands in seconds.
    reasoningEffort: 'high',
    model: requestedModel || undefined,
  });
  const { calls, truncated, dropped } = extractTruncated(reply);

  return Response.json({
    model: reply.model,
    requestedModel,
    fallback: fallbackOf(reply.model),
    message: { ...reply.message, tool_calls: calls },
    usage: reply.usage,
    finish_reason: reply.finishReason,
    truncated,
    dropped,
  });
}

serve(handler);
