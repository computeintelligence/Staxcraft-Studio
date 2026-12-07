import { useId } from 'react';

/**
 * Premium AI mark for the AI Builder entry point: a violet → indigo → magenta
 * gradient gem tile with a crisp white spark cut into it and a smaller
 * companion spark, finished with a soft top sheen and an inner highlight.
 */
export default function AIBuilderIcon({ className, ...rest }) {
  const uid = useId();
  const tileId = `ai-builder-tile-${uid}`;
  const sheenId = `ai-builder-sheen-${uid}`;

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...rest}>
      <defs>
        <linearGradient id={tileId} x1="3" y1="1.5" x2="21" y2="22.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8b5cf6" />
          <stop offset="0.55" stopColor="#5b5bf0" />
          <stop offset="1" stopColor="#e0519b" />
        </linearGradient>
        <linearGradient id={sheenId} x1="12" y1="1.5" x2="12" y2="12.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x="1.5" y="1.5" width="21" height="21" rx="6.6" fill={`url(#${tileId})`} />
      <rect x="1.5" y="1.5" width="21" height="21" rx="6.6" fill={`url(#${sheenId})`} />
      <rect x="2" y="2" width="20" height="20" rx="6.1" stroke="#ffffff" strokeOpacity="0.28" />

      <path
        d="M10.4 5.4c.42 3.02 1.54 4.14 4.56 4.56-3.02.42-4.14 1.54-4.56 4.56-.42-3.02-1.54-4.14-4.56-4.56 3.02-.42 4.14-1.54 4.56-4.56Z"
        fill="#ffffff"
      />
      <path
        d="M17 13.6c.24 1.62.88 2.26 2.5 2.5-1.62.24-2.26.88-2.5 2.5-.24-1.62-.88-2.26-2.5-2.5 1.62-.24 2.26-.88 2.5-2.5Z"
        fill="#ffffff"
        fillOpacity="0.85"
      />
    </svg>
  );
}
