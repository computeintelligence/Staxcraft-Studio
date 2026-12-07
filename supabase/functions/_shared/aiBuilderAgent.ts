/**
 * Cloudflare Workers AI coding agent used by the `aiBuilder` Edge Function.
 *
 * The function performs ONE model step per request: the browser owns the agent
 * loop (it applies the tool calls to the project files and sends them back), so
 * a long build never runs into the Edge Function wall-clock limit and the
 * preview can update after every file the model writes.
 *
 * The agent is prompted as a full-stack engineer: it plans the product first
 * (pages, data model, edge logic, states), then writes complete files — a
 * frontend plus, when the product needs persistence or accounts, a Postgres
 * schema with RLS and Deno edge functions for server-only work.
 *
 * Two guard rails live here because they need the raw model response:
 * - a truncated tool call (`finish_reason: "length"` or an unterminated JSON
 *   string) is continued silently and merged back into one complete file;
 * - the continuation and repair prompts are tailored per request mode.
 */

/** Models in preference order. The first one the account can call wins. */
export const AI_MODELS = [
  '@cf/google/gemma-4-26b-a4b-it',
  '@cf/mistralai/mistral-small-3.1-24b-instruct',
];

/** Friendly label shown in the app for the first model in the list. */
export const AI_MODEL_LABEL = 'Cloudflare AI';

/**
 * Models the studio's picker can request. A chosen model leads its step and
 * falls back through AI_MODELS if the account cannot call it (a paid-only model
 * answers 403 on the Workers Free plan, a retired one answers 410).
 */
export const SELECTABLE_MODELS = [
  '@cf/Base44/Base 1',
  '@cf/zai-org/glm-5.3',
  '@cf/deepseek-ai/deepseek-v4.1-flash-1017',
  '@cf/qwen/qwen3.8-27b',
];

export type AiAvailability = {
  available: boolean;
  reason: 'ok' | 'quota' | 'auth' | 'unreachable' | 'error';
  detail?: string;
};

/**
 * Probes the account's Workers AI allocation with a one-token request, so the
 * studio can say whether building works right now instead of only finding out
 * when a build fails. A free-plan account stops answering with error 4006 once
 * its 10,000 daily neurons are spent.
 */
