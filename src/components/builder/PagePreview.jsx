import { useMemo, useRef } from 'react';
import { useSize } from '@/hooks/use-size';
import { cn } from '@/lib/utils';
import { fontLinksForCss } from '@/lib/builderFonts';

/**
 * Renders a builder page (compiled HTML + CSS, or a template's starting page)
 * inside a scaled, sandboxed iframe, so cards show the real design instead of
 * a hand-drawn placeholder. The page is laid out at desktop width and shrunk
 * to the card, which keeps its proportions at any thumbnail size.
 */

const DESIGN_WIDTH = 1200;

function escapeHtml(value) {
  return String(value || '').replace(/[<>&"]/g, '');
}

export function pageDocument({ html = '', css = '', title = 'Page preview' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<base target="_blank" />
<title>${escapeHtml(title)}</title>
${fontLinksForCss(css)}
<style>${css}</style>
</head>
<body>${html}</body>
</html>`;
}

export default function PagePreview({ html = '', css = '', title = 'Page preview', className }) {
  const boxRef = useRef(null);
  const size = useSize(boxRef);
  const srcDoc = useMemo(() => pageDocument({ html, css, title }), [html, css, title]);

  const scale = size?.width ? size.width / DESIGN_WIDTH : 0;

  return (
    <span ref={boxRef} className={cn('relative block h-full w-full overflow-hidden bg-white', className)} aria-hidden="true">
      {scale > 0 ? (
        <iframe
          title={title}
          srcDoc={srcDoc}
          sandbox=""
          tabIndex={-1}
          loading="lazy"
          scrolling="no"
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          style={{
            width: DESIGN_WIDTH,
            height: Math.ceil((size?.height || 0) / scale),
            transform: `scale(${scale})`,
          }}
        />
      ) : null}
    </span>
  );
}
