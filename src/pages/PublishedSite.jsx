import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { pagesFromProject } from '@/lib/builderPages';
import { fontLinksForCss } from '@/lib/builderFonts';

/**
 * The published page runs in a sandboxed iframe, so its links and forms cannot
 * reach the app on their own. This bridge reports a click on an internal link
 * ("/visit") to the viewer, which updates the address and scrolls the matching
 * section into view, and reports every form submission so the viewer can store
 * it and email the site owner.
 */
const siteBridge = (pagePaths) => `<script>
(function () {
  var pagePaths = ${JSON.stringify(pagePaths || [])};
  function isPage(key) {
    return pagePaths.indexOf(String(key || '').toLowerCase()) !== -1;
  }
  function formBySubmitId(id) {
    if (!id) return null;
    var forms = document.querySelectorAll('form[data-form-id], [data-form-id]');
    for (var i = 0; i < forms.length; i += 1) {
      if (forms[i].getAttribute('data-form-id') === id) return forms[i];
    }
    return null;
  }

  // A button the author pointed at a form: data-form-submit holds the form id.
  function submitTrigger(node) {
    var element = node;
    while (element && element.nodeType === 1) {
      if (element.getAttribute && element.getAttribute('data-form-submit')) return element;
      element = element.parentElement;
    }
    return null;
  }

  // Form blocks built from divs carry data-form-id instead of a <form> tag.
  function formRootOf(node) {
    var element = node;
    while (element && element.nodeType === 1) {
      if (element.getAttribute && element.getAttribute('data-form-id')) return element;
      element = element.parentElement;
    }
    return null;
  }

  function isSubmitControl(element) {
    if (!element || element.nodeType !== 1) return false;
    var tag = String(element.tagName || '').toUpperCase();
    var type = String(element.getAttribute('type') || '').toLowerCase();
    if (type === 'submit') return true;
    if (tag !== 'BUTTON' && tag !== 'A' && tag !== 'INPUT') return false;
    if (tag === 'A') {
      var href = String(element.getAttribute('href') || '');
      if (href && href.charAt(0) !== '#') return false;
    }
    var text = String(tag === 'INPUT' ? element.value || '' : element.textContent || '').trim();
    return /send|subscribe|join|submit|sign\\s?up|request|contact|book|get started/i.test(text);
  }

  function formTypeOf(form) {
    var declared = String(form.getAttribute('data-form-type') || '').toLowerCase();
    if (declared === 'newsletter' || declared === 'form') return declared;
    var fields = form.querySelectorAll(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="password"]):not([type="file"]), textarea, select'
    );
    var emailOnly =
      fields.length === 1 && String(fields[0].getAttribute('type') || '').toLowerCase() === 'email';
    return emailOnly ? 'newsletter' : 'form';
  }

  document.addEventListener('click', function (event) {
    var node = event.target;
    while (node && node.nodeType !== 1) node = node.parentNode;
    var trigger = submitTrigger(node);
    if (trigger) {
      var targetForm = formBySubmitId(trigger.getAttribute('data-form-submit'));
      if (targetForm) {
        event.preventDefault();
        startSubmit(targetForm, trigger);
        return;
      }
    }
    // The send control of a form block built from divs.
    var control = node.closest ? node.closest('button, a, input') : null;
    var formRoot = control ? formRootOf(control) : null;
    if (control && formRoot && isSubmitControl(control)) {
      event.preventDefault();
      startSubmit(formRoot, control);
      return;
    }
    while (node && node.tagName !== 'A') node = node.parentElement;
    if (!node) return;
    var href = node.getAttribute('href') || '';
    if (!href || href.indexOf('//') === 0) return;
    if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return;
    // "#contact" opens the Contact page when the site has one. Any other "#"
    // placeholder stays on the page instead of opening a blank tab through the
    // document's base target.
    if (href.charAt(0) === '#') {
      event.preventDefault();
      var anchor = href.slice(1).replace(/^\\/+|\\/+$/g, '');
      if (!isPage(anchor)) return;
      window.parent.postMessage({ source: 'builder-site', type: 'link', path: '/' + anchor.toLowerCase() }, '*');
      return;
    }
    event.preventDefault();
    var path = href.replace(/^\\/+|\\/+$/g, '');
    window.parent.postMessage({ source: 'builder-site', type: 'link', path: '/' + path }, '*');
  });
  // ---- Forms ----
  var formCounter = 0;
  var requestCounter = 0;
  var pending = {};

  function formIdOf(form) {
    var id = form.getAttribute('data-form-id');
    if (id) return id;
    formCounter += 1;
    return 'form-' + formCounter;
  }

  function formNameOf(form) {
    var named = form.getAttribute('data-form-name');
    if (named) return named;
    var heading = form.querySelector('h1, h2, h3, h4, strong, p');
    var text = heading ? String(heading.textContent || '').replace(/\\s+/g, ' ').trim() : '';
    return text.slice(0, 80);
  }

  // Sign-in cards are design pieces, not something a visitor submits.
  function submittable(form) {
    if (form.getAttribute('data-form-skip')) return false;
    return !form.querySelector('input[type="password"]');
  }

  function collect(form) {
    var fields = {};
    var honeypot = '';
    var nodes = form.querySelectorAll('input, textarea, select');
    var index = 0;
    for (var i = 0; i < nodes.length; i += 1) {
      var el = nodes[i];
      var type = String(el.getAttribute('type') || el.tagName || '').toLowerCase();
      if (type === 'submit' || type === 'button' || type === 'reset' || type === 'file' || type === 'password') continue;
      index += 1;
      var name = el.getAttribute('name') || el.getAttribute('aria-label') || el.getAttribute('placeholder') || ('Field ' + index);
      if (type === 'hidden' && /gotcha|honeypot|website_url/i.test(name)) {
        honeypot = el.value || '';
        continue;
      }
      var value = '';
      if (type === 'checkbox') value = el.checked ? (el.value && el.value !== 'on' ? el.value : 'Yes') : '';
      else if (type === 'radio') value = el.checked ? el.value : '';
      else value = el.value;
      value = String(value || '').trim();
      if (value) fields[name] = value;
    }
    return { fields: fields, honeypot: honeypot };
  }

  function submitButton(form) {
    return form.querySelector('button[type="submit"]') || form.querySelector('button:not([type])') || form.querySelector('input[type="submit"]');
  }

  function setBusy(entry, busy) {
    var button = entry.button;
    if (!button) return;
    // Restoring the saved markup keeps a styled button (icon, spans) intact
    // after a send; textContent would flatten it to plain text.
    if (!entry.label) entry.label = button.innerHTML;
    button.disabled = busy;
    button.style.opacity = busy ? '0.7' : '';
    if (button.tagName === 'BUTTON' || button.tagName === 'A') {
      button.innerHTML = busy ? 'Sending…' : entry.label;
    }
  }

  function showNote(form, text, tone) {
    var note = form.querySelector('[data-form-note]');
    if (!note) {
      note = document.createElement('p');
      note.setAttribute('data-form-note', '1');
      note.style.margin = '10px 0 0';
      note.style.fontSize = '12.5px';
      note.style.fontWeight = '700';
      note.style.lineHeight = '1.5';
      note.style.textAlign = 'center';
      form.appendChild(note);
    }
    note.textContent = text;
    note.style.color = tone === 'error' ? '#C0322B' : '#12805C';
  }

  function showDone(form, text) {
    var box = document.createElement('div');
    box.style.padding = '14px 16px';
    box.style.borderRadius = '12px';
    box.style.background = 'rgba(18,128,92,0.10)';
    box.style.color = '#0F6B4C';
    box.style.fontSize = '13px';
    box.style.fontWeight = '700';
    box.style.lineHeight = '1.5';
    box.style.textAlign = 'center';
    box.textContent = text || 'Thanks!';
    form.innerHTML = '';
    form.appendChild(box);
    form.setAttribute('data-form-done', '1');
  }

  /** Sends a form; trigger is the button the visitor actually pressed. */
  function startSubmit(form, trigger) {
    if (!submittable(form) || form.getAttribute('data-form-done')) return;
    var collected = collect(form);
    if (!Object.keys(collected.fields).length) {
      // A button outside the form sends the visitor to the fields it needs.
      if (trigger && !form.contains(trigger)) {
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      showNote(form, 'Please fill in the form before sending it.', 'error');
      return;
    }
    requestCounter += 1;
    var requestId = 'request-' + requestCounter;
    var button = trigger || submitButton(form);
    var entry = { form: form, button: button, label: '' };
    pending[requestId] = entry;
    setBusy(entry, true);
    window.parent.postMessage({
      source: 'builder-site',
      type: 'form-submit',
      requestId: requestId,
      formId: formIdOf(form),
      formName: formNameOf(form),
      formType: formTypeOf(form),
      fields: collected.fields,
      honeypot: collected.honeypot
    }, '*');
    setTimeout(function () {
      var waiting = pending[requestId];
      if (!waiting) return;
      delete pending[requestId];
      setBusy(waiting, false);
      showNote(waiting.form, 'The form could not be sent. Please try again.', 'error');
    }, 20000);
  }

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || String(form.tagName || '').toUpperCase() !== 'FORM') return;
    event.preventDefault();
    startSubmit(form, null);
  }, true);

  window.addEventListener('message', function (event) {
    var data = event.data || {};
    if (data.source !== 'builder-site-parent') return;
    if (data.type === 'scroll') {
      var target = data.id ? document.getElementById(String(data.id)) : null;
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else window.scrollTo(0, 0);
      return;
    }
    if (data.type !== 'form-result') return;
    var entry = pending[data.requestId];
    if (!entry) return;
    delete pending[data.requestId];
    if (data.ok) {
      // A button outside the form survives the swap, so hand it back.
      if (entry.button && !entry.form.contains(entry.button)) setBusy(entry, false);
      showDone(entry.form, data.message);
      return;
    }
    setBusy(entry, false);
    showNote(entry.form, data.message || 'Something went wrong. Please try again.', 'error');
  });
})();
</script>`;