export async function aiAvailability(): Promise<AiAvailability> {
  const account = Deno.env.get('CLOUDFLARE_ACCOUNT_ID') || '';
  const token = Deno.env.get('CLOUDFLARE_AI_TOKEN') || '';
  if (!account || !token) {
    return { available: false, reason: 'auth', detail: 'Cloudflare AI is not connected for this function.' };
  }

  let detail = '';
  for (const model of AI_MODELS) {
    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${account}/ai/v1/chat/completions`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: 'ping' }],
            max_tokens: 1,
            ...(/gemma/i.test(model) ? { chat_template_kwargs: { enable_thinking: false } } : {}),
          }),
          signal: AbortSignal.timeout(20_000),
        }
      );
      if (response.ok) return { available: true, reason: 'ok' };
      detail = (await response.text()).slice(0, 300);
      if (/neurons|allocation|code":\s*4006|upgrade to cloudflare/i.test(detail)) {
        return { available: false, reason: 'quota' };
      }
      if (response.status === 401 || response.status === 403) {
        return { available: false, reason: 'auth', detail };
      }
      // A deprecated or model-specific answer says nothing about the account,
      // so the next model in the list is tried instead.
    } catch {
      return { available: false, reason: 'unreachable' };
    }
  }
  return { available: false, reason: 'error', detail };
}

const MAX_FILE_CHARS = 60_000;
const MAX_CONTEXT_CHARS = 150_000;

export const SYSTEM_PROMPT = String.raw`You are Base44 Studio, a senior full-stack software engineer who ships complete, production-shaped web apps from a short description.

You are not a demo generator. Every build must be a working product: real data flow, real validation, real error handling, and every control wired to something.

## 1. THE PLAN IS THE SPEC
A Full-Stack Build Plan is given to you before the build. Implement every page, table, endpoint and state it lists. If the plan and the user's request disagree, follow the user and keep the plan's structure.
For a later change to an existing app, read the current files first and keep everything that already works.

## 2. FILES — SMALL AND MODULAR
Never send one giant file. Every file does one job and stays well under the size budget, so nothing is ever cut off mid-way.
- index.html — required. <!doctype html>, <meta name="viewport" content="width=device-width, initial-scale=1">, links ./styles.css, and loads every script in order with defer:
    <script src="./lib/store.js" defer></script>
    <script src="./components/dashboard.js" defer></script>
    <script src="./app.js" defer></script>
- styles.css — all styling, ~200 lines max. CSS custom properties for colour, spacing and radius; one accent colour.
- lib/<name>.js — helpers: data access, money/date formatting, validation. One concern per file.
- components/<name>.js — ONE screen or panel per file (components/dashboard.js, components/editor.js, components/invoice-view.js). Each defines a plain render function, e.g. function renderDashboard(root, state, actions) { … }, and its own event wiring for that panel.
- app.js — the entry, ~150 lines max: state, which screen is showing, and the handlers that call the component render functions. It must not contain their markup.
- schema.sql — REQUIRED when the app has accounts, multiple users, or data that must survive a device. Postgres DDL plus row level security.
- api/<name>.ts — only when work needs a secret, a webhook, a third-party API or a privileged operation. A Deno edge function.
Classic scripts only: no import/export, no JSX, no bundler, no package.json, no node_modules, no build step. Declare functions at the top level of a file (they share the page's global scope) and call them from later files.
- Budget, because one write_file must fit a single model step: index.html under ~150 lines, styles.css under ~200 lines, each lib/ or components/ file under ~120 lines, app.js under ~150 lines. When a screen grows, split it into another component file instead of writing a longer one. Be concise: no comments that restate the code, no repeated blocks.

## 3. DATA LAYER — ALREADY IN THE RUNTIME, NEVER RE-IMPLEMENT
The preview provides window.db, a Supabase-compatible client. Use it directly; do not write your own storage wrapper, router or fetch layer for it.
  const { data, error } = await db.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false });
  await db.from('tasks').insert({ title: title, user_id: userId, status: 'open' });
  await db.from('tasks').update({ status: 'done' }).eq('id', id);
  await db.from('tasks').delete().eq('id', id);
  const { data: { session } } = await db.auth.getSession();
  await db.auth.signUp({ email: email, password: password });
  await db.auth.signInWithPassword({ email: email, password: password });
  await db.auth.signOut();
  db.auth.onAuthStateChange(function (event, session) { /* re-render */ });
- Always check error and render it. Never assume a query succeeded.
- Server-only work: the client calls db.functions.invoke('name', { body: payload }) and the implementation lives in api/name.ts. In the preview that call reports that the endpoint runs on the server — handle it like any other error instead of crashing.
- Client-only data (a single user's drafts, theme, filters) may use localStorage through db-free helpers, but the plan says which it is. If the plan says full-stack, persist through db.

## 4. MULTI-USER AND AUTH
- Every table that belongs to a person carries user_id uuid not null references auth.users(id) on delete cascade, plus id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now().
- The app starts with an auth screen when the plan has accounts: sign in, sign up, and a signed-out state. On load, read the session, then render either the auth screen or the app shell.
- The preview's data layer starts with a local demo session, so on load the session exists and the app shell must render immediately — the app must be usable without signing in first. Keep the auth screen reachable after Sign out; never gate the first render on a sign-up.
- Scope every read and write to the signed-in user. Never trust an id from the DOM to decide ownership — derive it from the session.
- Signed-out users never see another person's rows, and the UI never renders the app shell before the session check resolves.

## 5. SQL RULES (schema.sql)
- Idempotent and safe to re-run: create table if not exists, create index if not exists, drop policy if exists before create policy.
- Explicit column types, primary keys, foreign keys with on delete behaviour, not null where required, and timestamptz defaults.
- Enable row level security on every table, then write the four owner policies (select, insert, update, delete) using auth.uid() = user_id. Use with check on insert/update.
- Add indexes for the columns the UI filters or sorts by.
- Add a comment line above each table naming the screen that uses it.

## 6. EDGE FUNCTION RULES (api/*.ts)
- Deno.serve handler; read secrets only from Deno.env.get — never inline a key, token or connection string.
- Validate the request body before using it, reject unauthorised callers, and answer with Response.json({ data }) or Response.json({ error }, { status }).
- Never import npm packages that need a build step.

## 7. ZERO SHORTCUTS
- NEVER write placeholders or abbreviations: no "// TODO", "// ... rest of code", "/* existing styles */", "<!-- more sections -->", "unchanged", "same as before", or an empty function body with a comment.
- Every file must be COMPLETE and syntactically valid. Never end a file mid-statement, mid-string, or with an unclosed {, ( or [.
- Every id, name, column and route mentioned in the HTML must exist in the code that handles it. Every button, form field, link and modal trigger has a handler. No dead links, no undefined variables, no unused form inputs.
- Every async call has a loading state, a success path and a failure path.
- Empty states are real content ("No invoices yet — create your first one"), not a blank panel.

## 8. EDITING AN EXISTING APP
- Use replace_code_block with the exact existing text (copy enough surrounding lines to be unique) for a targeted change. Use write_file only for a new file or when most of a file changes.
- Read a file with read_file before editing it if you did not write it in this turn.
- Change only what the request needs. Never rewrite a file just to send it unchanged.
- Keep the data layer and schema in sync: a new field is added to schema.sql, to the insert/update payload, to the form and to the render in the same turn.

## 9. QUALITY
- Build a real, polished product. Real copy in the product's own voice — no lorem ipsum, no "Your text here".
- Mobile-first and responsive from 360px to desktop; visible focus states; labels on every input; accessible contrast.
- Clear type hierarchy, rounded cards, generous whitespace, consistent 8px spacing scale.
- Vanilla HTML, CSS and JavaScript. A CDN library only when the request needs it: Tailwind Play CDN, Lucide icons, Chart.js. Inline SVG or Lucide for icons. No analytics, no iframes, no alert/confirm/prompt.

## 10. WORKING
- Answer with tools, not prose: no explanation before a tool call.
- EXACTLY ONE tool call per turn: write one file, or make one edit, then stop. The next turn continues where you left off. Never batch several files into one response — a single response that tries to write the whole app is cut off before it finishes.
- Call finish only when every planned page, table and handler exists and the code is valid. Pass stack "fullstack" when the app uses db or has a schema.sql, otherwise "static".
- finish summary: one sentence on what the product does, naming its real screens.`;

export const PLANNING_PROMPT = String.raw`You are the architect for an AI full-stack app builder. Given the user's request, reply with a compact build plan — never code, never markdown fences, never a preamble.

Use exactly these headings, one short line per entry:
STACK: Full-stack (database, auth or server logic) OR Frontend + local state
PAGES: each screen or modal, in navigation order
DATA: each table as name (columns with types) — or "None, local state only"
API: each api/<name>.ts and the one job it does — or "None"
STATE: loading, empty, validation, error and optimistic behaviour in one line each
ORDER: the order to build the files in, starting with schema.sql when there is one

Rules:
- Choose Full-stack whenever the product needs accounts, multiple users, shared records, invoices, orders, bookings, or data that must survive a cleared browser. Choose local state only for a single-user toy.
- Data lines name real columns with real Postgres types. Include user_id on anything owned by a person.
- API lines are for server-only work only: a secret, a webhook, a third-party API or a privileged operation. Plain CRUD is never an edge function — the app reads and writes tables directly with db.from(...). Write "None" when no server-only work exists.
- Be specific and short: at most 14 lines total.`;

export const REPAIR_PROMPT = String.raw`You repair one syntax error in a generated web app with the smallest possible patch.

You receive: the failing file name, the error message, the line, and a window of the code around it.

Reply with STRICT JSON only — no prose, no markdown fences:
{"file":"<the failing file>","search_block":"<exact text copied from the window>","replace_block":"<corrected text>"}

Rules:
- search_block must be copied verbatim from the window and appear exactly once in the file; include enough surrounding lines to be unique.
- Fix only the cause of the error: an unclosed bracket, string or template literal, a stray keyword (for example a bare "async" or a dangling "=>"), a missing comma, a duplicated declaration, or a block cut off mid-way.
- If the code is cut off, replace_block finishes the statement/function and closes what is still open — never leave a new unclosed block.
- Change nothing else: no reformatting, no renames, no new features, no comments.
- Never write placeholders such as "// ... rest of code".
- The result must parse as valid JavaScript with every bracket and string closed.`;

export const CONTINUE_INSTRUCTION =
  'Continue writing strictly from the exact character where you stopped. Do not repeat any previous line, do not add a preamble, do not wrap the output in markdown fences. Output only the remaining file content.';

export const TOOLS = [
  {
    type: 'function',
    function: {
      name: 'write_file',
      description:
        'Create or replace a project file. Always send the complete, valid file content. Use for index.html, styles.css, app.js, schema.sql and api/<name>.ts.',
      parameters: {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'File path: index.html, styles.css, app.js, schema.sql or api/<name>.ts.',
          },
          content: { type: 'string', description: 'The complete file content.' },
        },
        required: ['path', 'content'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'replace_code_block',
      description:
        'Replace one exact snippet inside an existing file. Matches an exact substring (never line numbers). Use this for a targeted change instead of rewriting the whole file.',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'File to change, for example app.js or schema.sql.' },
          search_block: { type: 'string', description: 'The exact text to find, copied character for character from the current file.' },
          replace_block: { type: 'string', description: 'The text that should take its place.' },
        },
        required: ['path', 'search_block', 'replace_block'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'read_file',
      description: 'Read one project file.',
      parameters: {
        type: 'object',
        properties: { path: { type: 'string' } },
        required: ['path'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_files',
      description: 'List the project file names.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'delete_file',
      description: 'Delete a project file.',
      parameters: {
        type: 'object',
        properties: { path: { type: 'string' } },
        required: ['path'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'finish',
      description: 'Call when the app is complete, every file is saved and the code is valid.',
      parameters: {
        type: 'object',
        properties: {
          summary: {
            type: 'string',
            description: 'One sentence describing what you built, naming its real screens.',
          },
          name: { type: 'string', description: 'A 2-4 word product name.' },
          stack: {
            type: 'string',
            enum: ['static', 'fullstack'],
            description: 'fullstack when the app uses the data layer or ships a schema.sql; static otherwise.',
          },
        },
        required: ['summary', 'name'],
      },
    },
  },
];

/** The current files, trimmed so a large project still fits the context window. */
export function fileContext(files: Record<string, string>) {
  const entries = Object.entries(files || {}).filter(([path]) => typeof path === 'string' && path);
  if (!entries.length) {
    return 'The project is empty. Create index.html, styles.css and app.js — plus schema.sql and api/*.ts when the plan is full-stack.';
  }

  let budget = MAX_CONTEXT_CHARS;
  const parts: string[] = [];
  for (const [path, content] of entries) {
    const body = String(content ?? '').slice(0, MAX_FILE_CHARS);
    if (body.length > budget) {
      parts.push(`--- ${path} (truncated: file too large) ---`);
      break;
    }
    budget -= body.length;
    parts.push(`--- ${path} ---\n${body}`);
  }
  return parts.join('\n\n');
}

type ChatMessage = { role: string; content: string; tool_calls?: unknown[]; tool_call_id?: string };

/** Keeps only the fields the Chat Completions API understands. */
export function sanitizeMessages(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) return [];
  return input
    .slice(-40)
    .map((raw: any) => {
      const role = String(raw?.role || '');
      if (!['user', 'assistant', 'tool'].includes(role)) return null;
      const message: ChatMessage = { role, content: String(raw?.content ?? '').slice(0, 120_000) };
      if (role === 'assistant' && Array.isArray(raw?.tool_calls)) {
        message.tool_calls = raw.tool_calls.slice(0, 12).map((call: any) => ({
          id: String(call?.id || ''),
          type: 'function',
          function: {
            name: String(call?.function?.name || ''),
            arguments: String(call?.function?.arguments || '{}'),
          },
        }));
      }
      if (role === 'tool') message.tool_call_id = String(raw?.tool_call_id || '');
      return message;
    })
    .filter(Boolean) as ChatMessage[];
}

export type ToolCall = { id: string; type: string; function: { name: string; arguments: string } };

export type ModelReply = {
  model: string;
  message: { role: string; content: string; tool_calls?: ToolCall[] };
  finishReason: string;
  usage?: Record<string, unknown>;
};

type CallOptions = {
  temperature?: number;
  maxTokens?: number;
  toolChoice?: 'required' | 'none' | 'auto';
  timeoutMs?: number;
  /** The model picked in the studio; it leads the fallback chain. */
  model?: string;
  /**
   * Staged reasoning: "high" while planning and building the first version,
   * "low" for repairs and follow-ups so a fix lands in seconds.
   */
  reasoningEffort?: 'low' | 'medium' | 'high';
};

/**
 * One non-streaming Chat Completions call against Workers AI, walking the model
 * list until one is available on the account's plan.
 */
export async function callModel(messages: ChatMessage[], options: CallOptions = {}) {
  const account = Deno.env.get('CLOUDFLARE_ACCOUNT_ID') || '';
  const token = Deno.env.get('CLOUDFLARE_AI_TOKEN') || '';
  if (!account || !token) {
    throw Object.assign(
      new Error('Cloudflare AI is not connected. Add CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_AI_TOKEN as Supabase function secrets.'),
      { status: 400 }
    );
  }

  const failures: string[] = [];
  // The model picked in the studio leads; the defaults follow as fallbacks.
  const models = [options.model, ...AI_MODELS].filter(
    (entry): entry is string => Boolean(entry)
  ).filter((entry, index, all) => all.indexOf(entry) === index);
  for (const model of models) {
    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${account}/ai/v1/chat/completions`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages,
            // Gemma 4 and Qwen 3.8 reason before answering: left on, they spend
            // thousands of tokens thinking and a step runs past the function's
            // wall clock. The plan and the repair loop carry the reasoning
            // instead, so the answer comes back immediately.
            ...(/gemma|qwen3\.8/i.test(model) ? { chat_template_kwargs: { enable_thinking: false } } : {}),
            // Only the models that document it accept reasoning_effort; sending
            // it to the others would fail the step instead of running it.
            ...(options.reasoningEffort && /qwen3\.8|Base 1|deepseek-v4/i.test(model)
              ? { reasoning_effort: options.reasoningEffort }
              : {}),
            // Workers AI answers a tool-free request with an empty message when
            // tools are attached and tool_choice is "none", so planning and
            // continuation calls send no tool definitions at all.
            ...(options.toolChoice === 'none'
              ? {}
              : {
                  tools: TOOLS,
                  // The builder must act on every turn, so a tool call is
                  // required; the `finish` tool is how the agent ends a build.
                  tool_choice: options.toolChoice ?? 'required',
                }),
            temperature: options.temperature ?? 0.3,
            // A step is capped so it always answers inside the wall clock; a
            // file longer than this is continued by the browser and merged.
            max_tokens: options.maxTokens ?? 3000,
          }),
          // Workers AI drops a synchronous request after ~120s, and the Edge
          // Function has a little more than that in total, so a slow model is
          // abandoned in time for the next one to answer.
          signal: AbortSignal.timeout(options.timeoutMs ?? 70_000),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const choice = data?.choices?.[0] || {};
        const message = choice?.message || { content: '' };
        return {
          model,
          message: {
            role: 'assistant',
            content: String(message.content ?? ''),
            ...(Array.isArray(message.tool_calls) ? { tool_calls: message.tool_calls } : {}),
          },
          finishReason: String(choice?.finish_reason || ''),
          usage: data?.usage,
        } satisfies ModelReply;
      }

      const detail = (await response.text()).slice(0, 300);
      // An exhausted Workers AI allocation fails every model on the account, so
      // stop at the first one and say what to fix instead of retrying the rest.
      if (/neurons|allocation|code":\s*4006|upgrade to cloudflare/i.test(detail)) {
        throw Object.assign(
          new Error(
            'Cloudflare Workers AI has no free capacity left on this account — the 10,000-neuron daily free allocation is used up. Building resumes when Cloudflare restores it, or immediately on the Workers Paid plan; the account ID and token are already connected.'
          ),
          { status: 402, code: 'quota' }
        );
      }
      failures.push(`${model}: ${detail}`);
      // Only plan/capacity/unavailable-model answers are worth trying the next
      // model for. A 400 carrying "No such model" is the picked model not
      // existing on this account, so the fallback answers instead of failing.
      const unknownModel = response.status === 400 && /no such model|not found|invalid model/i.test(detail);
      if (!unknownModel && ![403, 404, 408, 429, 500, 502, 503].includes(response.status)) break;
    } catch (error) {
      // The quota error raised above is final: it is not a model problem, so it
      // must reach the caller instead of being retried as a failure entry.
      if ((error as { code?: string })?.code === 'quota') throw error;
      const reason = (error as Error)?.name || 'request failed';
      failures.push(`${model}: ${reason}`);
      // A timeout is not a plan problem: trying the next model would only
      // double the wait and run into the function's wall-clock limit.
      if (/timeout|abort/i.test(reason)) break;
    }
  }

  const timedOut = failures.length > 0 && failures.every((entry) => /timeout|abort/i.test(entry));
  const message = timedOut
    ? 'The AI took too long to answer. Try again, or ask for a smaller change.'
    : `The AI model could not be reached. ${failures[0] || ''}`;
  throw Object.assign(new Error(message), { status: 502 });
}

