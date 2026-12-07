import { useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { useCreateEntity, useDeleteEntity, useEntityList } from '@yourbuilder/sdk/react';

export const Route = createFileRoute('/')({ component: Home });

type Note = { title: string };

function Home() {
  const { user } = Route.useRouteContext();

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold">Your app starts here</h1>
        <p className="mt-2 text-slate-600">
          This starter is already wired to the platform: accounts, a Postgres-backed entity store and AI are one call away.
        </p>
      </section>

      {user ? (
        <Notes />
      ) : (
        <section className="rounded-lg border border-slate-200 p-6">
          <h2 className="font-semibold">Sign in to see live data</h2>
          <p className="mt-1 text-sm text-slate-600">Notes are stored per account through the entity API.</p>
          <Link
            to="/login"
            className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Sign in
          </Link>
        </section>
      )}
    </div>
  );
}

function Notes() {
  const [title, setTitle] = useState('');
  const { data: notes = [], isPending, error } = useEntityList<Note>('notes', {}, { sort: '-created_at' });
  const create = useCreateEntity<Note>('notes');
  const remove = useDeleteEntity('notes');

  const add = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = title.trim();
    if (!value) return;
    await create.mutateAsync({ title: value });
    setTitle('');
  };

  return (
    <section className="rounded-lg border border-slate-200 p-6">
      <h2 className="font-semibold">Notes</h2>
      <form onSubmit={add} className="mt-3 flex gap-2">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Write a note"
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
        />
        <button
          type="submit"
          disabled={create.isPending || !title.trim()}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          Add
        </button>
      </form>

      {error ? <p className="mt-3 text-sm text-red-600">{error.message}</p> : null}
      {create.error ? <p className="mt-3 text-sm text-red-600">{create.error.message}</p> : null}

      {isPending ? (
        <p className="mt-4 text-sm text-slate-500">Loading…</p>
      ) : notes.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No notes yet — add the first one above.</p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-200">
          {notes.map((note) => (
            <li key={note.id} className="flex items-center justify-between gap-3 py-2">
              <span className="text-sm">{note.title}</span>
              <button
                type="button"
                onClick={() => remove.mutate(note.id)}
                className="text-xs text-slate-500 hover:text-red-600"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
