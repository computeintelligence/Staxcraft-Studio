export default function StepIndicator({ steps, current, onSelect }) {
  return (
    <ol className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar" aria-label="Builder steps">
      {steps.map((step, index) => {
        const isActive = index === current;
        const isDone = index < current;
        return (
          <li key={step} className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-current={isActive ? 'step' : undefined}
              className={
                'flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[11.5px] font-medium transition-all duration-200 ' +
                (isActive
                  ? 'ink-pill'
                  : isDone
                    ? 'border border-line bg-glass-2 text-accent-foreground'
                    : 'text-ink-3 hover:bg-glass')
              }
            >
              <span
                className={
                  'grid h-4 w-4 place-items-center rounded-full text-[9px] font-semibold ' +
                  (isActive ? 'bg-white/25' : isDone ? 'bg-primary/15' : 'bg-muted')
                }
              >
                {index + 1}
              </span>
              {step}
            </button>
            {index < steps.length - 1 ? <span className="h-px w-4 bg-line" aria-hidden="true" /> : null}
          </li>
        );
      })}
    </ol>
  );
}