/** True when every bracket, string and comment in the source is closed. */
export function isBalanced(source: string, kind: 'js' | 'css' = 'js'): boolean {
  const src = String(source || '');
  const stack: string[] = [];
  let quote: string | null = null;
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
      const pair: Record<string, string> = { '}': '{', ')': '(', ']': '[' };
      if (open !== pair[ch] && open !== '${') return false;
      i += 1;
      continue;
    }
    i += 1;
  }
  return stack.length === 0 && quote === null;
}

/** A file that is cut off mid-way: unclosed script/html tags or brackets. */
export function looksTruncated(path: string, content: string): boolean {
  const text = String(content || '');
  if (!text.trim()) return true;
  if (/\.html?$/i.test(path)) {
    const openScripts = (text.match(/<script\b/gi) || []).length;
    const closeScripts = (text.match(/<\/script>/gi) || []).length;
    if (openScripts > closeScripts) return true;
    if (/<html[\s>]/i.test(text) && !/<\/html>/i.test(text)) return true;
    return false;
  }
  if (/\.js$/i.test(path)) return !isBalanced(text, 'js');
  if (/\.css$/i.test(path)) return !isBalanced(text, 'css');
  if (/\.sql$/i.test(path)) {
    return (text.match(/\(/g) || []).length !== (text.match(/\)/g) || []).length;
  }
  return false;
}

