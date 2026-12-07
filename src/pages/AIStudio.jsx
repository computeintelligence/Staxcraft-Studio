import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Code2,
  Loader2,
  Monitor,
  MousePointerClick,
  RefreshCw,
  Smartphone,
  Sparkles,
  Tablet,
  Terminal,
  X,
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import AiStatusNotice from '@/components/ai/AiStatusNotice';
import ChatPanel from '@/components/ai/ChatPanel';
import CodeViewer from '@/components/ai/CodeViewer';
import ExportMenu from '@/components/ai/ExportMenu';
import PreviewFrame from '@/components/ai/PreviewFrame';
import StackBadge from '@/components/ai/StackBadge';
import StudioErrorBoundary from '@/components/ai/StudioErrorBoundary';
import { checkAiStatus, runAgent } from '@/lib/aiBuilder';
import { DEFAULT_AI_MODEL } from '@/lib/aiModels';
import { projectReadiness } from '@/lib/aiPlan';
import { describeErrors } from '@/lib/aiSyntax';
import { cn } from '@/lib/utils';

const ERROR_ORIGIN_LABEL = {
  client: 'Runtime',
  promise: 'Unhandled promise',
  console: 'Console',
  network: 'Network / API',
  backend: 'Database',
  resource: 'Missing asset',
};

const MODEL_KEY = 'ai-studio:model';

const DEVICES = [
  { id: 'desktop', label: 'Desktop', icon: Monitor },
  { id: 'tablet', label: 'Tablet', icon: Tablet },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
];

