import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, Inbox, Loader2, Mail, RefreshCw, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import {
  notificationState,
  submissionDate,
  submissionFields,
  submissionHeadline,
} from '@/lib/builderForms';
import { cn } from '@/lib/utils';

/**
 * Everything visitors have sent through this site's forms and newsletter
 * blocks. Rows are written by the `builderFormSubmit` Edge Function; the owner
 * reads and deletes them here under the table's owner-only RLS.
 */

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'form', label: 'Messages' },
  { id: 'newsletter', label: 'Subscribers' },
];

function SubmissionRow({ submission, onDelete }) {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const notification = notificationState(submission);
  const fields = submissionFields(submission);

  const remove = async () => {
    setDeleting(true);
    try {
      await onDelete(submission);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <li className="rounded-xl border border-line bg-glass-2">
      <div className="flex items-start gap-2 p-2">
        <span
          className={cn(
            'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg',
            submission.form_type === 'newsletter' ? 'bg-[#E7F7EF] text-[#12805C]' : 'bg-primary/10 text-primary'
          )}
        >
          <Mail className="h-3 w-3" />
        </span>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="min-w-0 flex-1 text-left"
        >
          <p className="truncate text-[11.5px] font-semibold text-ink">{submissionHeadline(submission)}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[9.5px] text-ink-3">
            <span className="capitalize">{submission.form_type === 'newsletter' ? 'Subscriber' : 'Message'}</span>
            <span>·</span>
            <span>{submissionDate(submission.created_date)}</span>
            {notification.tone === 'failed' ? (
              <>
                <span>·</span>
                <span className="text-warning">Not emailed</span>
              </>
            ) : null}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? 'Hide details' : 'Show details'}
          className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-ink-3 transition hover:bg-muted hover:text-ink"
        >
          <ChevronDown className={cn('h-3 w-3 transition', open && 'rotate-180')} />
        </button>
      </div>

      {open ? (
        <div className="border-t border-line px-2 py-2">
          <dl className="space-y-1">
            {fields.map(({ label, value }) => (
              <div key={label} className="grid grid-cols-[72px_1fr] gap-2">
                <dt className="truncate text-[9.5px] font-bold uppercase tracking-[0.06em] text-ink-3">{label}</dt>
                <dd className="whitespace-pre-wrap break-words text-[11px] text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-1.5 text-[9.5px] text-ink-3">
            {notification.tone === 'sent' ? 'Notification emailed to the owner.' : notification.label}
            {submission.page_path ? ` · /${submission.page_path}` : ''}
          </p>
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={remove}
              disabled={deleting}
              className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-[10px] font-semibold text-ink-3 transition hover:border-destructive/30 hover:text-destructive disabled:opacity-50"
            >
              {deleting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />} Delete
            </button>
          </div>
        </div>
      ) : null}
    </li>
  );
}

export default function BuilderResponsesPanel({ project }) {
  const [rows, setRows] = useState([]);
  const [state, setState] = useState('loading');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!project?.id) return;
    setState('loading');
    setError('');
    try {
      const page = await base44.entities.BuilderFormSubmission.filter(
        { project_id: project.id },
        { limit: 100, sort: '-created_date' }
      );
      setRows(page.items || []);
      setState('ready');
    } catch (loadError) {
      setError(loadError?.message || 'Could not load responses.');
      setState('error');
    }
  }, [project?.id]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (submission) => {
    await base44.entities.BuilderFormSubmission.delete(submission.id);
    setRows((current) => current.filter((row) => row.id !== submission.id));
  };

  const visible = rows.filter((row) => filter === 'all' || row.form_type === filter);
  const subscribers = rows.filter((row) => row.form_type === 'newsletter').length;

  return (
    <div className="space-y-2.5">
      <section className="rounded-2xl border border-line bg-glass p-3">
        <div className="flex items-center gap-1.5">
          <Inbox className="h-3.5 w-3.5 text-primary" />
          <h2 className="text-[12.5px] font-semibold text-ink">Responses</h2>
          <button
            type="button"
            onClick={load}
            aria-label="Refresh responses"
            title="Refresh"
            className="ml-auto grid h-6 w-6 place-items-center rounded-lg text-ink-3 transition hover:bg-muted hover:text-ink"
          >
            <RefreshCw className={cn('h-3 w-3', state === 'loading' && 'animate-spin')} />
          </button>
        </div>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-3">
          Every form and newsletter signup from your published site lands here. Set where notifications go in{' '}
          <strong className="font-semibold text-ink-2">App settings → Forms</strong>.
        </p>
        <p className="mt-1.5 text-[10px] font-semibold text-ink-2">
          {rows.length} total · {subscribers} subscriber{subscribers === 1 ? '' : 's'}
        </p>
      </section>

      <div className="flex items-center gap-1 rounded-xl border border-line bg-glass p-1">
        {FILTERS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setFilter(entry.id)}
            aria-pressed={filter === entry.id}
            className={cn(
              'flex-1 rounded-lg px-2 py-1 text-[10.5px] font-semibold transition',
              filter === entry.id ? 'bg-primary/12 text-primary' : 'text-ink-3 hover:text-ink'
            )}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {state === 'loading' && !rows.length ? (
        <div className="flex items-center justify-center gap-1.5 py-6 text-[11px] text-ink-3">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading responses…
        </div>
      ) : null}

      {state === 'error' ? (
        <p className="rounded-xl border border-dashed border-destructive/30 px-3 py-4 text-[11px] text-destructive">
          {error}
        </p>
      ) : null}

      {state === 'ready' && !visible.length ? (
        <div className="rounded-xl border border-dashed border-line px-3 py-6 text-center">
          <p className="text-[11.5px] font-semibold text-ink">No responses yet</p>
          <p className="mt-1 text-[10px] leading-relaxed text-ink-3">
            Publish the site and submit a form — the entry appears here and the notification email goes out.
          </p>
        </div>
      ) : null}

      <ul className="space-y-1.5">
        {visible.map((submission) => (
          <SubmissionRow key={submission.id} submission={submission} onDelete={remove} />
        ))}
      </ul>
    </div>
  );
}
