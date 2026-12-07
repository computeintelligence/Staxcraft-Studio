/**
 * Seed rows for the preview's local data layer.
 *
 * A generated full-stack app is judged by what its screens show, so an empty
 * database makes every list look broken. The preview seeds each table from the
 * generated `schema.sql` — a few plausible rows shaped by the column names and
 * types — so the dashboard, tables and totals render real content on first load.
 */

const TABLE = /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?["`]?([a-zA-Z0-9_]+)["`]?\s*\(([\s\S]*?)\)\s*;/gi;
const NOT_A_COLUMN = /^(constraint|primary|unique|foreign|check|exclude|like)\b/i;

/** Splits a table body on its top-level commas (numeric(10,2) stays whole). */
function splitColumns(body) {
  const parts = [];
  let depth = 0;
  let current = '';
  for (const char of String(body || '')) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (char === ',' && depth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += char;
  }
  if (current.trim()) parts.push(current);
  return parts;
}

function columnsOf(body) {
  return splitColumns(body)
    .map((part) => part.trim().replace(/^["`]?|["`]?$/g, ''))
    .filter((part) => part && !NOT_A_COLUMN.test(part))
    .map((part) => {
      const match = /^([a-zA-Z0-9_]+)\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?)(\s*\([^)]*\))?/i.exec(part);
      if (!match) return null;
      return { name: match[1].toLowerCase(), type: `${match[2]}${match[3] || ''}`.toLowerCase() };
    })
    .filter(Boolean);
}

const NAMES = ['Riverside Studio', 'Northwind Labs', 'Harbour Coffee', 'Atlas Freight'];
const TITLES = ['Website redesign', 'March retainer', 'Launch campaign', 'Support renewal'];
const NOTES = ['Paid by bank transfer', 'Net 30 terms', 'Deposit received', 'Follow up next week'];

function valueFor(column, type, index) {
  const name = column;
  if (name === 'user_id') return 'demo-user';
  if (/(^|_)email$/.test(name)) return `client${index + 1}@studio.local`;
  if (/(^|_)(name|client|company|customer|vendor|supplier)(_|$)/.test(name)) return NAMES[index % NAMES.length];
  if (/(^|_)(title|subject|description|label|note|notes|memo)(_|$)/.test(name)) {
    return name.includes('note') || name.includes('memo') || name.includes('description')
      ? NOTES[index % NOTES.length]
      : TITLES[index % TITLES.length];
  }
  if (/(^|_)(status|state)(_|$)/.test(name)) return ['paid', 'sent', 'draft'][index % 3];
  if (/(^|_)(currency|code)(_|$)/.test(name)) return 'USD';
  if (/(amount|price|total|subtotal|tax|rate|balance|cost|fee|qty_total)/.test(name)) {
    return [1250, 480.5, 3120][index % 3];
  }
  if (/(qty|quantity|count|line|position|number|num)(_|$)/.test(name) && !/phone/.test(name)) return index + 1;
  if (/(date|_at|due|issued|paid_on)/.test(name) || /timestamp/.test(type)) {
    return new Date(Date.UTC(2026, 0, 8 + index * 9, 9, 30)).toISOString();
  }
  if (/bool/.test(type)) return index !== 1;
  if (/(int|numeric|decimal|real|double|serial)/.test(type)) return index + 1;
  if (/(uuid|text|char|varchar|string)/.test(type)) return `${TITLES[index % TITLES.length]}`;
  return `sample ${index + 1}`;
}

/** `{ table: [rows] }` for every table the generated schema defines. */
export function schemaSeed(files = {}) {
  const sql = String(files?.['schema.sql'] || '');
  const seed = {};
  TABLE.lastIndex = 0;
  for (const match of sql.matchAll(TABLE)) {
    const table = match[1].toLowerCase();
    if (table === 'users' || table === 'auth') continue;
    const columns = columnsOf(match[2]).filter(
      (column) => !['id', 'created_at', 'updated_at'].includes(column.name)
    );
    if (!columns.length) continue;
    seed[table] = [0, 1, 2].map((index) => {
      const row = {};
      columns.forEach((column) => {
        row[column.name] = valueFor(column.name, column.type, index);
      });
      return row;
    });
  }
  return seed;
}
