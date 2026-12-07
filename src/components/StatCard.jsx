import { cn } from '@/lib/utils';

const TONES = {
  primary: 'text-primary',
  amber: 'text-[#a9700c] dark:text-[#f6c26b]',
  sky: 'text-[#1f7ae0] dark:text-[#67c8f5]',
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'primary' }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-card p-5 shadow-[0_1px_0_rgba(255,255,255,0.5)_inset]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] text-ink-3">{label}</p>
          <p className="mt-2 font-heading text-[28px] font-semibold leading-none text-ink">{value}</p>
          {hint ? <p className="mt-2 text-[11.5px] leading-snug text-ink-2">{hint}</p> : null}
        </div>
        {Icon ? (
          <span
            className={cn(
              'grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full border border-line bg-glass-2',
              TONES[tone]
            )}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </span>
        ) : null}
      </div>
    </div>
  );
}