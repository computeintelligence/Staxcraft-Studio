import { useEffect, useState } from 'react';
import { Check, Loader2, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { cn } from '@/lib/utils';

const FALLBACK_PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    tagline: 'Ship your first app',
    features: [
      'Unlimited website → app conversions',
      'Android .apk builds',
      'Bottom navigation builder',
      '“Built with staxcraft studio” watermark',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 199,
    tagline: 'For growing businesses',
    features: ['Everything in Free', '5 custom apps', 'Priority build queue', 'Email support'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 499,
    tagline: 'White-label and iOS',
    features: ['Everything in Starter', 'iOS .ipa builds', 'Remove staxcraft studio watermark', 'Custom splash + icon pipeline'],
    highlighted: true,
  },
];

export default function Pricing() {
  const [plans, setPlans] = useState(FALLBACK_PLANS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const page = await base44.entities.Subscription.filter({}, { sort: 'price', limit: 10 });
        if (!cancelled && page.items.length > 0) setPlans(page.items);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="fade-up space-y-5">
      <header>
        <h1 className="page-title text-[26px] text-ink sm:text-[34px]">
          Plans
        </h1>
        <p className="mt-1 max-w-lg text-[12.5px] leading-relaxed text-ink-2">
          Everyone starts on Free. Paid tiers unlock iOS builds and remove the watermark — billing is not switched on yet, so
          these are previews of what is coming.
        </p>
      </header>

      {loading ? (
        <div className="flex min-h-[200px] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => {
            const isFree = Number(plan.price) === 0;
            return (
              <article
                key={plan.id || plan.name}
                className={cn(
                  'flex flex-col rounded-2xl border p-5 transition-shadow duration-300',
                  isFree
                    ? 'border-[#ded6ff] bg-gradient-to-b from-[#f1edff] to-[#e6dfff] text-ink shadow-[0_18px_36px_-26px_rgba(99,102,241,0.45)] dark:from-[#3a3560] dark:to-[#221f3d] dark:text-white'
                    : 'border-line bg-card shadow-[0_1px_0_rgba(255,255,255,0.5)_inset]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className={cn('text-[15px] font-semibold', isFree ? 'text-ink dark:text-white' : 'text-ink')}>{plan.name}</h2>
                  {isFree ? (
                    <span className="rounded-full bg-primary/12 px-2.5 py-1 text-[10px] font-medium text-primary dark:bg-white/15 dark:text-white">Current</span>
                  ) : null}
                  {!isFree && plan.highlighted ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold text-primary-foreground">
                      <Sparkles className="h-2.5 w-2.5" strokeWidth={1.7} />
                      Best value
                    </span>
                  ) : null}
                </div>
                <p className={cn('mt-1 text-[11.5px]', isFree ? 'text-ink-2 dark:text-white/60' : 'text-ink-2')}>
                  {plan.tagline || 'Everything you need'}
                </p>

                <p className="mt-4 flex items-baseline gap-1">
                  <span className={cn('font-heading text-[28px] font-semibold leading-none', isFree ? 'text-ink dark:text-white' : 'text-ink')}>
                    R{Number(plan.price)}
                  </span>
                  <span className={cn('text-[11.5px] font-medium', isFree ? 'text-ink-3 dark:text-white/60' : 'text-ink-3')}>
                    {isFree ? 'forever' : '/month'}
                  </span>
                </p>

                <ul className="mt-4 flex-1 space-y-2">
                  {(plan.features || []).map((feature) => (
                    <li
                      key={feature}
                      className={cn('flex items-start gap-2 text-[12px] leading-snug', isFree ? 'text-ink dark:text-white/85' : 'text-ink')}
                    >
                      <Check
                        className={cn('mt-0.5 h-3.5 w-3.5 shrink-0', isFree ? 'text-primary dark:text-white/70' : 'text-primary')}
                        strokeWidth={1.7}
                      />
                      {String(feature).replace(/MyApps Converter|MyApps/g, 'staxcraft studio')}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled
                  className={cn(
                    'mt-5 w-full cursor-not-allowed rounded-full px-3 py-2.5 text-[12px] font-semibold',
                    isFree
                      ? 'border border-primary/25 bg-white/60 text-primary dark:border-white/20 dark:bg-white/10 dark:text-white/70'
                      : 'ink-pill opacity-80'
                  )}
                >
                  {isFree ? 'Your current plan' : 'Coming soon'}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}