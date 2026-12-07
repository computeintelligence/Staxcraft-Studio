import { useState } from 'react';
import { Link, createFileRoute, redirect, useRouter } from '@tanstack/react-router';
import { auth } from '@yourbuilder/sdk';

export const Route = createFileRoute('/register')({
  // Signed-in visitors have nothing to do here.
  beforeLoad: ({ context }) => {
    if (context.user) throw redirect({ to: '/' });
  },
  component: Page,
});

function Page() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await auth.register({ email, password });
      await router.invalidate();
      await router.navigate({ to: '/' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Create account</h1>
      <label className="block text-sm font-medium">
        Email
        <input type="email" required autoComplete="email" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input type="password" required minLength={8} autoComplete="new-password" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="w-full rounded-md bg-slate-900 px-4 py-2 text-white disabled:opacity-50">{busy ? 'Please wait…' : 'Create account'}</button>
      <p className="text-sm text-slate-600"><Link to="/login" className="underline">Sign in instead</Link></p>
    </form>
  );
}
