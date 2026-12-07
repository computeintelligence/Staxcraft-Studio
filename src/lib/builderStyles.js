/**
 * The GrapesJS canvas keeps component styling in its CSS composer: a plain
 * `style` attribute written into the canvas HTML is dropped when the canvas
 * re-renders, which stripped every template and block of its design.
 *
 * Converting inline styles into generated class rules keeps the markup
 * identical to look at, survives saving and reloading, and leaves the styles
 * editable in the Design panel.
 */
export function inlineStylesToClasses(html, css) {
  if (!html || typeof document === 'undefined') {
    return { html: html || '', css: css || '' };
  }

  const holder = document.createElement('template');
  holder.innerHTML = html;

  const rules = [];
  let index = 0;

  // Editor-only hooks must not reach the published page.
  holder.content.querySelectorAll('[data-gjs-type], [data-gjs-highlightable], [draggable]').forEach((element) => {
    element.removeAttribute('data-gjs-type');
    element.removeAttribute('data-gjs-highlightable');
    element.removeAttribute('draggable');
  });

  holder.content.querySelectorAll('[style]').forEach((element) => {
    const style = (element.getAttribute('style') || '').trim().replace(/;+$/, '');
    element.removeAttribute('style');
    if (!style) return;
    index += 1;
    const className = `b44-${index}`;
    element.classList.add(className);
    rules.push(`.${className}{${style}}`);
  });

  return {
    html: holder.innerHTML,
    css: [css || '', ...rules].filter(Boolean).join('\n'),
  };
}
