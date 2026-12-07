import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Cloud,
  CloudOff,
  ExternalLink,
  Eye,
  EyeOff,
  Inbox,
  Loader2,
  Maximize2,
  Minus,
  Monitor,
  Plus,
  Redo2,
  Rocket,
  Save,
  Settings2,
  Smartphone,
  Tablet,
  Undo2,
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import BuilderAppSettings from '@/components/builder/BuilderAppSettings';
import BuilderBuildPanel from '@/components/builder/BuilderBuildPanel';
import BuilderResponsesPanel from '@/components/builder/BuilderResponsesPanel';
import { formSettingsFromProject } from '@/lib/builderForms';
import { saveSlug, siteUrlFor } from '@/lib/builderProjects';
import { cn } from '@/lib/utils';

const BuilderCanvas = lazy(() => import('@/components/builder/BuilderCanvas'));

const DEVICES = [
  { id: 'desktop', label: 'Desktop', icon: Monitor },
  { id: 'tablet', label: 'Tablet', icon: Tablet },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
];

function EditorLoading() {
  return (
    <div className="grid h-full flex-1 place-items-center bg-[#eef0f6] dark:bg-[#0d0c16]">
      <div className="flex items-center gap-2 rounded-full border border-line bg-surface/90 px-4 py-2 text-[12px] font-medium text-ink-3 shadow-sm">
        <Loader2 className="h-4 w-4 animate-spin text-primary" /> Loading the canvas…
      </div>
    </div>
  );
}

function StatusChip({ saving, dirty, savedAt, error }) {
  if (saving) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink-3">
        <Loader2 className="h-2.5 w-2.5 animate-spin" /> Saving…
      </span>
    );
  }
  if (error) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-destructive">
        <CloudOff className="h-2.5 w-2.5" /> {error}
      </span>
    );
  }
  if (dirty) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-warning">
        <span className="h-1.5 w-1.5 rounded-full bg-warning" /> Unsaved changes
      </span>
    );
  }
  if (savedAt) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-success">
        <Check className="h-2.5 w-2.5" /> Saved {savedAt}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink-3">
      <Cloud className="h-2.5 w-2.5" /> Draft
    </span>
  );
}

