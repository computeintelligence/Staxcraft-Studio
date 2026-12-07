export default function MiniStatCard({ icon: Icon, label, value, loading }) {
  return (
    <div className="rounded-[18px] border border-surface-line bg-surface p-3.5">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-4 w-4" strokeWidth={1.8} />
      </span>
      <p className="mt-3 text-[18px] font-semibold leading-none tracking-[-0.02em] text-ink">
        {loading ? '—' : value}
      </p>
      <p className="mt-1 text-[10px] leading-snug text-ink-3">{label}</p>
    </div>
  );
}
