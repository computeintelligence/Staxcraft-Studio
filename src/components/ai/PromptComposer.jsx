import { Sparkles } from 'lucide-react';
import { STARTER_PROMPTS } from '@/lib/aiBuilder';
import ModelPicker from '@/components/ai/ModelPicker';

/** The big prompt box on the AI builder landing page. */
export default function PromptComposer({ value, onChange, onSubmit, busy, model, onModelChange }) {
  return (
    <div className="rounded-[22px] border border-line bg-surface-2 p-2.5 backdrop-blur-xl">
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            onSubmit();
          }
        }}
        rows={3}
        placeholder="Describe the app you want to build. Include the screens, the data and how it should feel."
        className="w-full resize-none bg-transparent px-3 py-2 text-[13.5px] leading-relaxed text-ink outline-none placeholder:text-ink-3"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <ModelPicker value={model} onChange={onModelChange} disabled={busy} />
          <span className="hidden text-[10.5px] text-ink-3 sm:inline">⌘/Ctrl + Enter to build</span>
        </div>
        <button
          type="button"
          onClick={onSubmit}
          disabled={busy || !value.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#8f7dff,#5b46e8)] px-4 py-2.5 text-[12.5px] font-semibold text-ink shadow-[0_14px_30px_-14px_rgba(111,91,255,0.9)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          {busy ? 'Starting…' : 'Build with AI'}
        </button>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5 border-t border-line pt-2.5">
        {STARTER_PROMPTS.slice(0, 4).map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onChange(prompt)}
            className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[10.5px] text-ink-2 transition-colors hover:border-ink-3 hover:text-ink"
          >
            {prompt.split(' with ')[0].split(' where ')[0]}
          </button>
        ))}
      </div>
    </div>
  );
}
