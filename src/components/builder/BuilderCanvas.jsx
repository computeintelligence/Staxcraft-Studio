import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import grapesjs from 'grapesjs';
import 'grapesjs/dist/css/grapes.min.css';
import {
  ArrowUp,
  Blocks,
  ChevronDown,
  ChevronLeft,
  ClipboardPaste,
  Copy,
  CopyPlus,
  FileStack,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Link2,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { CANVAS_FRAME_STYLE, STARTER_CSS, STARTER_HTML, BUILDER_BLOCKS } from '@/lib/builderBlocks';
import { BUILDER_TEMPLATES } from '@/lib/builderTemplates';
import { flattenComponentCss } from '@/lib/builderClipboard';
import { inlineStylesToClasses } from '@/lib/builderStyles';
import { ensureFontStylesheet, fontFromStack, fontStack, googleFontsHref } from '@/lib/builderFonts';
import { pageHrefFor } from '@/lib/builderLinks';
import { activePageFromProject, createPage, pagesFromProject } from '@/lib/builderPages';
import { uploadBuilderAsset } from '@/lib/builderProjects';
import BlockPalette from '@/components/builder/BlockPalette';
import BuilderFormSettings from '@/components/builder/BuilderFormSettings';
import BuilderFormButton from '@/components/builder/BuilderFormButton';
import FontPicker from '@/components/builder/FontPicker';
import BuilderPagesPanel from '@/components/builder/BuilderPagesPanel';
import IconsPanel from '@/components/builder/IconsPanel';
import LinkEditor from '@/components/builder/LinkEditor';
import MediaPanel from '@/components/builder/MediaPanel';
import TemplateGallery from '@/components/builder/TemplateGallery';
import TextToolbar from '@/components/builder/TextToolbar';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'pages', label: 'Pages', icon: FileStack },
  { id: 'blocks', label: 'Blocks', icon: Blocks },
  { id: 'icons', label: 'Icons', icon: Shapes },
  { id: 'layers', label: 'Layers', icon: Layers },
  { id: 'media', label: 'Media', icon: ImageIcon },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
];

const STYLE_SECTORS = [
  { name: 'Layout', open: true, properties: ['display', 'flex-direction', 'justify-content', 'align-items', 'gap'] },
  { name: 'Spacing', open: false, properties: ['margin', 'padding'] },
  { name: 'Size', open: false, properties: ['width', 'height', 'max-width'] },
  {
    name: 'Typography',
    open: true,
    properties: ['font-size', 'font-weight', 'line-height', 'letter-spacing', 'color', 'text-align'],
  },
  { name: 'Background', open: false, properties: ['background-color', 'background'] },
  { name: 'Border & shadow', open: false, properties: ['border-radius', 'border', 'box-shadow'] },
  { name: 'Effects', open: false, properties: ['opacity', 'transform', 'transition'] },
];

function hasCanvasContent(projectJson) {
  if (!projectJson || typeof projectJson !== 'object') return false;
  return Boolean(projectJson.pages?.length || projectJson.styles?.length);
}

function selectionName(component) {
  if (!component) return '';
  return component.get('name') || component.get('tagName') || component.get('type') || 'element';
}

const SKIP_FIELD_TYPES = new Set(['hidden', 'submit', 'button', 'reset', 'file', 'image']);
// Controls that send a form read like this; a plain "Read more" does not.
const SUBMIT_LABEL = /send|subscribe|join|submit|sign\s?up|request|contact|book|get started/i;

const tagOf = (component) => String(component?.get?.('tagName') || '').toLowerCase();
const attrsOf = (component) => component?.getAttributes?.() || {};

/** The fields a container holds, and whether one of them is a password. */
function fieldsWithin(component) {
  const info = { count: 0, emails: 0, password: false };
  const walk = (node) => {
    const tag = tagOf(node);
    const type = String(attrsOf(node).type || '').toLowerCase();
    if (tag === 'input' && type === 'password') {
      info.password = true;
      return;
    }
    if (tag === 'input' && !SKIP_FIELD_TYPES.has(type)) {
      info.count += 1;
      if (type === 'email') info.emails += 1;
      return;
    }
    if (tag === 'textarea' || tag === 'select') {
      info.count += 1;
      return;
    }
    node.components?.().forEach(walk);
  };
  component.components?.().forEach(walk);
  return info;
}

function textWithin(component) {
  const element = component?.getEl?.();
  if (element?.textContent) return String(element.textContent).trim();
  let text = '';
  const walk = (node) => {
    if (node.get?.('type') === 'text') text += ` ${node.get('content') || ''}`;
    node.components?.().forEach(walk);
  };
  walk(component);
  return text.trim();
}

/** The button, link or submit input that sends a form. */
function submitControlWithin(component) {
  let found = null;
  const walk = (node) => {
    if (found) return;
    const tag = tagOf(node);
    const attrs = attrsOf(node);
    const type = String(attrs.type || '').toLowerCase();
    if (type === 'submit') {
      found = node;
      return;
    }
    if (tag === 'button' || tag === 'a' || tag === 'input') {
      const label = tag === 'input' ? String(attrs.value || '') : textWithin(node);
      if (SUBMIT_LABEL.test(label)) {
        found = node;
        return;
      }
    }
    node.components?.().forEach(walk);
  };
  component.components?.().forEach(walk);
  return found;
}

/**
 * A form block: a real <form>, an element the site already marked with
 * data-form-id, or the card a premium form template builds out of divs — it
 * holds the fields and the send control.
 */
function isFormRoot(component) {
  if (!component || component.get('type') === 'wrapper') return false;
  if (attrsOf(component)['data-form-skip']) return false;
  if (tagOf(component) === 'form' || attrsOf(component)['data-form-id']) return true;
  const info = fieldsWithin(component);
  if (info.password || !info.count) return false;
  // A lone text field (a search box) is not a form; one email field is.
  if (info.count === 1 && !info.emails) return false;
  return Boolean(submitControlWithin(component));
}