/**
 * Public, signed-out viewer for a published builder project.
 *
 * The page is rendered inside a sandboxed iframe: the author's HTML/CSS runs in
 * an opaque origin, so its styles and scripts can never touch this application.
 * No app shell is rendered around it.
 */
function documentFor(project, page, pages) {
  const css = page?.css || '';
  const title = [project.app_name || 'Published site', page?.path ? page.name : ''].filter(Boolean).join(' — ');
  const favicon = String(project?.project_json?.favicon || '').replace(/["<>]/g, '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<base target="_blank" />
<title>${String(title).replace(/[<>&"]/g, '')}</title>
${favicon ? `<link rel="icon" href="${favicon}" />` : ''}
${fontLinksForCss(css)}
<style>${css}</style>
</head>
<body>
${page?.html || ''}
${siteBridge((pages || []).map((entry) => entry.path).filter(Boolean))}
</body>
</html>`;
}

export default function PublishedSite() {
  const { slug } = useParams();
  const params = useParams();
  const navigate = useNavigate();
  const frameRef = useRef(null);
  const [project, setProject] = useState(null);
  const [state, setState] = useState('loading');

  const subPath = String(params['*'] || '').replace(/^\/+|\/+$/g, '');

  const pages = useMemo(() => (project ? pagesFromProject(project) : []), [project]);
  const wantedPath = subPath.toLowerCase();
  const activePage = useMemo(
    () => pages.find((page) => page.path && page.path.toLowerCase() === wantedPath) || pages[0] || null,
    [pages, wantedPath]
  );
  const isPagePath = pages.some((page) => page.path && page.path.toLowerCase() === wantedPath);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const page = await base44.entities.BuilderProject.filter({ slug }, { limit: 1 });
        const record = page.items.find((item) => item.published_url);
        if (!alive) return;
        if (!record) {
          setState('missing');
          return;
        }
        setProject(record);
        document.title = record.app_name || 'Published site';
        setState('ready');
      } catch {
        if (alive) setState('missing');
      }
    })();
    return () => {
      alive = false;
    };
  }, [slug]);

  // Internal links keep the visitor inside the site; form submissions are
  // stored and emailed by the builderFormSubmit function, then answered inside
  // the frame so the visitor sees the result.
  useEffect(() => {
    const reply = (payload) => {
      frameRef.current?.contentWindow?.postMessage({ source: 'builder-site-parent', ...payload }, '*');
    };

    const submit = async (data) => {
      const requestId = String(data.requestId || '');
      try {
        const { data: result } = await base44.functions.invoke('builderFormSubmit', {
          project_id: project?.id,
          form_id: data.formId,
          form_name: data.formName,
          form_type: data.formType,
          page_path: subPath,
          fields: data.fields,
          honeypot: data.honeypot,
        });
        reply({ type: 'form-result', requestId, ok: true, message: result?.message || '' });
      } catch (error) {
        reply({
          type: 'form-result',
          requestId,
          ok: false,
          message: error?.message || 'The form could not be sent. Please try again.',
        });
      }
    };

    const onMessage = (event) => {
      if (!frameRef.current || event.source !== frameRef.current.contentWindow) return;
      const data = event.data || {};
      if (data.source !== 'builder-site') return;
      if (data.type === 'link') {
        const path = String(data.path || '/').replace(/^\/+|\/+$/g, '');
        navigate(path ? `/site/${slug}/${path}` : `/site/${slug}`);
        return;
      }
      if (data.type === 'form-submit' && project?.id) submit(data);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [navigate, project?.id, slug, subPath]);

  // A sub-path that is not a page still opens a section of the same name.
  useEffect(() => {
    if (state !== 'ready' || !subPath || isPagePath) return undefined;
    const timer = setTimeout(() => {
      frameRef.current?.contentWindow?.postMessage(
        { source: 'builder-site-parent', type: 'scroll', id: subPath },
        '*'
      );
    }, 120);
    return () => clearTimeout(timer);
  }, [state, subPath, isPagePath]);

  // The site's favicon belongs in the browser tab, which is this document.
  useEffect(() => {
    const href = String(project?.project_json?.favicon || '');
    if (state !== 'ready' || !href) return undefined;
    const links = Array.from(document.querySelectorAll('link[rel="icon"]'));
    const previous = links.map((node) => node.getAttribute('href'));
    links.forEach((node) => node.setAttribute('href', href));
    return () => links.forEach((node, index) => node.setAttribute('href', previous[index]));
  }, [project, state]);

  // Every page has its own address, so the tab title follows the page.
  useEffect(() => {
    if (state !== 'ready' || !project) return;
    document.title = [project.app_name || 'Published site', activePage?.path ? activePage.name : '']
      .filter(Boolean)
      .join(' — ');
  }, [state, project, activePage]);

  const srcDoc = useMemo(
    () => (project && activePage ? documentFor(project, activePage, pages) : ''),
    [project, activePage, pages]
  );

  if (state === 'loading') {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[#F7F7FB]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (state === 'missing') {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[#F7F7FB] px-6">
        <div className="max-w-sm text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A8A99]">404</p>
          <h1 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#0F0F1A]">This page is not published</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-[#5B5B6B]">
            The address may be wrong, or its owner has not published the site yet.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#4F46E5] px-4 py-2 text-[12.5px] font-semibold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to staxcraft studio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <iframe
      ref={frameRef}
      title={project?.app_name || 'Published site'}
      srcDoc={srcDoc}
      sandbox="allow-scripts allow-forms allow-popups allow-modals allow-downloads"
      className="h-[100dvh] w-full border-0 bg-white"
    />
  );
}
