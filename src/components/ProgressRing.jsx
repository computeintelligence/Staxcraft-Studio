import { useId } from 'react';

/**
 * Build progress as a small badge rather than a bare ring: a soft tinted disc,
 * a gradient arc with a rounded cap and either the live percentage or a check
 * once the build is complete.
 */
export default function ProgressRing({ value = 0, size = 40, stroke = 3.5, className = '' }) {
  const pct = Math.min(100, Math.max(0, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const gradientId = `ring-${uid}`;
  const doneId = `done-${uid}`;
  const done = pct >= 100;
  const center = size / 2;
  const tick = size * 0.17;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      role="img"
      aria-label={`${Math.round(pct)}% complete`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="100%" stopColor="hsl(268 88% 71%)" />
        </linearGradient>
        {/* A finished build gets a living emerald, not a flat stamp. */}
        <linearGradient id={doneId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="46%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {done ? (
        <>
          {/* Finished builds show the solid mark on its own — no ring or outline. */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill={`url(#${doneId})`}
            style={{ filter: 'drop-shadow(0 3px 7px rgba(5, 150, 105, 0.38))' }}
          />
          <circle
            cx={center}
            cy={center}
            r={radius - 0.6}
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.32"
            strokeWidth={Math.max(0.8, size * 0.02)}
          />
          <path
            d={`M${center - tick * 0.62} ${center + tick * 0.04} L${center - tick * 0.12} ${center + tick * 0.5} L${center + tick * 0.68} ${center - tick * 0.46}`}
            fill="none"
            stroke="#fff"
            strokeWidth={Math.max(1.4, size * 0.085)}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <circle cx={center} cy={center} r={radius - stroke / 2} fill="currentColor" className="text-primary/[0.07]" />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-primary/15"
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
            transform={`rotate(-90 ${center} ${center})`}
          />
          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={Math.max(7, Math.round(size * 0.27))}
            fontWeight="700"
            className="fill-ink-2"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {Math.round(pct)}
          </text>
        </>
      )}
    </svg>
  );
}