/** The innermost form blocks in a subtree. */
function formRootsWithin(component) {
  const nested = [];
  component.components?.().forEach((child) => nested.push(...formRootsWithin(child)));
  if (nested.length) return nested;
  return isFormRoot(component) ? [component] : [];
}

/** The form a selected component sits in, if any. */
function enclosingForm(component) {
  let node = component;
  while (node && typeof node.get === 'function') {
    if (isFormRoot(node)) return node;
    const parent = node.parent?.();
    if (!parent || parent.get('type') === 'wrapper') return null;
    node = parent;
  }
  return null;
}

/**
 * A stable id the published site uses to look up this form's settings. Forms
 * inserted from the palette already carry one; anything else gets one the
 * first time it is seen.
 */
let formIdSeq = 0;
function formIdOf(form) {
  if (!form) return '';
  const existing = String(form.getAttributes()['data-form-id'] || '');
  if (existing) return existing;
  formIdSeq += 1;
  const id = `form-${Date.now().toString(36).slice(-4)}${formIdSeq.toString(36)}`;
  form.addAttributes({ 'data-form-id': id });
  return id;
}

/** The form's own heading, shown beside its settings. */
function formLabelOf(form) {
  const element = form?.getEl?.();
  const heading = element?.querySelector?.('h1, h2, h3, h4, strong, p');
  const text = String(heading?.textContent || '').replace(/\s+/g, ' ').trim();
  return text.slice(0, 48);
}

