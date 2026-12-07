import { useEffect, useState } from 'react';
import { KeyRound, Loader2, Mail } from 'lucide-react';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { useToast } from '@/components/ui/use-toast';

const INPUT =
  'mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-[12.5px] font-medium text-foreground outline-none transition placeholder:text-ink-3 focus:border-primary/40 focus:ring-2 focus:ring-primary/15';

/** Email address and password changes for the signed-in account. */
export default function SecuritySettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [emailDraft, setEmailDraft] = useState(user?.email || '');
  const [savingEmail, setSavingEmail] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setEmailDraft(user?.email || '');
  }, [user?.email]);

  const emailChanged = emailDraft.trim() !== '' && emailDraft.trim().toLowerCase() !== (user?.email || '').toLowerCase();

  const handleEmail = async (event) => {
    event.preventDefault();
    if (!emailChanged) return;
    setSavingEmail(true);
    try {
      const { error } = await supabase.auth.updateUser({ email: emailDraft.trim() });
      if (error) throw error;
      toast({
        title: 'Confirm your new email',
        description: `We sent a confirmation link to ${emailDraft.trim()}. Your current address stays active until you confirm.`,
      });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Could not update your email',
        description: err?.message || 'Please try again.',
      });
    } finally {
      setSavingEmail(false);
    }
  };

  const handlePassword = async (event) => {
    event.preventDefault();
    if (passwords.next.length < 8) {
      toast({ variant: 'destructive', title: 'Password too short', description: 'Use at least 8 characters.' });
      return;
    }
    if (passwords.next !== passwords.confirm) {
      toast({ variant: 'destructive', title: 'Passwords do not match', description: 'Re-enter the same new password.' });
      return;
    }
    setSavingPassword(true);
    try {
      const { error: checkError } = await supabase.auth.signInWithPassword({
        email: user?.email || '',
        password: passwords.current,
      });
      if (checkError) throw new Error('Your current password is incorrect.');
      const { error } = await supabase.auth.updateUser({ password: passwords.next });
      if (error) throw error;
      setPasswords({ current: '', next: '', confirm: '' });
      toast({ title: 'Password updated', description: 'Use your new password next time you sign in.' });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Could not update your password',
        description: err?.message || 'Please try again.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-[13.5px] font-bold">Security</h2>
      <p className="mt-0.5 text-[11.5px] font-medium text-muted-foreground">
        Change the email and password you sign in with.
      </p>

      <form onSubmit={handleEmail} className="mt-4 border-t border-border pt-3">
        <div className="flex items-center gap-1.5">
          <Mail className="h-3.5 w-3.5 text-muted-foreground" />
          <p className="text-[11.5px] font-bold">Email address</p>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div>
            <label htmlFor="security-email" className="text-[11px] font-semibold text-muted-foreground">
              New email
            </label>
            <input
              id="security-email"
              type="email"
              value={emailDraft}
              onChange={(event) => setEmailDraft(event.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              className={INPUT}
            />
          </div>
          <button
            type="submit"
            disabled={savingEmail || !emailChanged}
            className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 text-[12px] font-bold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savingEmail ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
            Update email
          </button>
        </div>
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
          We send a confirmation link to the new address before it replaces {user?.email || 'your current email'}.
        </p>
      </form>

      <form onSubmit={handlePassword} className="mt-4 border-t border-border pt-3">
        <div className="flex items-center gap-1.5">
          <KeyRound className="h-3.5 w-3.5 text-muted-foreground" />
          <p className="text-[11.5px] font-bold">Password</p>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          <div>
            <label htmlFor="security-current" className="text-[11px] font-semibold text-muted-foreground">
              Current
            </label>
            <input
              id="security-current"
              type="password"
              value={passwords.current}
              onChange={(event) => setPasswords((current) => ({ ...current, current: event.target.value }))}
              autoComplete="current-password"
              placeholder="••••••••"
              className={INPUT}
            />
          </div>
          <div>
            <label htmlFor="security-next" className="text-[11px] font-semibold text-muted-foreground">
              New password
            </label>
            <input
              id="security-next"
              type="password"
              value={passwords.next}
              onChange={(event) => setPasswords((current) => ({ ...current, next: event.target.value }))}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className={INPUT}
            />
          </div>
          <div>
            <label htmlFor="security-confirm" className="text-[11px] font-semibold text-muted-foreground">
              Confirm
            </label>
            <input
              id="security-confirm"
              type="password"
              value={passwords.confirm}
              onChange={(event) => setPasswords((current) => ({ ...current, confirm: event.target.value }))}
              autoComplete="new-password"
              placeholder="Repeat it"
              className={INPUT}
            />
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-[10.5px] text-muted-foreground">You stay signed in on this device.</p>
          <button
            type="submit"
            disabled={savingPassword || !passwords.current || !passwords.next || !passwords.confirm}
            className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 text-[12px] font-bold text-primary-foreground transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savingPassword ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
            Update password
          </button>
        </div>
      </form>
    </section>
  );
}
