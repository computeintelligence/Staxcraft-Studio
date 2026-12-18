import { useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import AlertDetail from '@/components/security/AlertDetail';
import StatusPill from '@/components/StatusPill';
import { cn } from '@/lib/utils';

const SEVERITIES = ['critical', 'high', 'medium', 'low'];

/** Severity keeps its own colour scale: it is not a build state. */
const SEVERITY_CLASS = {
  critical: 'border-destructive/25 bg-destructive/[0.07] text-destructive',
  high: 'border-[#C2410C]/25 bg-[#C2410C]/[0.07] text-[#C2410C]',
  medium: 'border-[#B45309]/25 bg-[#B45309]/[0.07] text-[#B45309]',
  low: 'border-line bg-glass-2 text-ink-2',
  unknown: 'border-line bg-glass-2 text-ink-3',
};

/** Open alerts read as a warning, fixed ones as ready, dismissed ones as quiet. */
const STATE_STATUS = { open: 'building', fixed: 'success', dismissed: 'queued' };

function SeverityPill({ severity }) {
  const key = SEVERITIES.includes(severity) ? severity : 'unknown';
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-[4px] text-[9.5px] font-semibold uppercase leading-none tracking-[0.13em]',
        SEVERITY_CLASS[key]
      )}
    >
      {key}
    </span>
  );
}

/** One row per open alert; a row opens to explain the finding and how to fix it. */
export default function AlertTable({ alerts }) {
  const [openKey, setOpenKey] = useState(null);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_1px_0_rgba(255,255,255,0.5)_inset]">
      <div className="max-h-[68vh] overflow-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead className="sticky top-0 z-10 backdrop-blur-xl">
            <tr className="bg-[hsl(var(--glass2))] text-[10.5px] uppercase tracking-[0.1em] text-ink-3">
              <th scope="col" className="px-4 py-3 font-medium">Rule</th>
              <th scope="col" className="px-4 py-3 font-medium">Severity</th>
              <th scope="col" className="px-4 py-3 font-medium">Location</th>
              <th scope="col" className="px-4 py-3 font-medium">State</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Explain</th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((alert, index) => {
              const key = alert.id ?? `${alert.rule}-${alert.path}-${alert.line}-${index}`;
              const open = openKey === key;
              return [
                <tr
                  key={key}
                  className={cn('cursor-pointer transition-colors hover:bg-muted', open && 'bg-muted/60')}
                  onClick={() => setOpenKey(open ? null : key)}
                >
                  <td className="px-4 py-3">
                    <p className="text-[12.5px] font-semibold text-ink">{alert.rule}</p>
                    {alert.description && alert.description !== alert.rule ? (
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-3">{alert.description}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <SeverityPill severity={alert.severity} />
                  </td>
                  <td className="px-4 py-3">
                    <p className="max-w-[260px] truncate font-mono text-[11.5px] text-ink-2" title={alert.path}>
                      {alert.path || '—'}
                      {alert.line ? `:${alert.line}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={STATE_STATUS[alert.state] || 'queued'} label={alert.state} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2.5">
                      {alert.url ? (
                        <a
                          href={alert.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary"
                        >
                          GitHub <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : null}
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={open ? `Hide the fix for ${alert.rule}` : `Explain ${alert.rule} and how to fix it`}
                        onClick={(event) => {
                          event.stopPropagation();
                          setOpenKey(open ? null : key);
                        }}
                        className="grid h-6 w-6 place-items-center rounded-full border border-line bg-glass-2 text-ink-3 transition-colors hover:text-ink"
                      >
                        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} strokeWidth={2} />
                      </button>
                    </div>
                  </td>
                </tr>,
                open ? (
                  <tr key={`${key}-detail`}>
                    <td colSpan={5} className="p-0">
                      <AlertDetail alert={alert} />
                    </td>
                  </tr>
                ) : null,
              ];
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
