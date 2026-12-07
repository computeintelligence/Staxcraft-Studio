import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUp,
  ExternalLink,
  FileCode2,
  History,
  Loader2,
  MousePointerClick,
  Play,
  RefreshCw,
  Sparkles,
  Wand2,
  Wrench,
  X,
} from 'lucide-react';
import BuildPlanCard from '@/components/ai/BuildPlanCard';
import ModelPicker from '@/components/ai/ModelPicker';
import { aiModelLabel } from '@/lib/aiModels';
import { cn } from '@/lib/utils';

function ActivityRow({ item }) {
  if (item.kind === 'file') {
    return (
      <li className="flex items-center gap-2 text-[11.5px] text-ink-2">
        <FileCode2 className="h-3.5 w-3.5 shrink-0 text-primary" />
        <span className="font-mono">{item.path}</span>
        <span className="text-ink-3">written</span>
      </li>
    );
  }
  if (item.kind === 'delete') {
    return (
      <li className="flex items-center gap-2 text-[11.5px] text-ink-2">
        <FileCode2 className="h-3.5 w-3.5 shrink-0 text-ink-3" />
        <span className="font-mono">{item.path}</span>
        <span className="text-ink-3">removed</span>
      </li>
    );
  }
  if (item.kind === 'text') {
    return <li className="text-[11.5px] leading-relaxed text-ink-2">{item.text}</li>;
  }
  return (
    <li className="flex items-center gap-2 text-[11.5px] text-ink-2">
      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-primary" />
      {item.label || 'Working…'}
    </li>
  );
}