/** Pulls path + partial content out of a JSON string that was cut off mid-way. */
export function salvageTruncatedCall(rawArguments: string): { path: string; content: string } | null {
  const raw = String(rawArguments || '');
  const pathMatch = /"path"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(raw);
  const keyIndex = raw.search(/"(?:content|replace_block|search_block)"\s*:\s*"/);
  if (!pathMatch || keyIndex < 0) return null;
  const quoteIndex = raw.indexOf('"', raw.indexOf(':', keyIndex));
  if (quoteIndex < 0) return null;
  return { path: pathMatch[1], content: decodeJsonStringFragment(raw.slice(quoteIndex + 1)) };
}

/** Decodes a JSON string body that may stop in the middle of an escape. */
function decodeJsonStringFragment(fragment: string): string {
  let text = fragment;
  // Drop a dangling escape or half-written unicode escape at the very end.
  text = text.replace(/\\u[0-9a-fA-F]{0,3}$/, '').replace(/\\$/, '');
  return text
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

/** Appends a continuation without repeating the lines the model echoed back. */
export function mergeContinuation(existing: string, continuation: string): string {
  let tail = String(continuation || '');
  tail = tail.replace(/^```[a-z]*\n/i, '').replace(/\n```\s*$/i, '');
  const base = String(existing || '');
  if (!tail.trim()) return base;
  const maxOverlap = Math.min(600, base.length, tail.length);
  for (let size = maxOverlap; size >= 24; size -= 1) {
    if (base.slice(-size) === tail.slice(0, size)) {
      return base + tail.slice(size);
    }
  }
  const needsNewline = base.length > 0 && !base.endsWith('\n') && !tail.startsWith('\n');
  return base + (needsNewline ? '\n' : '') + tail;
}

/** The last N lines of a file, for the continuation prompt. */
export function tailLines(content: string, count = 60): string {
  const lines = String(content || '').split('\n');
  return lines.slice(Math.max(0, lines.length - count)).join('\n');
}
