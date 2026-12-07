import moment from 'moment';
import { isFreePlan } from '@/lib/plan';

function Stat({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[13px] font-semibold leading-none text-ink">{value}</p>
      <p className="mt-1 truncate text-[9.5px] text-ink-3">{label}</p>
    </div>
  );
}

export default function UsageOverview({ completed, apps, lastActivity, loading, user }) {
  const last = lastActivity ? moment(lastActivity).format('D MMM') : '—';

  return (
    <section className="tint-card relative overflow-hidden rounded-[20px] border border-surface-line p-4">
      <span className="pointer-events-none absolute -bottom-12 -right-10 h-32 w-32 rounded-full border border-primary/20" aria-hidden="true" />
      <span className="pointer-events-none absolute -bottom-5 -right-3 h-20 w-20 rounded-full border border-primary/30" aria-hidden="true" />
      <span className="pointer-events-none absolute right-5 top-5 h-1.5 w-1.5 rounded-full bg-primary/50" aria-hidden="true" />

      <p className="text-[11px] font-medium text-ink-2">Builds completed</p>
      <p className="mt-1.5 text-[30px] font-semibold leading-none tracking-[-0.03em] text-ink">
        {loading ? '—' : completed}
      </p>
      <p className="mt-1 text-[10.5px] text-ink-3">Successful compilations</p>

      <div className="relative mt-5 grid grid-cols-3 gap-2">
        <Stat label="Apps" value={loading ? '—' : apps} />
        <Stat label="Plan" value={isFreePlan(user) ? 'Free' : 'Pro'} />
        <Stat label="Last build" value={loading ? '—' : last} />
      </div>
    </section>
  );
}