export default function ChatPanel({
  messages = [],
  activity = [],
  running,
  error,
  errorCode = '',
  errorCount = 0,
  model = '',
  fallback = null,
  onModelChange,
  onSend,
  onFixErrors,
  onRetryStep,
  onResumeBuild,
  selection,
  onClearSelection,
  onRestore,
  plan,
  readiness,
}) {
  const [value, setValue] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!running) {
      setElapsed(0);
      return undefined;
    }
    const startedAt = Date.now();
    const timer = setInterval(() => setElapsed(Math.round((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [running]);

  // Scroll the transcript itself: scrollIntoView can also move the page, which
  // pushed the header controls and the composer out of view on short screens.
  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages.length, activity.length, running, error]);

  const send = () => {
    const text = value.trim();
    if (!text || running) return;
    setValue('');
    onSend(text);
  };

  const status = [...activity].reverse().find((item) => item.kind === 'status');
  const steps = activity.filter((item) => item.kind !== 'status');

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={scrollRef} className="slim-scroll min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {plan ? <BuildPlanCard plan={plan} readiness={readiness} /> : null}

        {messages.length === 0 && !running ? (
          <div className="rounded-2xl border border-line bg-surface-2 p-4">
            <Sparkles className="h-4 w-4 text-primary" />
            <p className="mt-2 text-[12.5px] font-medium text-ink-2">Describe what to change</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-ink-3">
              Ask for a new screen, a different colour, extra fields — the AI rewrites the files and the preview
              updates.
            </p>
          </div>
        ) : null}

        {messages.map((message, index) => {
          const silent = Boolean(message.silent);
          return (
            <div
              key={`${message.role}-${index}`}
              className={cn(
                'max-w-[92%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed',
                message.role === 'user'
                  ? silent
                    ? 'ml-auto border border-primary/25 bg-primary/10 text-[11.5px] text-ink-2'
                    : 'ml-auto bg-[#6f5bff] text-white'
                  : 'border border-line bg-surface-2 text-ink-2'
              )}
            >
              {silent ? (
                <span className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                  <Wand2 className="h-3 w-3" />
                  Auto-repair
                </span>
              ) : null}
              {message.display || message.content}
              {message.role === 'assistant' && message.versionId && onRestore ? (
                <button
                  type="button"
                  onClick={() => onRestore(message.versionId)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-1 text-[10.5px] font-medium text-ink-3 transition-colors hover:border-ink-3 hover:text-ink-2"
                >
                  <History className="h-3 w-3" />
                  Restore this version
                </button>
              ) : null}
            </div>
          );
        })}

        {running ? (
          <div className="rounded-2xl border border-line bg-surface-2 px-3.5 py-3">
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-3">
              <span>Agent</span>
              <span>{elapsed}s</span>
            </div>
            <ul className="space-y-1.5">
              <ActivityRow item={status || { kind: 'status', label: 'Thinking about the next step…' }} />
              {steps.slice(-4).map((item, index) => (
                <ActivityRow key={`${item.kind}-${index}`} item={item} />
              ))}
            </ul>
          </div>
        ) : null}

        {error ? (
          <div className="rounded-2xl border border-[#ff6b6b]/30 bg-[#ff6b6b]/10 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#c0392b]">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
            {!running && (onRetryStep || onResumeBuild) ? (
              <div className="mt-2 flex flex-wrap gap-1.5 pl-5">
                {onRetryStep ? (
                  <button
                    type="button"
                    onClick={onRetryStep}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#6f5bff] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:brightness-110"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Retry step
                  </button>
                ) : null}
                {onResumeBuild ? (
                  <button
                    type="button"
                    onClick={onResumeBuild}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold text-ink-2 transition-colors hover:border-ink-3 hover:text-ink"
                  >
                    <Play className="h-3 w-3" />
                    Resume build
                  </button>
                ) : null}
              </div>
            ) : null}
            {!running && errorCode === 'quota' ? (
              <a
                href="https://dash.cloudflare.com/?to=/:account/workers/plans"
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#6f5bff] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:brightness-110"
              >
                <ExternalLink className="h-3 w-3" />
                Open Cloudflare plans
              </a>
            ) : null}
          </div>
        ) : null}

      </div>

      {errorCount > 0 && !running ? (
        <button
          type="button"
          onClick={onFixErrors}
          className="mx-3 mb-2 inline-flex items-center justify-center gap-2 rounded-xl border border-[#ff9d5c]/35 bg-[#ff9d5c]/10 px-3 py-2 text-[11.5px] font-semibold text-[#ffc79a] transition-colors hover:bg-[#ff9d5c]/15"
        >
          <Wrench className="h-3.5 w-3.5" />
          Fix {errorCount} preview error{errorCount === 1 ? '' : 's'} with AI
        </button>
      ) : null}

      <div className="border-t border-line p-3">
        {fallback && fallback.requested ? (
          <div className="mb-2">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#ffb86b]/30 bg-[#ffb86b]/10 px-2 py-1 text-[10.5px] font-medium text-[#ffd2a3]">
              <AlertTriangle className="h-3 w-3 shrink-0" />
              <span className="truncate">
                Running on {aiModelLabel(fallback.model)} fallback — Workers Paid required for{' '}
                {aiModelLabel(fallback.requested)}
              </span>
            </span>
          </div>
        ) : null}
        {selection ? (
          <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-[#8f7dff]/40 bg-[#8f7dff]/12 px-2 py-1.5">
            <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="min-w-0 flex-1 truncate text-[11px] text-ink/75">
              Selected: <code className="font-mono text-[#d9d0ff]">{selection.selector}</code>
            </span>
            <button
              type="button"
              onClick={onClearSelection}
              aria-label="Clear selected element"
              className="grid h-5 w-5 shrink-0 place-items-center rounded text-ink-3 hover:text-ink"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : null}
        <div className="rounded-2xl border border-line bg-surface-2 p-2 focus-within:border-primary/50">
          <textarea
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                send();
              }
            }}
            rows={2}
            placeholder={running ? 'Building…' : selection ? 'Describe the change for this element…' : 'Ask for a change…'}
            disabled={running}
            className="w-full resize-none bg-transparent px-1.5 py-1 text-[12.5px] leading-relaxed text-ink outline-none placeholder:text-ink-3 disabled:opacity-60"
          />
          <div className="flex items-center justify-between gap-2 px-1">
            <ModelPicker value={model} onChange={onModelChange} disabled={running} />
            <button
              type="button"
              onClick={send}
              disabled={running || !value.trim()}
              aria-label="Send"
              className="grid h-7 w-7 place-items-center rounded-full bg-[#6f5bff] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowUp className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