/** A name for the form in the button menu: its own label, else the section's. */
function formTitleOf(form) {
  const named = String(form?.getAttributes?.()['data-form-name'] || '').trim();
  if (named) return named;
  const inside = formLabelOf(form);
  if (inside) return inside;
  const element = form?.getEl?.();
  const section = element?.closest?.('section') || element?.parentElement;
  const heading = section?.querySelector?.('h1, h2, h3');
  return String(heading?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

/** Whether a form collects signups or messages, matching the backend's rule. */
function formTypeOf(form) {
  const declared = String(form.getAttributes()['data-form-type'] || '').toLowerCase();
  if (declared === 'newsletter' || declared === 'form') return declared;
  const info = fieldsWithin(form);
  return info.count === 1 && info.emails === 1 ? 'newsletter' : 'form';
}

/** Every form block on the page, so a button can be pointed at one. */
function formsOnCanvas(editor) {
  const wrapper = editor?.getWrapper?.();
  if (!wrapper) return [];
  return formRootsWithin(wrapper).map((form) => ({
    id: formIdOf(form),
    label: formTitleOf(form) || 'this form',
    type: formTypeOf(form),
  }));
}

/**
 * Tags the form blocks the templates build out of divs, so a click on their
 * send control finds them on the published page.
 */
function markCanvasForms(editor) {
  const wrapper = editor?.getWrapper?.();
  if (!wrapper) return;
  formRootsWithin(wrapper).forEach((form) => {
    formIdOf(form);
    if (!form.getAttributes()['data-form-type']) {
      form.addAttributes({ 'data-form-type': formTypeOf(form) });
    }
  });
}

const TEXT_TAGS = new Set([
  'a', 'abbr', 'address', 'b', 'blockquote', 'button', 'cite', 'code', 'dd', 'dt', 'em', 'figcaption',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'i', 'label', 'legend', 'li', 'mark', 'p', 'pre', 'q', 's',
  'small', 'span', 'strong', 'td', 'th', 'u',
]);

/**
 * Every text component the selection covers, itself included. A section with
 * headings and paragraphs yields all of them, so one font choice reaches the
 * whole block.
 */
function textTargets(component) {
  if (!component) return [];
  const tag = String(component.get('tagName') || '').toLowerCase();
  if (component.get('type') === 'text' || TEXT_TAGS.has(tag)) return [component];
  const found = [];
  component.components?.().forEach((child) => found.push(...textTargets(child)));
  return found;
}

/** The family the element actually renders with, read from the canvas frame. */
function computedFontFamily(component) {
  const element = component?.getEl?.();
  const view = element?.ownerDocument?.defaultView;
  if (!element || !view) return '';
  return view.getComputedStyle(element).fontFamily || '';
}

/** True when a key press belongs to a form field, so native copy stays intact. */
function isTypingTarget(target) {
  if (!target || target.nodeType !== 1) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/** Nearest anchor around a DOM node inside the canvas frame. */
function closestAnchor(node) {
  let element = node?.nodeType === 1 ? node : node?.parentElement || null;
  while (element && element.tagName !== 'A') element = element.parentElement;
  return element && element.tagName === 'A' ? element : null;
}

/**
 * GrapesJS lives outside React's render cycle: this component owns one editor
 * instance, mounts the palette, layers, media and style inspectors around it,
 * and exposes `snapshot()` so the page can save exactly what the canvas shows.
 */
const BuilderCanvas = forwardRef(function BuilderCanvas(
  { project, preview = false, onDirty, onError, extraPanels = [], formSettings, onFormSettings },
  ref
) {
  const hostRef = useRef(null);
  const layersRef = useRef(null);
  const selectorRef = useRef(null);
  const styleRef = useRef(null);
  const editorRef = useRef(null);
  const dirtyRef = useRef(onDirty);
  const errorRef = useRef(onError);
  // Tagging form blocks must not mark a project unsaved the moment it opens.
  const suppressDirtyRef = useRef(false);

  const [editor, setEditor] = useState(null);
  const [device, setDeviceState] = useState('desktop');
  const [tab, setTab] = useState('blocks');
  // Pages live here because the canvas is what compiles each of them.
  const [pages, setPages] = useState(() => pagesFromProject(project));
  const [activePageId, setActivePageId] = useState(
    () => activePageFromProject(project, pagesFromProject(project)).id
  );
  const pagesRef = useRef(pages);
  const activePageRef = useRef(activePageId);
  pagesRef.current = pages;
  activePageRef.current = activePageId;
  const [panelOpen, setPanelOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  // The design/editing block folds away so the style controls get the space.
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  // The clipboard lives in a ref so it survives page switches and re-renders.
  const clipboardRef = useRef(null);
  const [clipboard, setClipboard] = useState(null);
  const [linkEditor, setLinkEditor] = useState(null);
  const [currentTemplate, setCurrentTemplate] = useState(null);
  const [touched, setTouched] = useState(false);
  const [rteState, setRteState] = useState({ enabled: false });

  dirtyRef.current = onDirty;
  errorRef.current = onError;

  const readSelection = () => {
    const component = editorRef.current?.getSelected();
    if (!component) return null;
    const tag = String(component.get('tagName') || '').toLowerCase();
    const isLink = tag === 'a' || component.get('type') === 'link';
    // The page wrapper is not a text block, and walking it would touch every
    // component on the page.
    const texts = component === editorRef.current?.getWrapper() ? [] : textTargets(component);
    const form = component === editorRef.current?.getWrapper() ? null : enclosingForm(component);
    const attributes = component.getAttributes();
    // A button can be pointed at a form, whether it sits inside it or not.
    const buttonLike =
      tag === 'button' ||
      isLink ||
      component.get('type') === 'button' ||
      Boolean(attributes['data-form-submit']);
    return {
      key: component.cid,
      name: selectionName(component),
      isLink,
      href: isLink ? String(attributes.href || '') : '',
      isText: texts.length > 0,
      fontFamily: texts.length ? fontFromStack(computedFontFamily(texts[0])) : null,
      form: form ? { id: formIdOf(form), label: formLabelOf(form) } : null,
      forms: buttonLike ? formsOnCanvas(editorRef.current) : null,
      submitForm: buttonLike ? String(attributes['data-form-submit'] || '') : '',
    };
  };
  const refreshSelection = () => setSelected(readSelection());

  /** Applies a catalogue font to the selected text (or all text inside it). */
  const applyFont = (entry) => {
    const editor = editorRef.current;
    const component = editor?.getSelected();
    if (!editor || !component || !entry) return;
    const stack = fontStack(entry);
    const targets = textTargets(component);
    (targets.length ? targets : [component]).forEach((target) =>
      target.addStyle({ 'font-family': stack })
    );
    refreshSelection();
    setTouched(true);
    dirtyRef.current?.();
  };

  /** Points the selected button at a form, or clears it. */
  const setButtonForm = (formId) => {
    const component = editorRef.current?.getSelected();
    if (!component) return;
    if (formId) component.addAttributes({ 'data-form-submit': formId });
    else component.removeAttributes('data-form-submit');
    refreshSelection();
    setTouched(true);
    dirtyRef.current?.();
  };

  /**
   * Adds the standard block for an action the page does not have yet, then
   * points the selected button at it — so both actions always work.
   */
  const addFormFor = (type) => {
    const editor = editorRef.current;
    const component = editor?.getSelected();
    if (!editor || !component) return;
    const block = BUILDER_BLOCKS.find((entry) => entry.id === (type === 'newsletter' ? 'newsletter' : 'form'));
    if (!block?.content) return;
    editor.addComponents(block.content);
    markCanvasForms(editor);
    const roots = formRootsWithin(editor.getWrapper());
    const added = roots[roots.length - 1];
    if (added) component.addAttributes({ 'data-form-submit': formIdOf(added) });
    editor.select(component);
    refreshSelection();
    setTouched(true);
    dirtyRef.current?.();
  };

  /** The canvas as it stands, ready to be stored on the page that is open. */
  const readPage = () => {
    const editor = editorRef.current;
    if (!editor) return null;
    return inlineStylesToClasses(editor.getHtml(), editor.getCss());
  };

  const showPage = (page) => {
    const editor = editorRef.current;
    if (!editor) return;
    const converted = inlineStylesToClasses(page.html, page.css);
    editor.setStyle(converted.css);
    editor.setComponents(converted.html);
    markCanvasForms(editor);
  };

  const commitPages = (next) => {
    pagesRef.current = next;
    setPages(next);
    setTouched(true);
    dirtyRef.current?.();
  };

  const openPage = (pageId) => {
    if (pageId === activePageRef.current) return;
    const live = readPage();
    const next = pagesRef.current.map((page) =>
      page.id === activePageRef.current && live ? { ...page, ...live } : page
    );
    const target = next.find((page) => page.id === pageId);
    if (!target) return;
    setActivePageId(pageId);
    activePageRef.current = pageId;
    commitPages(next);
    showPage(target);
  };

  const addPage = () => {
    const live = readPage();
    const base = pagesRef.current.map((page) =>
      page.id === activePageRef.current && live ? { ...page, ...live } : page
    );
    const page = createPage(base, `Page ${base.length + 1}`);
    setActivePageId(page.id);
    activePageRef.current = page.id;
    commitPages([...base, page]);
    showPage(page);
  };

  const updatePage = (pageId, patch) => {
    commitPages(pagesRef.current.map((page) => (page.id === pageId ? { ...page, ...patch } : page)));
  };

  const deletePage = (pageId) => {
    if (pagesRef.current.length <= 1) return;
    const remaining = pagesRef.current.filter((page) => page.id !== pageId);
    commitPages(remaining);
    if (pageId === activePageRef.current) {
      setActivePageId(remaining[0].id);
      activePageRef.current = remaining[0].id;
      showPage(remaining[0]);
    }
  };

  /**
   * Opens the link editor for the text being edited. The selection lives in the
   * canvas frame, so its range and anchor are captured now: the input takes
   * focus in the app document while GrapesJS keeps the editing session open.
   */
  const openLinkEditor = () => {
    const editor = editorRef.current;
    const instance = editor?.RichTextEditor?.globalRte;
    if (!editor || !instance?.enabled) return;
    const component = editor.getSelected();
    const selection = instance.doc?.getSelection();
    const range = selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
    setLinkEditor({
      mode: 'rte',
      doc: instance.doc,
      component,
      range,
      anchor: closestAnchor(selection?.anchorNode),
      href: closestAnchor(selection?.anchorNode)?.getAttribute('href') || '',
    });
  };

  const openElementLinkEditor = () => {
    if (!selected?.isLink) return;
    setLinkEditor({ mode: 'element', href: selected.href, component: editorRef.current?.getSelected() });
  };

  /** A copy of the component with its page CSS flattened onto the markup. */
  const clipFrom = (component) => {
    const editor = editorRef.current;
    if (!editor) return null;
    const { html, media } = flattenComponentCss(
      component.toHTML(),
      editor.getCss({ component, onlyMatched: true, avoidProtected: true })
    );
    return { html, media, name: selectionName(component) };
  };

  const copySelection = () => {
    const editor = editorRef.current;
    const component = editor?.getSelected();
    if (!editor || !component || component === editor.getWrapper()) return false;
    const clip = clipFrom(component);
    if (!clip) return false;
    clipboardRef.current = clip;
    setClipboard({ name: clip.name });
    return true;
  };

  /**
   * Inserts a copy after the selection (or at the end of the page when nothing
   * is selected) and selects it, so it can be moved or restyled right away.
   */
  const insertClip = (clip) => {
    const editor = editorRef.current;
    if (!editor || !clip?.html) return false;
    const selectedComponent = editor.getSelected();
    let parent = editor.getWrapper();
    let at;
    if (selectedComponent && selectedComponent !== editor.getWrapper()) {
      parent = selectedComponent.parent() || editor.getWrapper();
      at = selectedComponent.index() + 1;
    } else {
      at = parent.components().length;
    }
    // Responsive rules cannot be inlined, so they follow the copy to the page.
    if (clip.media && !editor.getCss().includes(clip.media)) editor.addStyle(clip.media);
    const added = parent.append(clip.html, { at });
    const pasted = added?.at?.(0);
    if (!pasted) return false;
    editor.select(pasted);
    setTouched(true);
    dirtyRef.current?.();
    return true;
  };

  const pasteClipboard = () => (clipboardRef.current ? insertClip(clipboardRef.current) : false);

  const duplicateSelection = () => {
    const editor = editorRef.current;
    const component = editor?.getSelected();
    if (!editor || !component || component === editor.getWrapper()) return false;
    const clip = clipFrom(component);
    return clip ? insertClip(clip) : false;
  };

  const applyLink = (href) => {
    const editor = editorRef.current;
    const draft = linkEditor;
    if (!editor || !draft) return;

    // "#contact" or "/contact" opens the Contact page when the project has one.
    const destination = pageHrefFor(href, pagesRef.current) || href;

    if (draft.mode === 'element') {
      const component = draft.component;
      if (component) {
        if (destination) {
          component.addAttributes({ href: destination });
        } else {
          // Clearing the destination removes the link itself, not just its href.
          const html = component.getEl()?.innerHTML || '';
          if (html) component.replaceWith(html);
          else component.remove();
        }
        refreshSelection();
        dirtyRef.current?.();
        setTouched(true);
      }
      setLinkEditor(null);
      return;
    }

    const { doc, component, anchor } = draft;
    if (destination && anchor) {
      anchor.setAttribute('href', destination);
    } else if (destination) {
      let range = draft.range;
      if (!range || range.collapsed) {
        const host = component?.getEl();
        if (!host || !doc) {
          setLinkEditor(null);
          return;
        }
        range = doc.createRange();
        range.selectNodeContents(host);
      }
      const fragment = range.extractContents();
      const link = doc.createElement('a');
      link.setAttribute('href', destination);
      link.appendChild(fragment);
      range.insertNode(link);
    } else if (anchor?.parentNode) {
      const parent = anchor.parentNode;
      while (anchor.firstChild) parent.insertBefore(anchor.firstChild, anchor);
      parent.removeChild(anchor);
    }

    // Ending the session merges the DOM edit into the component model, which is
    // what the snapshot and the published HTML are built from.
    component?.trigger('disable');
    setLinkEditor(null);
  };

  useImperativeHandle(
    ref,
    () => ({
      snapshot() {
        const editor = editorRef.current;
        if (!editor) return null;
        const live = inlineStylesToClasses(editor.getHtml(), editor.getCss());
        // Keep the open page's design current, then save every page. The root
        // page is what the public site and the cards show.
        const nextPages = pagesRef.current.map((page) =>
          page.id === activePageRef.current ? { ...page, ...live } : page
        );
        pagesRef.current = nextPages;
        setPages(nextPages);
        return {
          project_json: { ...editor.getProjectData(), builderPages: nextPages, activePageId: activePageRef.current },
          compiled_html: nextPages[0]?.html || '',
          compiled_css: nextPages[0]?.css || '',
        };
      },
      openPanel(id) {
        setTab(id);
        setPanelOpen(true);
      },
      setDevice(id) {
        editorRef.current?.setDevice(id);
        setDeviceState(id);
      },
      undo() {
        editorRef.current?.UndoManager.undo();
      },
      redo() {
        editorRef.current?.UndoManager.redo();
      },
      setZoom(value) {
        editorRef.current?.Canvas.setZoom(value);
      },
      setPreview(on) {
        const editor = editorRef.current;
        if (!editor) return;
        if (on) editor.runCommand('core:preview');
        else editor.stopCommand('core:preview');
      },
      replaceContent({ html, css }) {
        const editor = editorRef.current;
        if (!editor) return;
        const converted = inlineStylesToClasses(html, css);
        editor.setStyle(converted.css);
        editor.setComponents(converted.html);
        markCanvasForms(editor);
        dirtyRef.current?.();
      },
      uploadFiles(files) {
        handleFiles(files);
      },
    }),
    []
  );

  const applyTemplate = (template) => {
    const editor = editorRef.current;
    if (!editor) return;
    const converted = inlineStylesToClasses(template.html, template.css);
    editor.setStyle(converted.css);
    editor.setComponents(converted.html);
    markCanvasForms(editor);
    setCurrentTemplate(template.id);
    setTab('blocks');
    setTouched(true);
    dirtyRef.current?.();
  };

  /**
   * Uploads to the public builder-assets bucket and adds the result to the
   * editor's media library.
   */
  const handleFiles = async (fileList) => {
    const editor = editorRef.current;
    const files = Array.from(fileList || []).filter((file) => String(file.type || '').startsWith('image/'));
    if (!editor || !files.length) return;
    try {
      for (const file of files) {
        const url = await uploadBuilderAsset(file);
        editor.AssetManager.add({ src: url, name: file.name, type: 'image' });
      }
    } catch (error) {
      errorRef.current?.(error);
    }
  };

  useEffect(() => {
    if (!hostRef.current) return undefined;

    const editor = grapesjs.init({
      container: hostRef.current,
      height: '100%',
      width: 'auto',
      fromElement: false,
      storageManager: false,
      // Templates are authored with inline styles. Keep them on the component:
      // converting them to CSS rules would let the following setStyle() call
      // wipe every template style.
      avoidInlineStyle: false,
      panels: { defaults: [] },
      deviceManager: {
        devices: [
          { id: 'desktop', name: 'Desktop', width: '' },
          { id: 'tablet', name: 'Tablet', width: '820px' },
          { id: 'mobile', name: 'Mobile', width: '390px' },
        ],
      },
      // The font catalogue rides along as a canvas stylesheet so a chosen
      // family renders inside the frame, not just in the panel.
      canvas: { frameStyle: CANVAS_FRAME_STYLE, styles: [googleFontsHref()] },
      styleManager: { appendTo: styleRef.current, sectors: STYLE_SECTORS },
      selectorManager: { appendTo: selectorRef.current },
      layerManager: { appendTo: layersRef.current },
      assetManager: {
        upload: true,
        uploadText: 'Upload image',
        uploadFile: (event) => handleFiles(event?.dataTransfer?.files || event?.target?.files),
      },
    });

    editorRef.current = editor;
    setEditor(editor);

    // Formatting controls live in the Design panel (TextToolbar), so the panel
    // needs to know when text editing starts, stops and which marks are active.
    // `rte:custom` fires on every action-state refresh with the full action list.
    const onRteCustom = (payload) => {
      const next = { enabled: Boolean(payload?.enabled) };
      for (const action of payload?.actions || []) next[action.name] = action.currentState === 1;
      setRteState(next);
      // Below 960px the Design panel is an overlay; bring it up so the
      // formatting controls are reachable as soon as text editing starts.
      if (next.enabled && window.innerWidth < 960) setInspectorOpen(true);
    };
    const onRteDisable = () => {
      setRteState({ enabled: false });
      setLinkEditor(null);
    };
    editor.on('rte:custom', onRteCustom);
    editor.on('rte:disable', onRteDisable);

    // Form blocks built from divs only expose their send control once the
    // frame has rendered, so they are tagged again on every frame load.
    const markFormsQuietly = () => {
      suppressDirtyRef.current = true;
      try {
        markCanvasForms(editor);
      } finally {
        suppressDirtyRef.current = false;
      }
    };

    // The catalogue stylesheet has to exist inside the canvas frame, and the
    // frame is rebuilt whenever the device or page changes.
    const ensureCanvasFonts = () => {
      ensureFontStylesheet(editor.Canvas.getDocument());
      markFormsQuietly();
    };
    editor.on('canvas:frame:load:body', ensureCanvasFonts);
    ensureCanvasFonts();

    // GrapesJS stops text editing on any mousedown it sees in the parent
    // document (ComponentTextView.toggleEvents binds `document` -> onDisable),
    // so a press on the panel's formatting controls would end editing before
    // the action runs. Keep the event away from that listener and stop the
    // press from moving focus out of the frame.
    const keepRteSelection = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('.gjs-rte-toolbar, .builder-rte-bar')) {
        event.preventDefault();
        event.stopPropagation();
      } else if (target?.closest('.builder-link-editor')) {
        // The destination input has to take focus, so the press keeps its
        // default — only the "stop editing" listener is kept away.
        event.stopPropagation();
      }
    };
    document.addEventListener('mousedown', keepRteSelection, true);

    editor.BlockManager.clear();
    // GrapesJS 0.23 takes (id, props): passing the object alone creates one
    // empty block instead of the palette.
    BUILDER_BLOCKS.forEach(({ id, ...block }) => editor.BlockManager.add(id, block));

    // Every page is stored compiled, so the page that was open last is the
    // source of truth for the canvas. Older projects report one page built from
    // `compiled_html`, which lands here unchanged.
    const initialPage = activePageFromProject(project, pagesFromProject(project));
    if (initialPage?.html) {
      const converted = inlineStylesToClasses(initialPage.html, initialPage.css);
      editor.setStyle(converted.css);
      editor.setComponents(converted.html);
    } else if (hasCanvasContent(project.project_json)) {
      editor.loadProjectData(project.project_json);
    } else if (!project?.project_json?.blank) {
      // A project started from a blank page keeps its empty canvas.
      const converted = inlineStylesToClasses(STARTER_HTML, STARTER_CSS);
      editor.setStyle(converted.css);
      editor.setComponents(converted.html);
    }
    markFormsQuietly();

    let ready = false;
    const markDirty = () => {
      if (ready && !suppressDirtyRef.current) {
        dirtyRef.current?.();
        setTouched(true);
      }
    };
    const updateSelection = () => setSelected(readSelection());

    editor.on('update', markDirty);
    editor.on('component:selected', updateSelection);
    editor.on('component:deselected', updateSelection);
    // Undo can restore a different font, so the panel re-reads the selection.
    editor.on('undo', updateSelection);
    editor.on('redo', updateSelection);

    // Copy/paste belongs to the editor chrome: GrapesJS's own clipboard only
    // lives inside one page, and its shortcuts never reach the canvas frame
    // where the selection is. Both frames report to the same handler instead.
    editor.Keymaps.remove('core:copy');
    editor.Keymaps.remove('core:paste');

    const onShortcut = (event) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key !== 'c' && key !== 'v' && key !== 'd') return;
      if (isTypingTarget(event.target) || editor.getEditing()) return;
      const handled = key === 'c' ? copySelection() : key === 'v' ? pasteClipboard() : duplicateSelection();
      if (handled) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    // A form on the canvas is design surface: submitting it must never navigate
    // the frame. Published pages handle submissions through the site bridge.
    const blockSubmit = (event) => event.preventDefault();
    const frameDocs = new Set();
    const bindFrameKeys = () => {
      const doc = editor.Canvas.getDocument();
      if (!doc || frameDocs.has(doc)) return;
      doc.addEventListener('keydown', onShortcut, true);
      doc.addEventListener('submit', blockSubmit, true);
      frameDocs.add(doc);
    };
    editor.on('canvas:frame:load', bindFrameKeys);
    bindFrameKeys();
    window.addEventListener('keydown', onShortcut, true);

    // The initial load also emits `update`; ignore it so a freshly opened
    // project does not show as unsaved.
    const timer = setTimeout(() => {
      ready = true;
      updateSelection();
    }, 60);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', keepRteSelection, true);
      window.removeEventListener('keydown', onShortcut, true);
      frameDocs.forEach((doc) => {
        doc.removeEventListener('keydown', onShortcut, true);
        doc.removeEventListener('submit', blockSubmit, true);
      });
      editor.off('canvas:frame:load', bindFrameKeys);
      editor.off('canvas:frame:load:body', ensureCanvasFonts);
      editor.off('rte:custom', onRteCustom);
      editor.off('rte:disable', onRteDisable);
      editor.off('update', markDirty);
      editor.off('component:selected', updateSelection);
      editor.off('component:deselected', updateSelection);
      editor.off('undo', updateSelection);
      editor.off('redo', updateSelection);
      editor.destroy();
      editorRef.current = null;
    };
    // One editor per project; the project id is the only thing that should
    // rebuild the canvas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id]);

  const allPanels = [...TABS, ...extraPanels];
  const activeTab = allPanels.find((item) => item.id === tab) || allPanels[0];
  const ActiveIcon = activeTab.icon;

  return (
    <div className="relative flex min-h-0 flex-1">
      {/* Icon rail */}
      <nav
        aria-label="Builder panels"
        className={cn(
          'z-30 flex w-[54px] shrink-0 flex-col items-center gap-1 border-r border-line bg-surface/80 py-2 backdrop-blur-xl',
          preview && 'hidden'
        )}
      >
        {allPanels.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setPanelOpen(true);
            }}
            title={label}
            aria-label={label}
            aria-pressed={tab === id}
            className={cn(
              'group relative grid h-10 w-10 place-items-center rounded-xl transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95',
              tab === id
                ? 'bg-primary/12 text-primary'
                : 'text-ink-3 hover:bg-muted hover:text-ink'
            )}
          >
            <Icon className="h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110" strokeWidth={1.8} />
            {tab === id ? (
              <span className="builder-reveal absolute -left-[7px] h-5 w-[3px] rounded-full bg-primary" />
            ) : null}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setInspectorOpen(true)}
          title="Design settings"
          aria-label="Design settings"
          className="mt-auto grid h-10 w-10 place-items-center rounded-xl text-ink-3 transition hover:bg-muted hover:text-ink min-[960px]:hidden"
        >
          <SlidersHorizontal className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </button>
      </nav>

      {(panelOpen || inspectorOpen) && !preview ? (
        <button
          type="button"
          aria-label="Close panels"
          onClick={() => {
            setPanelOpen(false);
            setInspectorOpen(false);
          }}
          className="builder-scrim absolute inset-0 z-10 bg-black/25 min-[960px]:hidden"
        />
      ) : null}

      {/* Left panel */}
      <aside
        className={cn(
          'absolute inset-y-0 left-[54px] z-20 flex flex-col border-r border-line bg-surface transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          activeTab.wide ? 'w-[320px]' : 'w-[258px]',
          'min-[960px]:static min-[960px]:z-auto min-[960px]:translate-x-0',
          panelOpen ? 'translate-x-0 shadow-[24px_0_60px_-30px_rgba(20,15,50,0.35)]' : '-translate-x-[112%]',
          preview && 'min-[960px]:hidden'
        )}
        aria-label={`${activeTab.label} panel`}
      >
        <div className="flex shrink-0 items-center justify-between gap-2 px-3 pb-2 pt-3">
          <div className="flex items-center gap-1.5">
            <ActiveIcon className="h-3.5 w-3.5 text-primary" />
            <h2 className="text-[12px] font-semibold text-ink">{activeTab.label}</h2>
          </div>
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            aria-label="Close panel"
            className="grid h-6 w-6 place-items-center rounded-lg text-ink-3 transition hover:bg-muted hover:text-ink min-[960px]:hidden"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className={cn('builder-panel flex min-h-0 flex-1 flex-col', tab !== 'blocks' && 'hidden')}>
          <BlockPalette
            editor={editor}
            onAdded={() => {
              setTouched(true);
              dirtyRef.current?.();
            }}
            onRequestMedia={() => setTab('media')}
          />
        </div>

        <div className={cn('builder-panel flex min-h-0 flex-1 flex-col', tab !== 'icons' && 'hidden')}>
          <IconsPanel
            editor={editor}
            onAdded={() => {
              setTouched(true);
              dirtyRef.current?.();
            }}
          />
        </div>

        <div className={cn('builder-panel flex min-h-0 flex-1 flex-col', tab !== 'layers' && 'hidden')}>
          <div className="shrink-0 px-3 pb-2">
            <p className="text-[10.5px] leading-relaxed text-ink-3">The structure of your page. Click a layer to select it.</p>
          </div>
          <div ref={layersRef} className="builder-layers slim-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-4" />
        </div>

        <div className={cn('builder-panel flex min-h-0 flex-1 flex-col', tab !== 'media' && 'hidden')}>
          <MediaPanel editor={editor} onError={(error) => errorRef.current?.(error)} />
        </div>

        <div className={cn('builder-panel flex min-h-0 flex-1 flex-col', tab !== 'templates' && 'hidden')}>
          <TemplateGallery templates={BUILDER_TEMPLATES} currentId={currentTemplate} onApply={applyTemplate} />
        </div>

        <div className={cn('builder-panel flex min-h-0 flex-1 flex-col', tab !== 'pages' && 'hidden')}>
          <BuilderPagesPanel
            pages={pages}
            activePageId={activePageId}
            slug={project.slug}
            onOpen={openPage}
            onAdd={addPage}
            onUpdate={updatePage}
            onDelete={deletePage}
          />
        </div>

        {extraPanels.map((panel) => (
          <div
            key={panel.id}
            className={cn(
              'builder-panel slim-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-1',
              tab !== panel.id && 'hidden'
            )}
          >
            {panel.content}
          </div>
        ))}
      </aside>

      {/* Canvas */}
      <div className="relative min-w-0 flex-1 bg-[#eef0f6] dark:bg-[#0d0c16]">
        <div className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(rgba(60,50,120,0.10)_1px,transparent_1px)] [background-size:22px_22px] dark:[background-image:radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)]" />
        <div
          className="builder-canvas absolute inset-2.5 sm:inset-4"
          data-device={device}
        >
          <div ref={hostRef} className="h-full w-full" />
        </div>

        {!preview && !touched ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4">
            <div className="fade-up flex items-center gap-2 rounded-full border border-line bg-surface/90 px-3.5 py-2 text-[11px] font-medium text-ink-2 shadow-[0_16px_36px_-24px_rgba(30,20,80,0.55)] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Drag a block from the left — click any element to edit it
            </div>
          </div>
        ) : null}

        {!preview ? (
          <button
            type="button"
            onClick={() => setInspectorOpen(true)}
            className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/90 px-3 py-1.5 text-[11px] font-semibold text-ink shadow-[0_14px_30px_-22px_rgba(30,20,80,0.6)] backdrop-blur-md transition-transform duration-200 active:scale-95 min-[960px]:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-primary" /> Design
          </button>
        ) : null}
      </div>

      {/* Right inspector */}
      <aside
        className={cn(
          'absolute inset-y-0 right-0 z-20 flex w-[286px] flex-col border-l border-line bg-surface transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'min-[960px]:static min-[960px]:z-auto min-[960px]:translate-x-0',
          inspectorOpen ? 'translate-x-0 shadow-[-24px_0_60px_-30px_rgba(20,15,50,0.35)]' : 'translate-x-full',
          preview && 'min-[960px]:hidden'
        )}
        aria-label="Design settings"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 px-3 pb-2 pt-3">
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
            <h2 className="text-[12px] font-semibold text-ink">Design</h2>
          </div>
          <div className="flex items-center gap-1">
            {selected ? (
              <button
                type="button"
                onClick={() => {
                  const editor = editorRef.current;
                  const component = editor?.getSelected();
                  const parent = component?.parent();
                  if (parent && parent.get('type') !== 'wrapper') editor.select(parent);
                }}
                title="Select parent"
                aria-label="Select parent element"
                className="inline-flex items-center gap-1 rounded-lg border border-line px-1.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.06em] text-ink-3 transition hover:text-ink"
              >
                <ArrowUp className="h-3 w-3" /> Parent
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setInspectorOpen(false)}
              aria-label="Close design settings"
              className="grid h-6 w-6 place-items-center rounded-lg text-ink-3 transition hover:bg-muted hover:text-ink min-[960px]:hidden"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mx-2 mt-1 shrink-0">
          <button
            type="button"
            onClick={() => setDetailsOpen((open) => !open)}
            aria-expanded={detailsOpen}
            className="flex w-full items-center gap-1.5 rounded-lg border border-line bg-glass-2 px-2 py-1.5 text-left transition hover:bg-muted"
          >
            <ChevronDown
              className={cn('h-3 w-3 shrink-0 text-ink-3 transition', !detailsOpen && '-rotate-90')}
              strokeWidth={2}
            />
            <span className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-ink-2">
              Design &amp; editing
            </span>
            {selected ? (
              <span className="ml-auto min-w-0 truncate text-[10px] font-semibold text-primary">
                &lt;{selected.name}&gt;
              </span>
            ) : null}
          </button>
        </div>

        <div className="slim-scroll flex min-h-0 flex-1 flex-col overflow-y-auto">
          {/* The button action comes first: it is the control people look for when
              they select a button, and the form settings below it are tall. The
              wrapper is keyed on the selection so the controls re-enter instead
              of swapping in place. */}
          <div key={selected?.key || 'empty'} className="builder-reveal flex flex-col">
            {selected?.forms ? (
              <BuilderFormButton
                forms={selected.forms}
                value={selected.submitForm}
                onChange={setButtonForm}
                onAdd={addFormFor}
              />
            ) : null}

            {selected?.form && onFormSettings ? (
              <BuilderFormSettings
                settings={formSettings}
                formId={selected.form.id}
                formName={selected.form.label}
                onChange={onFormSettings}
              />
            ) : null}

            {!selected ? (
              <div className="mx-2 mt-1 rounded-lg bg-muted/60 px-2.5 py-1.5">
                <p className="text-[10px] leading-relaxed text-ink-3">
                  Click any element on the canvas — or a layer — to fine-tune it here. Select a
                  button or link to choose what it sends.
                </p>
              </div>
            ) : null}

            {selected && !selected.forms && !selected.form ? (
              <div className="mx-2 mt-1 rounded-lg bg-muted/60 px-2.5 py-1.5">
                <p className="text-[10px] leading-relaxed text-ink-3">
                  Button action: select a button, link or call-to-action on the canvas to choose
                  what it sends.
                </p>
              </div>
            ) : null}
          </div>

        <div className={cn('builder-panel flex shrink-0 flex-col', !detailsOpen && 'hidden')}>
          <div ref={selectorRef} className="builder-selector shrink-0 px-2" />

          {selected ? (
            <div className="mx-2 mb-1 mt-1 flex items-center gap-1.5 rounded-lg bg-primary/[0.07] px-2 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span className="truncate text-[10.5px] font-semibold text-primary">Editing &lt;{selected.name}&gt;</span>
            </div>
          ) : null}

          <div className="mx-2 mb-1 mt-1 grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={copySelection}
              disabled={!selected}
              title="Copy selection (Ctrl+C)"
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-line py-1.5 text-[10px] font-semibold text-ink-2 transition hover:bg-muted hover:text-ink disabled:pointer-events-none disabled:opacity-40"
            >
              <Copy className="h-3 w-3" /> Copy
            </button>
            <button
              type="button"
              onClick={duplicateSelection}
              disabled={!selected}
              title="Duplicate selection (Ctrl+D)"
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-line py-1.5 text-[10px] font-semibold text-ink-2 transition hover:bg-muted hover:text-ink disabled:pointer-events-none disabled:opacity-40"
            >
              <CopyPlus className="h-3 w-3" /> Duplicate
            </button>
            <button
              type="button"
              onClick={pasteClipboard}
              disabled={!clipboard}
              title={clipboard ? `Paste <${clipboard.name}> (Ctrl+V)` : 'Nothing copied yet'}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-line py-1.5 text-[10px] font-semibold text-ink-2 transition hover:bg-muted hover:text-ink disabled:pointer-events-none disabled:opacity-40"
            >
              <ClipboardPaste className="h-3 w-3" /> Paste
            </button>
          </div>

          {selected?.isLink && !linkEditor ? (
            <div className="mx-2 mb-1 mt-1 flex items-center gap-1.5 rounded-lg border border-line bg-glass-2 px-2 py-1.5">
              <Link2 className="h-3 w-3 shrink-0 text-primary" />
              <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-ink-2">
                {selected.href || 'No destination yet'}
              </span>
              <button
                type="button"
                onClick={openElementLinkEditor}
                className="shrink-0 rounded-md border border-line px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.06em] text-ink-3 transition hover:text-ink"
              >
                Edit link
              </button>
            </div>
          ) : null}
        </div>

        {rteState.enabled ? <TextToolbar editor={editor} state={rteState} onLink={openLinkEditor} /> : null}

        {linkEditor ? (
          <div className="builder-link-editor">
            <LinkEditor
              initialValue={linkEditor.href}
              pages={pages.map((page) => ({ name: page.name, path: page.path ? `/${page.path}` : '/' }))}
              canRemove={linkEditor.mode === 'element' || Boolean(linkEditor.anchor)}
              hint={linkEditor.mode === 'element' ? 'Change where this link goes.' : 'Applies to the selected text.'}
              onApply={applyLink}
              onRemove={() => applyLink('')}
              onClose={() => setLinkEditor(null)}
            />
          </div>
        ) : null}

        {selected?.isText ? (
          <div className="builder-reveal mx-2 mb-1 mt-1 shrink-0 rounded-xl border border-line bg-glass-2 p-1.5">
            <p className="px-1 pb-1 text-[9.5px] font-bold uppercase tracking-[0.09em] text-ink-2">Font family</p>
            <FontPicker value={selected.fontFamily} onSelect={applyFont} />
          </div>
        ) : null}

          <div ref={styleRef} className="builder-inspector shrink-0 px-2 pb-4" />
        </div>

        <div className="shrink-0 border-t border-line px-3 py-2">
          <p className="flex items-center gap-1.5 text-[10px] text-ink-3">
            <ChevronLeft className="h-3 w-3" /> Tip: <kbd className="rounded border border-line px-1 font-mono text-[9px]">Ctrl</kbd> + <kbd className="rounded border border-line px-1 font-mono text-[9px]">C</kbd> / <kbd className="rounded border border-line px-1 font-mono text-[9px]">V</kbd> copy &amp; paste · <kbd className="rounded border border-line px-1 font-mono text-[9px]">Z</kbd> undo
          </p>
        </div>
      </aside>
    </div>
  );
});

export default BuilderCanvas;