function shortModel(model) {
  return String(model || '').replace('@cf/', '').replace(/^([^/]+)\//, '$1 · ');
}

function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `v-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function timeLabel(value) {
  try {
    return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'an earlier point';
  }
}

/** The instruction prepended when the user targeted one element in the preview. */
function describeTarget(target) {
  return [
    'The user selected one element in the live preview. Change only that element and the logic it needs — leave the rest of the app untouched.',
    `Selector: ${target.selector}`,
    `Tag: ${target.tag}`,
    target.text ? `Visible text: "${target.text}"` : '',
    'Current markup:',
    target.outerHTML,
  ]
    .filter(Boolean)
    .join('\n');
}

export default function AIStudio() {
  const { id } = useParams();
  const { toast } = useToast();

  const [project, setProject] = useState(null);
  const [files, setFiles] = useState({});
  const [messages, setMessages] = useState([]);
  const [activity, setActivity] = useState([]);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [tab, setTab] = useState('preview');
  const [device, setDevice] = useState('desktop');
  const [inspect, setInspect] = useState(false);
  const [selection, setSelection] = useState(null);
  const [blocked, setBlocked] = useState([]);
  const [reloadToken, setReloadToken] = useState(0);
  const [consoleEntries, setConsoleEntries] = useState([]);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [model, setModel] = useState('');
  // Set when the account answers on a different model than the one picked.
  const [fallback, setFallback] = useState(null);
  const [plan, setPlan] = useState(null);
  const [readiness, setReadiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [failure, setFailure] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [checkingAi, setCheckingAi] = useState(false);
  const [modelChoice, setModelChoice] = useState(() => {
    try {
      return localStorage.getItem(MODEL_KEY) || DEFAULT_AI_MODEL;
    } catch {
      return DEFAULT_AI_MODEL;
    }
  });
  const modelChoiceRef = useRef(modelChoice);

  // The chosen model is a studio preference, so it survives a reload and
  // applies to every project this browser builds.
  const chooseModel = useCallback((next) => {
    modelChoiceRef.current = next;
    setModelChoice(next);
    try {
      localStorage.setItem(MODEL_KEY, next);
    } catch {
      /* storage can be blocked; the in-memory choice still applies */
    }
  }, []);

  const filesRef = useRef({});
  const messagesRef = useRef([]);
  const versionsRef = useRef([]);
  const projectRef = useRef(null);
  const modelRef = useRef('');
  const planRef = useRef(null);
  const runningRef = useRef(false);
  const startedRef = useRef(false);
  const selectionRef = useRef(null);
  const healRef = useRef({ armed: false, attempts: 0, seen: new Set(), timer: null });

  // Every build runs on the account's Cloudflare Workers AI allocation, so the
  // studio asks the function whether it answers right now and can re-check
  // after Cloudflare's daily reset instead of waiting for a build to fail.
  const recheckAi = useCallback(async () => {
    setCheckingAi(true);
    const next = await checkAiStatus();
    setAiStatus(next);
    if (next.available) setErrorCode('');
    setCheckingAi(false);
    return next;
  }, []);

  useEffect(() => {
    recheckAi();
  }, [recheckAi]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    base44.entities.AIProject.get(id)
      .then((record) => {
        if (cancelled) return;
        const nextFiles = record.files && typeof record.files === 'object' ? record.files : {};
        const nextMessages = Array.isArray(record.messages) ? record.messages : [];
        const nextVersions = Array.isArray(record.versions) ? record.versions : [];
        const nextPlan = record.plan && typeof record.plan === 'object' && record.plan.text ? record.plan : null;
        filesRef.current = nextFiles;
        messagesRef.current = nextMessages;
        versionsRef.current = nextVersions;
        projectRef.current = record;
        modelRef.current = record.model || '';
        planRef.current = nextPlan;
        setProject(record);
        setFiles(nextFiles);
        setMessages(nextMessages);
        setModel(record.model || '');
        setPlan(nextPlan);
        setReadiness(Object.keys(nextFiles).length ? projectReadiness(nextFiles, nextPlan) : null);
        // A project reopened after a step died keeps its actionable next move
        // instead of a dead-end notice the user cannot act on.
        const lastAssistant = [...nextMessages].reverse().find((message) => message.role === 'assistant');
        if (lastAssistant && /^I couldn't finish that:/i.test(String(lastAssistant.content || ''))) {
          const raw = String(lastAssistant.content).replace(/^I couldn't finish that:\s*/i, '');
          setError(
            /Send a request before asking the model to continue/i.test(raw)
              ? 'The last build step ended before it finished. Resume the build to carry on from the files that are saved.'
              : raw
          );
          setFailure({ retryMessages: null });
        }
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err?.message || 'This app could not be loaded.');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const persist = useCallback(async ({
    files: nextFiles = null,
    messages: nextMessages = null,
    model: nextModel = null,
    versions: nextVersions = null,
    name = '',
    plan: nextPlan = null,
    stack = '',
    readiness: nextReadiness = null,
  }) => {
    const current = projectRef.current;
    if (!current) return;
    // Only the fields this call carries are written, so a per-file save never
    // overwrites the transcript or the versions with a stale value.
    const payload = {};
    if (nextFiles) payload.files = nextFiles;
    if (nextMessages) payload.messages = nextMessages;
    if (nextModel || modelRef.current) payload.model = nextModel || modelRef.current;
    if (nextVersions) payload.versions = nextVersions;
    if (nextPlan) payload.plan = nextPlan;
    if (stack) payload.stack = stack;
    if (nextReadiness) payload.readiness = nextReadiness;
    if (name) payload.name = name;
    if (!Object.keys(payload).length) return;
    try {
      const updated = await base44.entities.AIProject.update(current.id, payload);
      projectRef.current = updated;
      setProject(updated);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Could not save the app', description: err.message });
    }
  }, [toast]);

  // Progress is written as it happens: the plan the moment it arrives and each
  // file the moment it is written, so a later timeout never loses the build.
  // Saves are serialized so an older write can never land after a newer one.
  const saveQueue = useRef(Promise.resolve());
  const saveTimer = useRef(null);
  const queuePersist = useCallback((patch) => {
    saveQueue.current = saveQueue.current.then(() => persist(patch)).catch(() => {});
    return saveQueue.current;
  }, [persist]);
  const scheduleSave = useCallback(() => {
    if (saveTimer.current) return;
    saveTimer.current = setTimeout(() => {
      saveTimer.current = null;
      queuePersist({ files: filesRef.current, plan: planRef.current || undefined });
    }, 350);
  }, [queuePersist]);

  const startBuild = useCallback(async (rawText, options = {}) => {
    if (runningRef.current || !projectRef.current) return;
    const request = String(rawText || '').trim();
    if (!request) return;
    const { silent = false, label = '', target = null, retryMessages = null } = options;

    runningRef.current = true;
    setRunning(true);
    setError('');
    setErrorCode('');
    setFailure(null);
    setActivity([]);
    setBlocked([]);
    setFallback(null);
    setTab('preview');

    const isFirstBuild = Object.keys(filesRef.current).length === 0;
    if (!silent) healRef.current = { armed: false, attempts: 0, seen: new Set(), timer: null };

    const agentPrompt = target ? `${describeTarget(target)}\n\n${request}` : request;
    const visible = silent
      ? { role: 'user', content: agentPrompt, display: label || 'Fixing a preview error…', silent: true }
      : { role: 'user', content: agentPrompt };
    // A retry replays the exact transcript the failed step was sent with; a new
    // request appends to the visible conversation.
    const conversation = retryMessages || [...messagesRef.current, visible];
    const shown = conversation.filter(
      (message) => message.role === 'user' || (message.role === 'assistant' && String(message.content || '').trim())
    );
    messagesRef.current = shown;
    setMessages(shown);
    setSelection(null);
    selectionRef.current = null;

    try {
      const result = await runAgent({
        messages: conversation,
        files: filesRef.current,
        plan: planRef.current,
        model: modelChoiceRef.current,
        onEvent: (event) => {
          if (event.type === 'files') {
            filesRef.current = event.files;
            setFiles(event.files);
            scheduleSave();
          } else if (event.type === 'status') {
            setActivity((current) => [...current.slice(-59), { kind: 'status', label: event.label }]);
          } else if (event.type === 'file') {
            filesRef.current = { ...filesRef.current, [event.path]: event.content };
            setFiles(filesRef.current);
            setActivity((current) => [...current.slice(-59), { kind: 'file', path: event.path }]);
            scheduleSave();
          } else if (event.type === 'delete') {
            const next = { ...filesRef.current };
            delete next[event.path];
            filesRef.current = next;
            setFiles(next);
            setActivity((current) => [...current.slice(-59), { kind: 'delete', path: event.path }]);
            scheduleSave();
          } else if (event.type === 'text') {
            setActivity((current) => [...current.slice(-59), { kind: 'text', text: event.text.slice(0, 400) }]);
          } else if (event.type === 'model') {
            modelRef.current = event.model;
            setModel(event.model);
            setAiStatus({ available: true, reason: 'ok' });
          } else if (event.type === 'fallback') {
            setFallback({ requested: event.requested, model: event.model });
          } else if (event.type === 'plan') {
            planRef.current = event.plan;
            setPlan(event.plan);
            scheduleSave();
          }
        },
      });

      filesRef.current = result.files;
      setFiles(result.files);
      if (result.plan) {
        planRef.current = result.plan;
        setPlan(result.plan);
      }
      setReadiness(result.readiness || projectReadiness(result.files, planRef.current));
      setBlocked(result.valid ? [] : result.errors || []);
      if (result.failed) {
        setError(result.error || result.summary);
        setErrorCode(result.errorCode || '');
        if (result.errorCode === 'quota') setAiStatus({ available: false, reason: 'quota' });
        setFailure({ retryMessages: result.retryMessages || null });
      } else if (!result.valid) {
        setError('The generated code has a syntax error, so the preview is paused. Ask for a fix or use “Fix with AI”.');
        setErrorCode('');
      } else {
        setErrorCode('');
      }

      let nextVersions = versionsRef.current;
      let assistant = { role: 'assistant', content: result.summary };
      if (result.valid && Object.keys(result.files).length) {
        const version = {
          id: newId(),
          at: new Date().toISOString(),
          files: result.files,
          summary: result.summary,
        };
        nextVersions = [...versionsRef.current, version].slice(-20);
        versionsRef.current = nextVersions;
        assistant = { ...assistant, versionId: version.id, at: version.at };
      }

      const finalMessages = [...shown, assistant];
      messagesRef.current = finalMessages;
      setMessages(finalMessages);
      setActivity([]);

      const heal = healRef.current;
      if (result.valid) {
        heal.armed = true;
        heal.seen = new Set();
        if (!silent) heal.attempts = 0;
      }

      const fallbackName = !projectRef.current?.name || projectRef.current.name === 'Untitled app' || isFirstBuild
        ? result.name
        : '';
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
        saveTimer.current = null;
      }
      await queuePersist({
        files: result.files,
        messages: finalMessages,
        model: result.model,
        versions: nextVersions,
        name: fallbackName || undefined,
        plan: result.plan || planRef.current || undefined,
        stack: result.stack,
        readiness: result.readiness,
      });
    } catch (err) {
      const stopped = err?.name === 'AbortError';
      const message = stopped ? 'The build was stopped.' : err?.message || 'The build failed.';
      setError(message);
      setErrorCode(err?.code || '');
      if (!stopped) setFailure({ retryMessages: null });
      const finalMessages = [...shown, { role: 'assistant', content: `I couldn't finish that: ${message}` }];
      messagesRef.current = finalMessages;
      setMessages(finalMessages);
      setActivity([]);
      await queuePersist({ files: filesRef.current, messages: finalMessages });
    } finally {
      runningRef.current = false;
      setRunning(false);
    }
  }, [persist, queuePersist, scheduleSave]);

  // Retry replays the failed step's transcript; resume continues from the files
  // that are already saved, so neither loses the work done before the failure.
  const retryStep = useCallback(() => {
    if (!failure?.retryMessages || runningRef.current) return;
    startBuild('Continue.', {
      silent: true,
      label: 'Retrying the failed step…',
      retryMessages: failure.retryMessages,
    });
  }, [failure, startBuild]);

  const resumeBuild = useCallback(() => {
    if (runningRef.current) return;
    startBuild(
      'Continue the build from where it stopped. Keep every file that already exists, write only what is still missing, and call finish when the app is complete and valid.',
      { silent: true, label: 'Resuming the build…' }
    );
  }, [startBuild]);

  // A brand-new app opens straight into its first build.
  useEffect(() => {
    if (loading || startedRef.current || !project) return;
    const hasFiles = Object.keys(project.files || {}).length > 0;
    const hasMessages = (project.messages || []).length > 0;
    if (!hasFiles && !hasMessages && project.prompt) {
      startedRef.current = true;
      startBuild(project.prompt);
    }
  }, [loading, project, startBuild]);

  const handleConsole = useCallback((entry) => {
    setConsoleEntries((current) => [...current.slice(-39), { ...entry, at: Date.now() }]);
    if (entry.level !== 'error') return;
    setConsoleOpen(true);

    // Automatic preview self-healing: two silent repair passes, then the
    // manual button in the chat panel takes over.
    const heal = healRef.current;
    if (!heal.armed || runningRef.current) return;
    const key = String(entry.message || '').slice(0, 160);
    if (!key || heal.seen.has(key)) return;
    heal.seen.add(key);
    if (heal.attempts >= 2) {
      heal.armed = false;
      setError(
        'That error survived two automatic repair attempts. Use “Fix with AI” to try again, or describe the change you want.'
      );
      return;
    }
    clearTimeout(heal.timer);
    heal.timer = setTimeout(() => {
      if (runningRef.current || !healRef.current.armed) return;
      heal.attempts += 1;
      const attempt = heal.attempts;
      const origin = ERROR_ORIGIN_LABEL[entry.origin] || 'Runtime';
      const details = [
        `${origin} error: ${entry.message}`,
        entry.stack ? `Stack:\n${entry.stack}` : '',
        entry.status ? `HTTP status: ${entry.status}` : '',
        entry.url ? `Request URL: ${entry.url}` : '',
        entry.body ? `Response body:\n${entry.body}` : '',
        entry.line ? `Reported at line ${entry.line} of the generated page.` : '',
      ]
        .filter(Boolean)
        .join('\n');
      startBuild(
        `The preview reported this ${origin.toLowerCase()} error right after your last change. Find the root cause and fix only it, keeping the rest of the app working. If a table, column or endpoint is missing, update schema.sql and every call that uses it.\n\n${details}`,
        { silent: true, label: `Auto-fixing ${origin.toLowerCase()} error (Attempt ${attempt}/2)…` }
      );
    }, 900);
  }, [startBuild]);

  const handleSelect = useCallback((target) => {
    setSelection(target);
    selectionRef.current = target;
    setInspect(false);
  }, []);

  const restoreVersion = useCallback(async (versionId) => {
    if (runningRef.current) return;
    const version = versionsRef.current.find((item) => item.id === versionId);
    if (!version || !version.files) return;
    filesRef.current = version.files;
    setFiles(version.files);
    setReadiness(projectReadiness(version.files, planRef.current));
    setBlocked([]);
    setError('');
    setErrorCode('');
    setConsoleEntries([]);
    setReloadToken((value) => value + 1);
    healRef.current = { armed: true, attempts: 0, seen: new Set(), timer: null };

    const note = {
      role: 'assistant',
      content: `Restored the version from ${timeLabel(version.at)}.`,
      silent: true,
      display: `Restored the version from ${timeLabel(version.at)}.`,
    };
    const nextMessages = [...messagesRef.current, note];
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
    await persist({ files: version.files, messages: nextMessages });
    toast({ title: 'Version restored', description: `Back to the state from ${timeLabel(version.at)}.` });
  }, [persist, toast]);

  const errorCount = consoleEntries.filter((entry) => entry.level === 'error').length;

  const fixErrors = () => {
    const lines = consoleEntries
      .filter((entry) => entry.level === 'error')
      .slice(-6)
      .map((entry) =>
        [
          `- [${ERROR_ORIGIN_LABEL[entry.origin] || 'Runtime'}] ${entry.message}`,
          entry.stack ? `  ${entry.stack}` : '',
          entry.status ? `  HTTP status: ${entry.status}` : '',
          entry.url ? `  URL: ${entry.url}` : '',
          entry.body ? `  Response: ${entry.body}` : '',
        ]
          .filter(Boolean)
          .join('\n')
      )
      .join('\n');
    if (!lines) return;
    setConsoleEntries([]);
    startBuild(
      `The preview reports these errors. Find the root cause of each, fix it, and keep the rest of the app working. Keep schema.sql and the queries in sync when a table or column is involved:\n${lines}`,
      { silent: true, label: 'Fixing the preview errors…' }
    );
  };

  const fixSyntax = () => {
    const details = blocked.length ? describeErrors(blocked) : 'The generated JavaScript does not parse.';
    startBuild(`The generated code does not parse. Fix only these errors and keep everything else working.\n\n${details}`, {
      silent: true,
      label: 'Fixing a syntax error…',
    });
  };

  if (loading) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-page">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-page px-6">
        <div className="max-w-sm rounded-2xl border border-line bg-surface-2 p-6 text-center">
          <p className="text-[14px] font-semibold text-ink">We could not open that app</p>
          <p className="mt-1 text-[12.5px] text-ink-2">{loadError}</p>
          <Link to="/ai" className="mt-4 inline-block text-[12.5px] font-semibold text-primary hover:underline">
            Back to the AI builder
          </Link>
        </div>
      </div>
    );
  }

  return (
    <StudioErrorBoundary>
      <div className="flex h-[100dvh] flex-col overflow-hidden bg-page text-ink">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-3 sm:px-4">
          <Link
            to="/ai"
            aria-label="Back to AI builder"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold leading-tight text-ink">{project?.name || 'AI app'}</p>
            <p className="flex min-w-0 items-center gap-1.5 text-[10px] text-ink-3">
              <span
                className={cn('h-1.5 w-1.5 shrink-0 rounded-full', running ? 'animate-pulse bg-[#8f7dff]' : 'bg-[#4ade80]')}
                aria-hidden="true"
              />
              <span className="truncate">{running ? 'Building…' : model ? shortModel(model) : 'Ready'}</span>
              {readiness ? <StackBadge readiness={readiness} className="ml-1 hidden md:inline-flex" /> : null}
            </p>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <div className="hidden items-center rounded-lg border border-line bg-surface-2 p-0.5 sm:flex">
              {DEVICES.map(({ id: key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDevice(key)}
                  aria-label={label}
                  aria-pressed={device === key}
                  className={cn(
                    'grid h-7 w-8 place-items-center rounded-md transition-colors',
                    device === key ? 'bg-surface-2 text-ink' : 'text-ink-3 hover:text-ink-2'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setInspect((value) => !value);
                setTab('preview');
              }}
              aria-label="Inspect element"
              aria-pressed={inspect}
              title="Select an element to edit"
              className={cn(
                'grid h-8 w-8 place-items-center rounded-lg border transition-colors',
                inspect
                  ? 'border-primary/50 bg-primary/15 text-ink'
                  : 'border-line bg-surface-2 text-ink-2 hover:text-ink'
              )}
            >
              <MousePointerClick className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-center rounded-lg border border-line bg-surface-2 p-0.5">
              <button
                type="button"
                onClick={() => setTab('preview')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] font-medium transition-colors',
                  tab === 'preview' ? 'bg-surface-2 text-ink' : 'text-ink-3 hover:text-ink-2'
                )}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => setTab('code')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] font-medium transition-colors',
                  tab === 'code' ? 'bg-surface-2 text-ink' : 'text-ink-3 hover:text-ink-2'
                )}
              >
                <Code2 className="h-3.5 w-3.5" />
                Code
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReloadToken((value) => value + 1)}
              aria-label="Reload preview"
              className="grid h-8 w-8 place-items-center rounded-lg text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <ExportMenu
              name={project?.name}
              files={files}
              plan={plan}
              disabled={Object.keys(files || {}).length === 0}
            />
          </div>
        </header>

        {aiStatus && !aiStatus.available ? (
          <AiStatusNotice status={aiStatus} checking={checkingAi} onRecheck={recheckAi} />
        ) : null}

        <div className="flex min-h-0 flex-1 flex-col-reverse overflow-hidden lg:grid lg:grid-cols-[360px_minmax(0,1fr)]">
          <aside className="h-[45dvh] min-h-[240px] shrink-0 overflow-hidden border-t border-line lg:h-auto lg:min-h-0 lg:border-t-0 lg:border-r">
            <ChatPanel
              messages={messages}
              activity={activity}
              running={running}
              error={error}
              errorCode={errorCode}
              errorCount={errorCount}
              model={modelChoice}
              fallback={fallback}
              onModelChange={chooseModel}
              onSend={(text) => startBuild(text, { target: selectionRef.current })}
              onFixErrors={fixErrors}
              onRetryStep={failure?.retryMessages ? retryStep : null}
              onResumeBuild={failure ? resumeBuild : null}
              selection={selection}
              onClearSelection={() => {
                setSelection(null);
                selectionRef.current = null;
              }}
              onRestore={restoreVersion}
              plan={plan}
              readiness={readiness}
            />
          </aside>

          <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="min-h-0 flex-1">
              {tab === 'code' ? (
                <CodeViewer files={files} />
              ) : (
                <PreviewFrame
                  files={files}
                  projectId={project?.id || id}
                  device={device}
                  reloadToken={reloadToken}
                  onConsole={handleConsole}
                  inspect={inspect}
                  onSelect={handleSelect}
                  blocked={blocked.length > 0}
                  errors={blocked}
                  onRepair={blocked.length ? fixSyntax : undefined}
                />
              )}
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0">
              {consoleOpen ? (
                <div className="pointer-events-auto mx-2 mb-2 overflow-hidden rounded-xl border border-line bg-surface/95 backdrop-blur">
                  <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-2">
                      <Terminal className="h-3 w-3" /> Console
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConsoleEntries([])}
                        className="text-[10.5px] text-ink-3 hover:text-ink"
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        onClick={() => setConsoleOpen(false)}
                        aria-label="Close console"
                        className="text-ink-3 hover:text-ink"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <ul className="slim-scroll max-h-32 overflow-y-auto px-3 py-2 font-mono text-[10.5px] leading-relaxed">
                    {consoleEntries.length === 0 ? (
                      <li className="text-ink-3">No messages.</li>
                    ) : (
                      consoleEntries.map((entry, index) => (
                        <li
                          key={`${entry.at}-${index}`}
                          className={cn('truncate', entry.level === 'error' ? 'text-[#d64545]' : 'text-ink-2')}
                          title={entry.message}
                        >
                          {entry.message}
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              ) : (
                <div className="pointer-events-auto m-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setConsoleOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/90 px-2.5 py-1 text-[10.5px] font-medium text-ink-2 backdrop-blur transition-colors hover:text-ink"
                  >
                    <Terminal className="h-3 w-3" />
                    Console
                    {errorCount > 0 ? (
                      <span className="rounded-full bg-[#ff6b6b]/20 px-1.5 text-[10px] font-semibold text-[#d64545]">
                        {errorCount}
                      </span>
                    ) : null}
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </StudioErrorBoundary>
  );
}
