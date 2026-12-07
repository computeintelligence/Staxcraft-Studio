import { Database, ListChecks, Route, Server, Sparkles } from 'lucide-react';
import StackBadge from '@/components/ai/StackBadge';

const SECTIONS = [
  { key: 'pages', label: 'Pages & navigation', icon: Route },
  { key: 'data', label: 'Data model', icon: Database },
  { key: 'api', label: 'API & edge logic', icon: Server },
  { key: 'state', label: 'State & edge cases', icon: ListChecks },
];

/**
 * The Full-Stack Build Plan the agent produced before writing code, with the
 * readiness verdict for what the build actually shipped.
 */
export default function BuildPlanCard({ plan, readiness }) {
  if (!plan?.text) return null;
  const sections = SECTIONS.map((section) => ({ ...section, items: plan[section.key] || [] })).filter(
    (section) => section.items.length
  );

  return (
    <div className="rounded-2xl border border-primary/25 bg-[#8f7dff]/[0.07] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
          <Sparkles className="h-3 w-3" />
          Full-stack build plan
        </span>
        <StackBadge readiness={readiness} />
      </div>

      {sections.length === 0 ? (
        <p className="mt-2 whitespace-pre-wrap text-[11.5px] leading-relaxed text-ink-2">{plan.text}</p>
      ) : (
        <dl className="mt-2.5 space-y-2">
          {sections.map(({ key, label, icon: Icon, items }) => (
            <div key={key}>
              <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold text-ink-2">
                <Icon className="h-3 w-3 text-primary" />
                {label}
              </dt>
              <dd className="mt-0.5 space-y-0.5 pl-[18px]">
                {items.map((item) => (
                  <p key={item} className="text-[11.5px] leading-relaxed text-ink-2">
                    {item}
                  </p>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {readiness?.issues?.length ? (
        <ul className="mt-2.5 space-y-1 border-t border-line pt-2">
          {readiness.issues.map((issue) => (
            <li key={issue} className="text-[11px] leading-relaxed text-[#ffc79a]">
              {issue}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
