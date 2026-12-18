import { ExternalLink } from 'lucide-react';
import { guidanceFor } from '@/components/security/scanGuidance';

/** One refused scan read, explained: what happened, then how to fix it. */
export default function ScanStateGuide({ state, message }) {
  const guide = guidanceFor(state);

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[13px] font-semibold text-ink">{guide.title}</p>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-2">{guide.meaning}</p>
        {message ? (
          <p className="mt-2 rounded-lg border border-line bg-glass-2 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-ink-3">
            {message}
          </p>
        ) : null}
      </div>

      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-3">How to fix it</p>
        <ol className="mt-1.5 space-y-1.5">
          {guide.steps.map((step, index) => (
            <li key={step} className="flex gap-2 text-[12px] leading-relaxed text-ink-2">
              <span className="mt-[1px] grid h-[17px] w-[17px] shrink-0 place-items-center rounded-full border border-line bg-glass-2 text-[10px] font-bold text-ink-3">
                {index + 1}
              </span>
              <span className="min-w-0">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {guide.docs ? (
        <a
          href={guide.docs.href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary"
        >
          {guide.docs.label} <ExternalLink className="h-3 w-3" />
        </a>
      ) : null}
    </div>
  );
}