export default function BuilderEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const canvasRef = useRef(null);
  const saveRef = useRef(null);
  const savingRef = useRef(false);

  const [project, setProject] = useState(null);
  const [appName, setAppName] = useState('');
  const [slug, setSlug] = useState('');
  const [appIcon, setAppIcon] = useState('');
  const [favicon, setFavicon] = useState('');
  const [formSettings, setFormSettings] = useState(() => formSettingsFromProject(null));
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [changeTick, setChangeTick] = useState(0);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [savedAt, setSavedAt] = useState('');
  const [saveError, setSaveError] = useState('');
  const [device, setDevice] = useState('desktop');
  const [zoom, setZoom] = useState(100);
  const [preview, setPreview] = useState(false);

  const markDirty = useCallback(() => {
    setDirty(true);
    setChangeTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const record = await base44.entities.BuilderProject.get(id);
        if (!alive) return;
        setProject(record);
        setAppName(record.app_name || '');
        setSlug(record.slug || '');
        setAppIcon(record.project_json?.appIcon || '');
        setFavicon(record.project_json?.favicon || '');
        setFormSettings(formSettingsFromProject(record));
      } catch (error) {
        if (!alive) return;
        if (Number(error?.status) === 404) setNotFound(true);
        else toast({ variant: 'destructive', title: 'Could not open the app', description: error?.message });
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id, toast]);

  const refresh = useCallback(async () => {
    const record = await base44.entities.BuilderProject.get(id).catch(() => null);
    if (record) setProject((previous) => ({ ...previous, ...record }));
  }, [id]);

  const save = useCallback(
    async ({ publish = false, silent = false } = {}) => {
      if (!project || savingRef.current) return null;
      const snapshot = canvasRef.current?.snapshot();
      if (!snapshot) {
        if (!silent) throw new Error('The canvas is still loading. Try again in a moment.');
        return null;
      }
      if (!snapshot.compiled_html.trim()) {
        if (!silent) throw new Error('Add a block to the canvas before saving.');
        return null;
      }

      savingRef.current = true;
      setSaving(true);
      setSaveError('');
      try {
        const cleanSlug = await saveSlug(project.id, slug || appName);
        const patch = {
          ...snapshot,
          // Brand images and form settings live beside the editor state so they
          // survive canvas saves.
          project_json: { ...snapshot.project_json, appIcon, favicon, formSettings },
          app_name: appName.trim() || 'Untitled app',
          slug: cleanSlug,
        };
        // A renamed address must keep the live link pointing at the page.
        if (project.published_url && cleanSlug !== project.slug) {
          patch.published_url = siteUrlFor(cleanSlug);
        }
        if (publish) patch.published_url = siteUrlFor(cleanSlug);

        let updated;
        try {
          updated = await base44.entities.BuilderProject.update(project.id, patch);
        } catch (error) {
          if (String(error?.code || '') === '23505') {
            throw new Error('That address is already used by another app. Pick a different one.');
          }
          throw error;
        }
        setProject(updated);
        setAppName(updated.app_name);
        setSlug(updated.slug);
        setDirty(false);
        setSaveError('');
        setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        return updated;
      } catch (error) {
        if (silent) {
          setSaveError('Could not autosave');
          return null;
        }
        throw error;
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },
    [appIcon, appName, favicon, formSettings, project, slug]
  );

  saveRef.current = save;

  // Autosave after a quiet moment, so a long design session never loses work.
  useEffect(() => {
    if (!dirty || !project) return undefined;
    const timer = setTimeout(() => {
      saveRef.current?.({ silent: true });
    }, 1800);
    return () => clearTimeout(timer);
  }, [dirty, changeTick, project]);

  // Keyboard shortcuts that work while focus is in the editor chrome.
  useEffect(() => {
    const onKey = (event) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      const key = event.key.toLowerCase();
      if (key === 's') {
        event.preventDefault();
        saveRef.current?.().catch((error) => {
          toast({ variant: 'destructive', title: 'Could not save', description: error?.message });
        });
      } else if (key === 'z') {
        event.preventDefault();
        if (event.shiftKey) canvasRef.current?.redo();
        else canvasRef.current?.undo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toast]);

  const handleSave = async () => {
    try {
      await save();
      toast({ title: 'Draft saved', description: 'Your layout and rendered HTML are stored.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Could not save', description: error?.message });
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const updated = await save({ publish: true });
      if (updated) toast({ title: 'Site published', description: updated.published_url });
      setPreview(false);
      canvasRef.current?.setPreview(false);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Could not publish', description: error?.message });
    } finally {
      setPublishing(false);
    }
  };

  const changeDevice = (next) => {
    setDevice(next);
    canvasRef.current?.setDevice(next);
  };

  const changeZoom = (next) => {
    const value = Math.min(125, Math.max(50, next));
    setZoom(value);
    canvasRef.current?.setZoom(value);
  };

  const togglePreview = () => {
    const next = !preview;
    setPreview(next);
    canvasRef.current?.setPreview(next);
  };

  if (loading) {
    return (
      <div className="grid h-[100dvh] place-items-center bg-[#f4f4f9] dark:bg-[#0b0a12]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="grid h-[100dvh] place-items-center bg-[#f4f4f9] px-6 dark:bg-[#0b0a12]">
        <div className="max-w-md rounded-[24px] border border-dashed border-line bg-surface px-6 py-14 text-center">
          <h1 className="text-[18px] font-semibold text-ink">This app could not be found</h1>
          <p className="mt-1 text-[12.5px] text-ink-3">It may have been deleted, or it belongs to another account.</p>
          <button
            type="button"
            onClick={() => navigate('/builder')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[12px] font-bold text-primary-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to the builder
          </button>
        </div>
      </div>
    );
  }

  // App settings and builds sit in the canvas's left rail beside the design panels.
  const editorPanels = [
    {
      id: 'settings',
      label: 'App settings',
      icon: Settings2,
      wide: true,
      content: (
        <BuilderAppSettings
          appName={appName}
          slug={slug}
          onAppName={(value) => {
            setAppName(value);
            markDirty();
          }}
          onSlug={(value) => {
            setSlug(value);
            markDirty();
          }}
          appIcon={appIcon}
          favicon={favicon}
          onAppIcon={(value) => {
            setAppIcon(value);
            markDirty();
          }}
          onFavicon={(value) => {
            setFavicon(value);
            markDirty();
          }}
          publishedUrl={project.published_url}
          formSettings={formSettings}
          onFormSettings={(next) => {
            setFormSettings(next);
            markDirty();
          }}
        />
      ),
    },
    {
      id: 'responses',
      label: 'Responses',
      icon: Inbox,
      wide: true,
      content: <BuilderResponsesPanel project={project} />,
    },
    {
      id: 'build',
      label: 'Build',
      icon: Rocket,
      wide: true,
      content: (
        <BuilderBuildPanel project={project} onChange={refresh} onPublish={handlePublish} publishing={publishing} />
      ),
    },
  ];

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#f4f4f9] dark:bg-[#0b0a12]">
      <header className="relative z-40 flex h-[58px] shrink-0 items-center gap-2 border-b border-line bg-surface/85 px-2.5 backdrop-blur-xl sm:px-4">
        <Link
          to="/builder"
          title="Back to your apps"
          aria-label="Back to your apps"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink-2 transition hover:bg-muted hover:text-ink"
        >
          <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </Link>
        <span className="hidden h-6 w-px bg-line sm:block" />

        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-[11px] bg-[linear-gradient(140deg,#6f8bff,#5a49dd)] text-white shadow-[0_8px_18px_-10px_rgba(90,73,221,0.9)]">
            {appIcon ? (
              <img src={appIcon} alt="" className="h-full w-full object-cover" />
            ) : (
              <Maximize2 className="h-4 w-4" strokeWidth={2} />
            )}
          </span>
          <div className="min-w-0">
            <input
              value={appName}
              onChange={(event) => {
                setAppName(event.target.value);
                markDirty();
              }}
              aria-label="App name"
              placeholder="Untitled app"
              className="w-[110px] truncate rounded-md bg-transparent px-1 py-0.5 text-[13px] font-semibold text-ink outline-none transition hover:bg-muted/60 focus:bg-glass-2 focus:ring-1 focus:ring-primary/40 sm:w-[180px]"
            />
            <div className="flex items-center gap-1 px-1">
              <StatusChip saving={saving} dirty={dirty} savedAt={savedAt} error={saveError} />
              <span className="text-[10px] text-ink-3/70">·</span>
              <span className="hidden truncate font-mono text-[9.5px] text-ink-3 sm:inline">/site/{slug || '…'}</span>
            </div>
          </div>
        </div>

        <div className="mx-auto hidden items-center gap-1 rounded-full border border-line bg-glass p-1 shadow-[0_10px_26px_-24px_rgba(30,20,80,0.5)] min-[760px]:flex">
          {DEVICES.map(({ id: deviceId, label, icon: Icon }) => (
            <button
              key={deviceId}
              type="button"
              onClick={() => changeDevice(deviceId)}
              title={`${label} preview`}
              aria-label={`${label} preview`}
              aria-pressed={device === deviceId}
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition',
                device === deviceId ? 'bg-primary/12 text-primary' : 'text-ink-3 hover:text-ink'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden min-[880px]:inline">{label}</span>
            </button>
          ))}
          <span className="mx-1 h-4 w-px bg-line" />
          <button
            type="button"
            onClick={() => changeZoom(zoom - 10)}
            aria-label="Zoom out"
            className="grid h-6 w-6 place-items-center rounded-full text-ink-3 transition hover:bg-muted hover:text-ink"
          >
            <Minus className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => changeZoom(100)}
            title="Reset zoom"
            className="min-w-[34px] rounded-full px-1 text-[10.5px] font-bold text-ink-2"
          >
            {zoom}%
          </button>
          <button
            type="button"
            onClick={() => changeZoom(zoom + 10)}
            aria-label="Zoom in"
            className="grid h-6 w-6 place-items-center rounded-full text-ink-3 transition hover:bg-muted hover:text-ink"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <div className="hidden items-center gap-0.5 rounded-xl border border-line bg-glass p-0.5 sm:flex">
            <button
              type="button"
              onClick={() => canvasRef.current?.undo()}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="grid h-7 w-7 place-items-center rounded-lg text-ink-3 transition hover:bg-muted hover:text-ink"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => canvasRef.current?.redo()}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="grid h-7 w-7 place-items-center rounded-lg text-ink-3 transition hover:bg-muted hover:text-ink"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={togglePreview}
            title={preview ? 'Exit preview' : 'Preview without editing'}
            aria-label={preview ? 'Exit preview' : 'Preview without editing'}
            aria-pressed={preview}
            className={cn(
              'grid h-9 w-9 place-items-center rounded-xl transition',
              preview ? 'bg-primary/12 text-primary' : 'text-ink-3 hover:bg-muted hover:text-ink'
            )}
          >
            {preview ? <EyeOff className="h-[17px] w-[17px]" /> : <Eye className="h-[17px] w-[17px]" />}
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="hidden h-9 items-center gap-1.5 rounded-xl border border-line bg-glass px-3 text-[11.5px] font-bold text-ink transition hover:bg-muted disabled:opacity-60 min-[600px]:inline-flex"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save
          </button>

          {project.published_url ? (
            <a
              href={project.published_url}
              target="_blank"
              rel="noreferrer"
              title="Open the published site"
              aria-label="View published site"
              className="hidden h-9 items-center gap-1.5 rounded-xl border border-line bg-glass px-3 text-[11.5px] font-bold text-ink transition hover:bg-muted min-[640px]:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View site
            </a>
          ) : null}

          <button
            type="button"
            onClick={handlePublish}
            disabled={publishing || saving}
            aria-label={project.published_url ? 'Republish site' : 'Publish site'}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-[11.5px] font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60 sm:px-3.5"
          >
            {publishing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Rocket className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{project.published_url ? 'Republish' : 'Publish'}</span>
          </button>
        </div>
      </header>

      {preview ? (
        <div className="flex shrink-0 items-center justify-center gap-2 border-b border-primary/20 bg-primary/[0.06] px-4 py-1.5 text-[10.5px] font-semibold text-primary">
          <Eye className="h-3 w-3" /> Preview mode — editing is paused.
          <button type="button" onClick={togglePreview} className="underline underline-offset-2">
            Back to editing
          </button>
        </div>
      ) : null}

      <Suspense fallback={<EditorLoading />}>
        <BuilderCanvas
          key={project.id}
          ref={canvasRef}
          project={project}
          preview={preview}
          extraPanels={editorPanels}
          formSettings={formSettings}
          onFormSettings={(next) => {
            setFormSettings(next);
            markDirty();
          }}
          onDirty={markDirty}
          onError={(error) =>
            toast({ variant: 'destructive', title: 'Upload failed', description: error?.message || 'Try another image.' })
          }
        />
      </Suspense>

    </div>
  );
}
