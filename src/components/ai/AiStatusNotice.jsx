import { AlertTriangle, ExternalLink, Loader2, RefreshCw } from 'lucide-react';

const COPY = {
  quota:
    'Cloudflare Workers AI has no free capacity left on this account — the 10,000-neuron daily allocation is used up. Your files are safe; building resumes when Cloudflare restores it, or immediately on the Workers Paid plan.',
  auth: 'Cloudflare Workers AI is not connected for this app, so builds cannot start. Add the account ID and API token as function secrets.',
  unreachable: 'Cloudflare Workers AI could not be reached from the builder. Check the connection and try again.',
  error: 'Cloudflare Workers AI is answering with an error, so builds are paused.',
};

/**
 * Live Cloudflare AI state for the studio. Renders only when the account
 * cannot answer right now, with a re-check that clears it once it can.
 */
export default function AiStatusNotice({ status, checking = false, onRecheck }) {
  const reason = COPY[status?.reason] ? status.reason : 'error';
  return (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-2 border-b border-[#ff9d5c]/25 bg-[#ff9d5c]/10 px-4 py-2.5 text-[11.5px] leading-relaxed text-[#ffd0a6]">
      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <p className="min-w-0 flex-1">
        <span className="font-semibold text-ink">AI unavailable.</span> {COPY[reason]}
      </p>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onRecheck}
          disabled={checking}
          className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold text-ink-2 transition-colors hover:border-ink-3 hover:text-ink disabled:opacity-60"
        >
          {checking ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
          Check again
        </button>
        {reason === 'quota' ? (
          <a
            href="https://dash.cloudflare.com/?to=/:account/workers/plans"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#6f5bff] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:brightness-110"
          >
            <ExternalLink className="h-3 w-3" />
            Cloudflare plans
          </a>
        ) : null}
      </div>
    </div>
  );
}
