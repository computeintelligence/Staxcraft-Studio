import ReactMarkdown from 'react-markdown';
import { ExternalLink, Info, Wrench } from 'lucide-react';

/** `external/cwe/cwe-022` → `CWE-22`; other tags are not useful to a reader. */
function cwesOf(tags = []) {
  return tags
    .map((tag) => String(tag))
    .filter((tag) => tag.startsWith('external/cwe/'))
    .map((tag) => tag.replace('external/cwe/', '').replace(/^cwe-0*(\d+)$/, 'CWE-$1'));
}

const MARKDOWN = {
  h1: ({ node: _node, ...props }) => <p className="mt-3 text-[12.5px] font-bold text-ink" {...props} />,
  h2: ({ node: _node, ...props }) => <p className="mt-3 text-[12.5px] font-bold text-ink" {...props} />,
  h3: ({ node: _node, ...props }) => <p className="mt-3 text-[12px] font-semibold text-ink" {...props} />,
  h4: ({ node: _node, ...props }) => <p className="mt-3 text-[12px] font-semibold text-ink" {...props} />,
  p: ({ node: _node, ...props }) => <p className="mt-1.5 text-[12px] leading-relaxed text-ink-2" {...props} />,
  ul: ({ node: _node, ...props }) => <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[12px] leading-relaxed text-ink-2" {...props} />,
  ol: ({ node: _node, ...props }) => <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-[12px] leading-relaxed text-ink-2" {...props} />,
  li: ({ node: _node, ...props }) => <li className="pl-0.5" {...props} />,
  a: ({ node: _node, href, ...props }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-semibold text-primary underline decoration-primary/40 underline-offset-2"
      {...props}
    />
  ),
  code: ({ node: _node, children, ...props }) => (
    <code className="rounded bg-glass-2 px-1 py-[1px] font-mono text-[11px] text-ink" {...props}>
      {children}
    </code>
  ),
  pre: ({ node: _node, children, ...props }) => (
    <pre className="mt-2 overflow-auto rounded-lg border border-line bg-glass-2 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-ink" {...props}>
      {children}
    </pre>
  ),
  blockquote: ({ node: _node, ...props }) => (
    <blockquote className="mt-2 border-l-2 border-primary/40 pl-2.5 text-[12px] leading-relaxed text-ink-2" {...props} />
  ),
};

function Meta({ label, value, mono }) {
  if (!value) return null;
  return (
    <span className="inline-flex items-baseline gap-1">
      <span className="text-[10.5px] uppercase tracking-[0.1em] text-ink-3">{label}</span>
      <span className={mono ? 'font-mono text-[11px] text-ink-2' : 'text-[11.5px] text-ink-2'}>{value}</span>
    </span>
  );
}

/** The expanded row: what this finding is, why it was flagged, and how to fix it. */
export default function AlertDetail({ alert }) {
  const cwes = cwesOf(alert.tags);
  const location = alert.path ? `${alert.path}${alert.line ? `:${alert.line}` : ''}` : '';
  const updated = alert.updatedAt ? new Date(alert.updatedAt).toLocaleDateString() : '';

  return (
    <div className="space-y-3 border-t border-line/70 bg-glass-2/40 px-4 py-4 sm:px-5">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={2} />
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-3">What the scan found</p>
              <p className="mt-1 text-[12px] font-medium leading-relaxed text-ink">
                {alert.message || alert.description || 'GitHub flagged this spot during a code scan.'}
              </p>
              {alert.description && alert.description !== alert.message ? (
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-2">{alert.description}</p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Meta label="Where" value={location} mono />
            <Meta label="Tool" value={alert.tool} />
            {alert.commit ? <Meta label="Commit" value={alert.commit} mono /> : null}
            {updated ? <Meta label="Updated" value={updated} /> : null}
          </div>

          {cwes.length ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {cwes.map((cwe) => (
                <span
                  key={cwe}
                  className="rounded-full border border-line bg-card px-2 py-[3px] text-[9.5px] font-semibold uppercase tracking-[0.1em] text-ink-3"
                >
                  {cwe}
                </span>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            {alert.helpUri ? (
              <a
                href={alert.helpUri}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary"
              >
                Rule documentation <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
            {alert.url ? (
              <a
                href={alert.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary"
              >
                Open the finding on GitHub <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-line bg-card px-3 py-3">
          <div className="flex items-center gap-1.5">
            <Wrench className="h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={2} />
            <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-3">How to fix it</p>
          </div>
          {alert.help ? (
            <div className="mt-1 max-h-[46vh] overflow-auto pr-1">
              <ReactMarkdown components={MARKDOWN}>{alert.help}</ReactMarkdown>
            </div>
          ) : (
            <p className="mt-1.5 text-[12px] leading-relaxed text-ink-2">
              GitHub has no written guidance for this rule. Open the finding on GitHub to see the flagged code and the
              rule's own reference, then remove the untrusted input or validate it before it reaches this call.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
