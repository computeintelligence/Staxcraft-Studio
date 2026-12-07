import moment from 'moment';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CreditCard } from 'lucide-react';
import { isFreePlan } from '@/lib/plan';

/**
 * Current-plan card for the dashboard rail: a deep violet card with an aurora
 * wash, a frosted account strip and a gold chip — quiet, premium, and clearly
 * separate from the pastel canvas around it.
 */
export default function PlanCard({ user }) {
  const name = user?.full_name || 'Guest';
  const since = user?.created_date ? moment(user.created_date).format('MMM YYYY') : '—';
  const initial = name.trim().charAt(0).toUpperCase() || 'A';
  const free = isFreePlan(user);

  return (
    <section className="relative overflow-hidden rounded-[20px] border border-white/15 bg-[linear-gradient(155deg,#241a52_0%,#342a7a_46%,#5b3fd6_100%)] p-4 text-white shadow-[0_24px_44px_-28px_rgba(48,30,120,0.8)]">
      <span className="pointer-events-none absolute -right-12 -top-14 h-36 w-36 rounded-full bg-[#a78bfa]/45 blur-2xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[#38bdf8]/25 blur-2xl" aria-hidden="true" />
      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.12),transparent_38%)]" aria-hidden="true" />

      <div className="relative flex items-center justify-between">
        <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/55">Current plan</p>
        <CreditCard className="h-4 w-4 text-white/50" strokeWidth={1.6} />
      </div>

      <div className="relative mt-3 flex items-baseline gap-2">
        <p className="text-[26px] font-semibold leading-none tracking-[-0.02em]">{free ? 'Free' : 'Pro'}</p>
        <span className="rounded-full bg-white/12 px-1.5 py-[2px] text-[8px] font-semibold uppercase tracking-[0.12em] text-white/75 ring-1 ring-inset ring-white/15">
          {free ? 'Starter' : 'Lifetime'}
        </span>
      </div>
      <p className="relative mt-1.5 text-[10.5px] text-white/60">
        {free ? 'Watermark included' : 'Lifetime · no watermark'}
      </p>

      <div className="relative mt-4 flex items-center gap-2 rounded-xl bg-white/[0.07] px-2.5 py-2 ring-1 ring-inset ring-white/10">
        {user?.avatar_url ? (
          <img src={user.avatar_url} alt="" className="h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-white/25" />
        ) : (
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 text-[9px] font-semibold text-white ring-1 ring-white/20">
            {initial}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[8px] uppercase tracking-[0.16em] text-white/50">Account</p>
          <p className="truncate text-[11px] font-medium text-white">{name}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[8px] uppercase tracking-[0.16em] text-white/50">Since</p>
          <p className="text-[11px] font-medium text-white">{since}</p>
        </div>
      </div>

      <div className="relative mt-3.5 flex items-center justify-between">
        <span
          className="relative grid h-5 w-7 place-items-center overflow-hidden rounded-[5px] bg-[linear-gradient(145deg,#f7e7b8,#d6b46a_58%,#b8934a)] ring-1 ring-inset ring-white/30"
          aria-hidden="true"
        >
          <span className="h-2.5 w-4 rounded-[2px] border border-[#8a6a2f]/45" />
        </span>
        <Link
          to="/pricing"
          className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-semibold text-white ring-1 ring-inset ring-white/20 transition-colors hover:bg-white/20"
        >
          {free ? 'Upgrade' : 'Manage plan'}
          <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
        </Link>
      </div>
    </section>
  );
}
