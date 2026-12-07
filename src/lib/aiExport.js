import { buildZip } from '@/lib/folderZip';
import { localBackendSource } from '@/lib/aiLocalBackend';
import { projectReadiness, schemaTables } from '@/lib/aiPlan';

/**
 * Project export: a runnable bundle with the source, the local data layer, the
 * Postgres schema, the edge functions and the setup notes a person needs to take
 * a generated app into production.
 */

const BACKEND_TAG = '<script src="./backend/local-backend.js"></script>';

/** Every Deno secret the generated edge functions read. */
function functionSecrets(files) {
  const names = new Set();
  Object.entries(files || {}).forEach(([path, content]) => {
    if (!/^api\/.+\.ts$/i.test(path)) return;
    for (const match of String(content || '').matchAll(/Deno\.env\.get\(\s*['"]([A-Z0-9_]+)['"]\s*\)/g)) {
      names.add(match[1]);
    }
  });
  return [...names];
}

function readme(name, files, plan, readiness) {
  const secrets = functionSecrets(files);
  const fullstack = readiness.level === 'fullstack';
  const lines = [
    `# ${name || 'Generated app'}`,
    '',
    'Built with the Base44 Studio AI app builder. Every file below is complete and runnable.',
    '',
    '## What is in this project',
    '',
    '- `index.html`, `styles.css`, `app.js` — the app',
    fullstack ? '- `backend/local-backend.js` — the local data layer the app runs on right now' : '',
    readiness.tables.length ? '- `supabase/schema.sql` — tables, indexes and row level security policies' : '',
    readiness.functions.length
      ? `- ${readiness.functions.map((path) => `\`supabase/functions/${path.replace(/^api\//, '').replace(/\.ts$/, '')}/index.ts\``).join(', ')} — server-only endpoints`
      : '',
    '',
    '## 1. Run it',
    '',
    'Open `index.html` in a browser, or serve the folder (`npx serve .`).',
    fullstack
      ? 'Data and accounts are stored in the browser by `backend/local-backend.js`, so the app works before any backend exists.'
      : 'The app keeps its state in the browser.',
    '',
  ];

  if (readiness.tables.length) {
    lines.push(
      '## 2. Move to a real database',
      '',
      '1. Create a Supabase project.',
      '2. Open the SQL editor and run `supabase/schema.sql`. It is idempotent and enables row level security, so it is safe to re-run.',
      '3. In `index.html`, replace the `backend/local-backend.js` script with the Supabase client:',
      '',
      '```html',
      '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>',
      '<script>',
      "  window.db = supabase.createClient('https://YOUR-PROJECT.supabase.co', 'YOUR-ANON-KEY');",
      '</script>',
      '```',
      '',
      'The app already calls `db.from(...)`, `db.auth...` and `db.functions.invoke(...)` with the same API, so no other code changes.',
      'Only the anon key belongs in the browser. Service-role keys stay on the server.',
      ''
    );
  }

  if (readiness.functions.length) {
    lines.push('## 3. Deploy the edge functions', '');
    readiness.functions.forEach((path) => {
      const slug = path.replace(/^api\//, '').replace(/\.ts$/, '');
      lines.push(`- \`supabase functions deploy ${slug}\` (source in \`supabase/functions/${slug}/index.ts\`)`);
    });
    if (secrets.length) {
      lines.push('', 'Server secrets they read (set with `supabase secrets set NAME=value`):', '');
      secrets.forEach((secret) => lines.push(`- \`${secret}\``));
    }
    lines.push('');
  }

  if (readiness.tables.length) {
    lines.push('## Data model', '');
    readiness.tables.forEach((table) => lines.push(`- \`${table}\``));
    lines.push('', 'Every table that belongs to a person carries `user_id` and is protected by owner-only RLS policies.', '');
  }

  if (plan?.pages?.length || plan?.state?.length) {
    lines.push('## Product notes', '');
    if (plan.pages?.length) lines.push(`- Screens: ${plan.pages.join(' · ')}`);
    if (plan.state?.length) plan.state.forEach((line) => lines.push(`- ${line}`));
    lines.push('');
  }

  if (readiness.issues.length) {
    lines.push('## Before production', '');
    readiness.issues.forEach((issue) => lines.push(`- ${issue}`));
    lines.push('');
  }

  return lines.filter((line) => line !== undefined).join('\n');
}

/** The bundle as `{ path, content }` entries, in the order they should be written. */
export function exportFiles(name, files = {}, plan = null) {
  const readiness = projectReadiness(files, plan);
  const tables = schemaTables(files);
  const usesDb = readiness.usesDb;
  const entries = [];

  Object.entries(files).forEach(([path, content]) => {
    if (/^api\/.+\.ts$/i.test(path)) return;
    if (path === 'schema.sql') return;
    if (path === 'index.html') {
      let html = String(content || '');
      if (usesDb && !html.includes('backend/local-backend.js')) {
        const tag = `  ${BACKEND_TAG}\n`;
        html = /<\/head>/i.test(html)
          ? html.replace(/<\/head>/i, `${tag}</head>`)
          : `${tag}${html}`;
      }
      entries.push({ path, content: html });
      return;
    }
    entries.push({ path, content: String(content ?? '') });
  });

  if (usesDb) {
    entries.push({ path: 'backend/local-backend.js', content: localBackendSource(tables) });
  }
  if (String(files['schema.sql'] || '').trim()) {
    entries.push({ path: 'supabase/schema.sql', content: String(files['schema.sql']) });
  }
  readiness.functions.forEach((path) => {
    const slug = path.replace(/^api\//, '').replace(/\.ts$/, '');
    entries.push({ path: `supabase/functions/${slug}/index.ts`, content: String(files[path] || '') });
  });

  entries.push({ path: 'README.md', content: readme(name, files, plan, readiness) });
  return entries;
}

/** The export as a .zip blob. */
export async function buildProjectZip(name, files, plan) {
  const entries = exportFiles(name, files, plan);
  return buildZip(
    entries.map((entry) => ({
      path: entry.path,
      file: new Blob([entry.content], { type: 'text/plain;charset=utf-8' }),
    }))
  );
}

/** Downloads the project bundle. */
export async function downloadProject(name, files, plan) {
  const blob = await buildProjectZip(name, files, plan);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${String(name || 'app').replace(/[^\w-]+/g, '-').toLowerCase()}.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
