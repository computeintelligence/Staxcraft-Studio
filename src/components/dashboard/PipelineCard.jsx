import { Link } from 'react-router-dom';
import { ArrowUpRight, Github } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function PipelineCard({ pipeline }) {
  const configured = Boolean(pipeline?.configured);

  return (
    <section className="rounded-[20px] border border-surface-line bg-surface p-4">
      <div className="flex items-center gap-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-2 text-ink-2">
          <Github className="h-3.5 w-3.5" strokeWidth={1.8} />
        </span>
        <h3 className="text-[12.5px] font-semibold text-ink">Build pipeline</h3>
        <span
          className={cn('ml-auto h-1.5 w-1.5 rounded-full', configured ? 'bg-success' : 'bg-warning')}
          aria-hidden="true"
        />
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-ink-2">
        {configured
          ? `Connected to ${pipeline.owner}/${pipeline.repo}.`
          : 'Builds run on the shared compiler template. Connect your runner to use your own.'}
      </p>
      <Link
        to="/settings"
        className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
      >
        {configured ? 'Manage pipeline' : 'Set up the pipeline'}
        <ArrowUpRight className="h-3 w-3" strokeWidth={1.8} />
      </Link>
    </section>
  );
}
