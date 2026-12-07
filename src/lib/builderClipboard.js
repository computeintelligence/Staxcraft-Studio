/**
 * Copy & paste for the builder.
 *
 * GrapesJS keeps component styles in page-level CSS rules (`.b44-1{...}`), and
 * those class names are generated per page, so a copied component that is
 * pasted on another page could pick up the wrong rules. A copy is therefore
 * flattened into markup with its styles inline: it keeps its look anywhere,
 * and `inlineStylesToClasses` gives it fresh class names when the page saves.
 */

function splitCss(css) {
  const rules = [];
  const media = [];
  const input = String(css || '');
  let index = 0;

  while (index < input.length) {
    const open = input.indexOf('{', index);
    if (open === -1) break;
    const selector = input.slice(index, open).trim();
    let depth = 1;
    let end = open + 1;
    while (end < input.length && depth > 0) {
      if (input[end] === '{') depth += 1;
      else if (input[end] === '}') depth -= 1;
      end += 1;
    }
    const body = input.slice(open + 1, end - 1);
    if (selector.startsWith('@')) media.push(`${selector}{${body}}`);
    else if (selector) rules.push({ selector, body });
    index = end;
  }

  return { rules, media: media.join('\n') };
}

/** Selectors with a state (`:hover`) must not be painted on permanently. */
function usableSelector(selector) {
  return Boolean(selector) && selector !== '*' && !selector.includes(':');
}

/**
 * Turns a component's HTML and its matched CSS into markup whose styles sit on
 * the elements themselves. Media rules are returned separately because they
 * cannot be inlined; the caller adds them to the page that receives the paste.
 */
export function flattenComponentCss(html, css) {
  if (typeof document === 'undefined') return { html: html || '', media: '' };

  const holder = document.createElement('template');
  holder.innerHTML = html || '';
  const { rules, media } = splitCss(css);
  if (rules.length) {
    Array.from(holder.content.querySelectorAll('*')).forEach((element) => {
      const declarations = [];
      rules.forEach(({ selector, body }) => {
        const matches = selector
          .split(',')
          .map((part) => part.trim())
          .filter(usableSelector)
          .some((part) => {
            try {
              return element.matches(part);
            } catch (error) {
              return false;
            }
          });
        if (matches) declarations.push(body);
      });
      if (!declarations.length) return;
      const style = [element.getAttribute('style'), ...declarations].filter(Boolean).join(';');
      element.setAttribute('style', style);
    });
  }

  return { html: holder.innerHTML, media };
}
