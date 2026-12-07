import { createZip } from './zipWriter.ts';

function escapeHtml(value: unknown) {
  return String(value || '').replace(/[<>&"]/g, (character) => {
    return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[character] || character;
  });
}

/** The single page a compiled app opens, with its CSS linked next to it. */
export function bundleHtml(project: Record<string, any>) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(project.app_name || 'App')}</title>
<link rel="stylesheet" href="styles.css" />
</head>
<body>
${project.compiled_html || ''}
</body>
</html>`;
}

/**
 * Offline bundle mode: the static HTML/CSS the runner ships inside the binary.
 */
export function buildOfflineZip(project: Record<string, any>): Uint8Array {
  return createZip([
    { name: 'index.html', data: bundleHtml(project) },
    { name: 'styles.css', data: project.compiled_css || '' },
  ]);
}
