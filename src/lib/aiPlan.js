/**
 * Full-stack awareness for generated apps: reading the agent's build plan and
 * judging what the project actually ships — a frontend with local state, or a
 * full-stack app with a Postgres schema, RLS and edge functions.
 */

const HEADING = /^\s*(STACK|PAGES|DATA|API|STATE|ORDER)\s*:\s*(.*)$/i;

/** Turns the agent's plain-text plan into sections the studio can render. */
export function parsePlan(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;

  const sections = {};
  let current = null;
  raw.split('\n').forEach((line) => {
    const match = HEADING.exec(line);
    if (match) {
      current = match[1].toUpperCase();
      sections[current] = [match[2].trim()].filter(Boolean);
      return;
    }
    if (!current) return;
    const cleaned = line
      .replace(/^\s*[-*•]\s*/, '')
      .replace(/^\s*\d+[.)]\s*/, '')
      .trim();
    if (!cleaned) return;
    // A model that writes one line with "a; b; c" still renders as separate rows.
    const parts = cleaned.split(/\s*;\s*/).filter(Boolean);
    if (parts.length > 1) sections[current].push(...parts);
    else sections[current].push(cleaned);
  });

  const list = (key) => (sections[key] || []).filter(Boolean);
  const stackLine = (sections.STACK || []).join(' ');
  const fullstack = /full[\s-]?stack|database|postgres|supabase|multi[\s-]?user|accounts/i.test(stackLine);

  return {
    text: raw,
    stack: fullstack ? 'fullstack' : 'static',
    stackLabel: fullstack ? 'Full-Stack' : 'Frontend + local state',
    pages: list('PAGES'),
    data: list('DATA'),
    api: list('API'),
    state: list('STATE'),
    order: list('ORDER'),
    at: new Date().toISOString(),
  };
}

/** Table names defined by the generated `schema.sql`. */
export function schemaTables(files = {}) {
  const sql = String(files?.['schema.sql'] || '');
  const names = new Set();
  for (const match of sql.matchAll(
    /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?["`]?([a-zA-Z0-9_]+)["`]?/gi
  )) {
    names.add(match[1].toLowerCase());
  }
  return [...names];
}

/**
 * What the project ships, and what is missing before it is production-shaped.
 * Drives the status badge and the export notes.
 */
export function projectReadiness(files = {}, plan = null) {
  const sql = String(files?.['schema.sql'] || '');
  // Modular apps keep their behaviour across lib/, components/ and app.js.
  const app = Object.entries(files || {})
    .filter(([path, content]) => /\.js$/i.test(path) && typeof content === 'string')
    .map(([, content]) => content)
    .join('\n');
  const html = String(files?.['index.html'] || '');
  const client = `${app}\n${html}`;

  const tables = schemaTables(files);
  const rls = /enable\s+row\s+level\s+security/i.test(sql);
  const policies = (sql.match(/create\s+policy/gi) || []).length;
  const usesDb = /\bdb\s*\.\s*(from|auth|functions|rpc)\s*\(/.test(app);
  const usesAuth = /\bdb\s*\.\s*auth\s*\./.test(app);
  const functions = Object.keys(files || {}).filter((path) => /^api\/.+\.(ts|js)$/i.test(path));
  const leakedSecret = /SUPABASE_SERVICE_ROLE|service_role|sk_live_|-----BEGIN [A-Z ]*PRIVATE KEY/.test(client);

  const issues = [];
  const core = missingCoreFiles(files);
  if (core.length) issues.push(`The build is incomplete — ${core.join(', ')} ${core.length === 1 ? 'is' : 'are'} missing.`);
  if (usesDb && !tables.length) issues.push('The app uses the data layer but schema.sql defines no tables.');
  if (tables.length && !rls) issues.push('schema.sql does not enable row level security.');
  if (tables.length && policies < 1) issues.push('schema.sql has no RLS policies.');
  if (leakedSecret) issues.push('Client code references a server secret — move it into api/*.ts.');
  if (plan?.stack === 'fullstack' && !tables.length && !usesDb) {
    issues.push('The plan is full-stack, but no database layer was built.');
  }

  const level = usesDb || tables.length || functions.length ? 'fullstack' : 'static';

  return {
    level,
    label: level === 'fullstack' ? 'Full-Stack (DB / Auth / Edge Ready)' : 'Frontend + Local State',
    short: level === 'fullstack' ? 'Full-Stack' : 'Local State',
    tables,
    usesDb,
    usesAuth,
    rls,
    policies,
    functions,
    issues,
    ready: issues.length === 0,
  };
}

/** The files every app needs before it can render anything. */
export function missingCoreFiles(files = {}) {
  return ['index.html', 'styles.css', 'app.js'].filter(
    (path) => !String(files?.[path] || '').trim()
  );
}

/** Files the plan requires but the build has not written yet. */
export function missingPlanParts(files = {}, plan = null) {
  const missing = missingCoreFiles(files);
  if (plan?.stack === 'fullstack' && !String(files?.['schema.sql'] || '').trim()) missing.push('schema.sql');

  const app = String(files?.['app.js'] || '');
  for (const match of app.matchAll(/\bdb\s*\.\s*functions\s*\.\s*invoke\s*\(\s*['"]([a-zA-Z0-9_-]+)['"]/g)) {
    const path = `api/${match[1]}.ts`;
    if (!Object.prototype.hasOwnProperty.call(files || {}, path)) missing.push(path);
  }
  return [...new Set(missing)];
}

const PLAN_TRIGGERS =
  /\b(add|build|create|implement|introduce|new)\b[\s\S]{0,90}\b(page|screen|feature|flow|dashboard|auth|login|sign[\s-]?up|account|database|table|schema|invoice|admin|api|integration|module|workflow|report|booking|payment)\b/i;

/** New apps always plan; an existing app plans again for a major feature. */
export function needsPlan(text, isNew) {
  if (isNew) return true;
  return PLAN_TRIGGERS.test(String(text || ''));
}

/** One line per table/endpoint, for the export README and the plan card. */
export function planSummary(plan) {
  if (!plan) return [];
  const rows = [];
  if (plan.pages?.length) rows.push(`Pages: ${plan.pages.join(' · ')}`);
  if (plan.data?.length) rows.push(`Data: ${plan.data.join(' · ')}`);
  if (plan.api?.length) rows.push(`Edge: ${plan.api.join(' · ')}`);
  return rows;
}
