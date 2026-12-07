import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Code2, Eye, Loader2, Sparkles, Wand2, Zap } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import PromptComposer from '@/components/ai/PromptComposer';
import AIProjectCard from '@/components/ai/AIProjectCard';
import { AI_MODEL_LABEL, nameFromPrompt } from '@/lib/aiBuilder';
import { AI_MODEL_STORAGE_KEY, DEFAULT_AI_MODEL } from '@/lib/aiModels';

const FEATURES = [
  { icon: Eye, title: 'Live preview', body: 'The app renders in a sandboxed frame and updates as every file is written.' },
  { icon: Code2, title: 'Real source code', body: 'index.html, styles.css and app.js — readable, editable and yours to export.' },
  { icon: Zap, title: 'Iterate by talking', body: 'Ask for a change in plain English and the AI rewrites what is needed.' },
];

export default function AIBuilder() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  // Same preference as the studio, so the model picked here is the one the
  // build opens with.
  const [modelChoice, setModelChoice] = useState(() => {
    try {
      return localStorage.getItem(AI_MODEL_STORAGE_KEY) || DEFAULT_AI_MODEL;
    } catch {
      return DEFAULT_AI_MODEL;
    }
  });

  const chooseModel = (next) => {
    setModelChoice(next);
    try {
      localStorage.setItem(AI_MODEL_STORAGE_KEY, next);
    } catch {
      /* storage can be blocked; the in-memory choice still applies */
    }
  };

  const load = useCallback(async () => {
    try {
      const page = await base44.entities.AIProject.filter({}, { sort: '-updated_date', limit: 12 });
      setProjects(page.items);
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const start = async () => {
    const text = prompt.trim();
    if (!text || busy) return;
    setBusy(true);
    try {
      const project = await base44.entities.AIProject.create({
        name: nameFromPrompt(text),
        prompt: text,
        files: {},
        messages: [],
        model: modelChoice,
      });
      navigate(`/ai/${project.id}`);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Could not start the build', description: err.message });
      setBusy(false);
    }
  };

  const remove = async (project) => {
    try {
      await base44.entities.AIProject.delete(project.id);
      setProjects((current) => current.filter((item) => item.id !== project.id));
    } catch (err) {
      toast({ variant: 'destructive', title: 'Could not delete that app', description: err.message });
    }
  };

  return (
    <div className="animate-fade-up space-y-6">
      <section className="relative overflow-hidden rounded-[26px] border border-line bg-surface px-5 py-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:px-9 sm:py-10">
        <span className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#a78bfa]/20 blur-[90px]" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-[#60a5fa]/16 blur-[100px]" aria-hidden="true" />
        <span className="pointer-events-none absolute right-24 top-0 h-56 w-56 rounded-full bg-[#f472b6]/14 blur-[90px]" aria-hidden="true" />

        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-[#f4f2ff] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-2">
            <Sparkles className="h-3 w-3 text-primary" />
            AI Builder
          </span>
          <h1 className="mt-4 font-heading text-[26px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[38px]">
            Describe it.
            <br />
            <span className="bg-[linear-gradient(100deg,#7c5cff,#6366f1_45%,#2f7cff)] bg-clip-text text-transparent">
              Watch it become a real app.
            </span>
          </h1>
          <p className="mt-3 max-w-lg text-[12.5px] leading-relaxed text-ink-2 sm:text-[13.5px]">
            Describe the product you want. A Cloudflare-hosted coding agent writes the files, runs the preview and
            keeps refining it with you — no setup, no boilerplate.
          </p>

          <div className="mt-5">
            <PromptComposer
              value={prompt}
              onChange={setPrompt}
              onSubmit={start}
              busy={busy}
              model={modelChoice}
              onModelChange={chooseModel}
            />
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-[10.5px] text-ink-3">
            <Wand2 className="h-3 w-3" />
            {AI_MODEL_LABEL} · every app is real, runnable HTML, CSS and JavaScript
          </p>
        </div>

        <div className="relative mt-8 grid gap-2.5 sm:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-line bg-surface-2 p-3.5">
              <Icon className="h-4 w-4 text-primary" />
              <p className="mt-2 text-[12px] font-semibold text-ink">{title}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-3">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-[14px] font-semibold tracking-[-0.01em]">Your AI apps</h2>
          <span className="inline-flex items-center rounded-full border border-line bg-glass-2 px-2.5 py-1 text-[10.5px] font-semibold text-ink-3">
            {projects.length} total
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-[140px] items-center justify-center rounded-[24px] border border-line bg-glass backdrop-blur-[18px]">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-line bg-glass/60 px-6 py-12 text-center backdrop-blur-[18px]">
            <h3 className="text-[14px] font-semibold tracking-[-0.01em]">No AI apps yet</h3>
            <p className="mx-auto mt-1.5 max-w-sm text-[12px] leading-relaxed text-ink-3">
              Describe your first idea above — a tracker, a tool, a storefront — and it will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <AIProjectCard key={project.id} project={project} onDelete={remove} />
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-line bg-glass px-4 py-3.5 backdrop-blur-[18px]">
        <p className="text-[12px] text-ink-3">
          Prefer a visual canvas instead of a prompt? The drag-and-drop builder is one click away.
        </p>
        <Link
          to="/builder"
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary transition hover:gap-2"
        >
          Open the visual builder
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}
