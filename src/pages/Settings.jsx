import { useCallback, useEffect, useState } from 'react';
import { Camera, Check, Copy, Github, Loader2, Moon, RefreshCw, Save, Sun, Trash2, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { isFreePlan } from '@/lib/plan';
import { useTheme } from '@/components/ThemeProvider';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import IosSigningSetup from '@/components/pipeline/IosSigningSetup';
import ProfileDetails from '@/components/settings/ProfileDetails';
import SecuritySettings from '@/components/settings/SecuritySettings';
import workflowYaml from '@/lib/github-workflow.yml?raw';

function SecretRow({ label, state }) {
  const ok = state === 'set';
  return (
    <li className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-0">
      <span className="font-mono text-[11px] font-semibold">{label}</span>
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold',
          ok ? 'bg-success/12 text-success' : 'bg-destructive/10 text-destructive'
        )}
      >
        {ok ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
        {ok ? 'Set' : 'Missing'}
      </span>
    </li>
  );
}

export default function Settings() {
  const { user, session, isAdmin, refreshProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [pipeline, setPipeline] = useState(null);
  const [checking, setChecking] = useState(true);
  const [fixing, setFixing] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [removingAvatar, setRemovingAvatar] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [savingName, setSavingName] = useState(false);

  const loadPipeline = useCallback(async () => {
    setChecking(true);
    try {
      const response = await base44.functions.invoke('pipelineStatus', { template_seed: workflowYaml });
      setPipeline(response?.data || {});
    } catch (err) {
      setPipeline({ error: err?.response?.data?.error || err?.message || 'Status unavailable', configured: false });
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) loadPipeline();
    else setChecking(false);
  }, [isAdmin, loadPipeline]);

  useEffect(() => {
    setNameDraft(user?.full_name || '');
  }, [user?.full_name]);

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast({ variant: 'destructive', title: 'Choose an image file', description: 'JPG, PNG or WebP.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ variant: 'destructive', title: 'That photo is too large', description: 'Use an image under 5 MB.' });
      return;
    }
    setUploadingAvatar(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file, bucket: 'avatars' });
      const { error } = await supabase
        .from('users')
        .update({ avatar_url: file_url, updated_date: new Date().toISOString() })
        .eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      toast({ title: 'Profile photo updated' });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Could not update your photo',
        description: err?.message || 'Please try again.',
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleAvatarRemove = async () => {
    if (!user?.avatar_url) return;
    setRemovingAvatar(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({ avatar_url: null, updated_date: new Date().toISOString() })
        .eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      toast({ title: 'Profile photo removed' });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Could not remove your photo',
        description: err?.message || 'Please try again.',
      });
    } finally {
      setRemovingAvatar(false);
    }
  };

  const handleNameSave = async (event) => {
    event.preventDefault();
    const nextName = nameDraft.trim();
    if (!nextName) {
      toast({ variant: 'destructive', title: 'Add your name', description: 'Your profile needs a name to save.' });
      return;
    }
    if (nextName === (user?.full_name || '')) return;
    setSavingName(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({ full_name: nextName, updated_date: new Date().toISOString() })
        .eq('id', user.id);
      if (error) throw error;
      await supabase.auth.updateUser({
        data: { ...(session?.user?.user_metadata || {}), full_name: nextName },
      });
      await refreshProfile();
      toast({ title: 'Profile updated', description: 'Your name is saved.' });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Could not save your details',
        description: err?.message || 'Please try again.',
      });
    } finally {
      setSavingName(false);
    }
  };

  const webhookUrl = pipeline?.webhook_url || 'https://my-apps-convertor.base44.app/functions/buildWebhook';
  const repoLabel = pipeline?.repo_full_name || (pipeline?.owner && pipeline?.repo ? `${pipeline.owner}/${pipeline.repo}` : '');
  const backgrounds = pipeline?.workflow_backgrounds || [];
  const neutralBackgrounds = backgrounds.length > 0 && backgrounds.every((line) => /#FFFFFF/i.test(line));
  const workflowReady = neutralBackgrounds && Boolean(pipeline?.workflow_versioned) && Boolean(pipeline?.workflow_local_origin);
  const currentWorkflow = pipeline?.workflow_template || workflowYaml;

  const copyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      toast({ title: 'Webhook URL copied' });
    } catch {
      toast({ variant: 'destructive', title: 'Could not copy', description: 'Select the URL and copy it manually.' });
    }
  };

  const fixWorkflow = async () => {
    setFixing(true);
    try {
      const response = await base44.functions.invoke('pipelineStatus', { install: true, template_seed: workflowYaml });
      const data = response?.data || {};
      setPipeline(data);
      if (data.workflow_patch_error) {
        toast({ variant: 'destructive', title: 'Could not update the workflow', description: data.workflow_patch_error });
      } else if (data.workflow_patched) {
        toast({ title: 'Workflow updated', description: 'Build again to use the local web origin and ZIP verification checks.' });
      } else {
        toast({ title: 'Workflow already up to date' });
      }
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Could not update the workflow',
        description: err?.response?.data?.error || err?.message || 'Please try again.',
      });
    } finally {
      setFixing(false);
    }
  };

  const copyWorkflow = async () => {
    try {
      await navigator.clipboard.writeText(currentWorkflow);
      toast({ title: 'Workflow copied', description: 'Paste it into .github/workflows/build.yml' });
    } catch {
      toast({ variant: 'destructive', title: 'Could not copy', description: 'Open the preview below and copy it manually.' });
    }
  };

  return (
    <div className="animate-fade-up space-y-5">
      <header>
        <div className="flex items-center gap-2">
          <h1 className="page-title text-[26px] text-ink sm:text-[32px]">Settings</h1>
          {isAdmin ? (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">Admin</span>
          ) : null}
        </div>
        <p className="mt-1 text-[12.5px] font-medium text-muted-foreground">
          {isAdmin ? 'Your account, appearance and developer controls.' : 'Your account and appearance.'}
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-[13.5px] font-bold">Account</h2>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-[linear-gradient(140deg,#7c6bff,#5a49dd)] text-[20px] font-semibold text-white ring-1 ring-surface-line">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="Profile photo" className="h-full w-full object-cover" />
            ) : (
              (user?.full_name || user?.email || 'A').trim().charAt(0).toUpperCase()
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold">{user?.full_name || 'Your account'}</p>
            <p className="truncate text-[11.5px] text-muted-foreground">{user?.email || '—'}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <label
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold transition hover:bg-muted',
                  (uploadingAvatar || removingAvatar) && 'pointer-events-none opacity-60'
                )}
              >
                {uploadingAvatar ? <Loader2 className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />}
                {uploadingAvatar ? 'Uploading…' : user?.avatar_url ? 'Change photo' : 'Upload photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleAvatarChange}
                  disabled={uploadingAvatar || removingAvatar}
                />
              </label>
              {user?.avatar_url ? (
                <button
                  type="button"
                  onClick={handleAvatarRemove}
                  disabled={uploadingAvatar || removingAvatar}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
                >
                  {removingAvatar ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                  {removingAvatar ? 'Removing…' : 'Remove photo'}
                </button>
              ) : null}
            </div>
            <p className="mt-1 text-[10.5px] text-muted-foreground">JPG or PNG, up to 5 MB.</p>
          </div>
        </div>

        <form onSubmit={handleNameSave} className="mt-4 grid gap-3 border-t border-border pt-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div>
            <label htmlFor="profile-name" className="text-[11px] font-semibold text-muted-foreground">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              value={nameDraft}
              onChange={(event) => setNameDraft(event.target.value)}
              maxLength={80}
              placeholder="Your name"
              className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-[12.5px] font-semibold text-foreground outline-none transition focus:border-primary/40 focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <button
            type="submit"
            disabled={savingName || !nameDraft.trim() || nameDraft.trim() === (user?.full_name || '')}
            className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 text-[12px] font-bold text-primary-foreground transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savingName ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save changes
          </button>
        </form>

        <dl className="mt-4 grid gap-2 border-t border-border pt-3 text-[12px] sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-muted-foreground">Email</dt>
            <dd className="mt-0.5 truncate font-semibold">{user?.email || '—'}</dd>
          </div>
          <div>
            <dt className="font-semibold text-muted-foreground">Plan</dt>
            <dd className="mt-0.5 font-semibold">{isFreePlan(user) ? 'Free · watermark on' : 'Paid · no watermark'}</dd>
          </div>
        </dl>
      </section>

      <ProfileDetails />

      <SecuritySettings />

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-[13.5px] font-bold">Appearance</h2>
        <p className="mt-0.5 text-[11.5px] font-medium text-muted-foreground">Saved on this device and applied next time.</p>
        <div className="mt-3 flex gap-2">
          {[
            { key: 'light', label: 'Light', Icon: Sun },
            { key: 'dark', label: 'Dark', Icon: Moon },
          ].map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTheme(key)}
              aria-pressed={theme === key}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-[12px] font-bold transition',
                theme === key ? 'border-primary bg-accent text-primary' : 'border-border hover:bg-muted'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {isAdmin ? (
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Github className="h-4 w-4" />
            <h2 className="text-[13.5px] font-bold">Developer settings</h2>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold',
                pipeline?.configured ? 'bg-success/12 text-success' : 'bg-warning/12 text-warning'
              )}
            >
              {checking ? 'Checking…' : pipeline?.configured ? 'Connected' : 'Not connected'}
            </span>
            <button
              type="button"
              onClick={loadPipeline}
              disabled={checking}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[11px] font-bold transition hover:bg-muted disabled:opacity-60"
            >
              {checking ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
              Re-check
            </button>
          </div>
        </div>

        <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
          Builds are compiled by a GitHub Actions workflow in your template repository. When you press build, we dispatch the
          app config to <span className="font-semibold">{repoLabel || 'your repository'}</span>{' '}
          and the runner posts the finished binary back to the webhook below.
        </p>

        {pipeline?.configured && pipeline?.repo_accessible === false ? (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[11.5px] font-medium leading-relaxed text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            GitHub did not accept the token for {repoLabel}. Check that the token has repo access and has not expired.
          </p>
        ) : null}

        {pipeline?.configured && pipeline?.repo_accessible && pipeline?.can_dispatch === false ? (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[11.5px] font-medium leading-relaxed text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            The token can read {repoLabel} but is not allowed to start builds. Save a fine-grained GITHUB_TOKEN with
            Contents: Read and write on that repository.
          </p>
        ) : null}

        <ul className="mt-3">
          <SecretRow label="GITHUB_OWNER" state={pipeline?.owner ? 'set' : 'missing'} />
          <SecretRow label="GITHUB_REPO" state={pipeline?.repo ? 'set' : 'missing'} />
          <SecretRow label="GITHUB_TOKEN" state={pipeline?.token_set ? 'set' : 'missing'} />
          <SecretRow label="BUILD_WEBHOOK_SECRET" state={pipeline?.webhook_secret_set ? 'set' : 'missing'} />
        </ul>

        <div className="mt-4 rounded-xl bg-muted p-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Webhook URL</p>
          <div className="mt-1.5 flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate font-mono text-[10.5px] text-foreground">{webhookUrl}</code>
            <button
              type="button"
              onClick={copyWebhook}
              aria-label="Copy webhook URL"
              className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-border bg-card text-muted-foreground transition hover:text-foreground"
            >
              <Copy className="h-3 w-3" />
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            Do not add this as a GitHub webhook — builds never need one. The workflow reads this URL from the dispatch
            payload and posts the result back with the secret below.
          </p>
        </div>

        <div className="mt-3 rounded-xl border border-border p-3">
          <p className="text-[11.5px] font-bold">1. Repository secret</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
            On GitHub open <span className="font-semibold">{repoLabel || 'your repo'}</span> → Settings → Secrets and variables
            → Actions → New repository secret.
          </p>
          <code className="mt-2 block break-all rounded-md bg-muted px-2 py-1.5 font-mono text-[10.5px] text-foreground">
            WEBHOOK_SECRET = the BUILD_WEBHOOK_SECRET value you saved here
          </code>
        </div>

        <div className="mt-3 rounded-xl border border-border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11.5px] font-bold">2. Workflow file</p>
              <p className="mt-0.5 font-mono text-[10.5px] text-muted-foreground">.github/workflows/build.yml</p>
            </div>
            <button
              type="button"
              onClick={copyWorkflow}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-bold text-primary-foreground transition hover:brightness-110"
            >
              <Copy className="h-3 w-3" />
              Copy YAML
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            Replace the file’s current contents with this workflow. It compiles the wrapper, publishes the .apk to a public
            release and reports the download link back here.
          </p>
          {pipeline?.workflow_present ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted px-2.5 py-2">
              <p className="text-[11px] font-semibold leading-snug text-muted-foreground">
                {workflowReady
                  ? 'Workflow is up to date — local web origins, ZIP asset checks, SPA routing and versioned updates.'
                  : 'This workflow needs updating before ZIP builds can use the local web origin and routing checks.'}
              </p>
              {workflowReady ? null : (
                <button
                  type="button"
                  onClick={fixWorkflow}
                  disabled={fixing}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11px] font-bold transition hover:bg-muted disabled:opacity-60"
                >
                  {fixing ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                  Update workflow
                </button>
              )}
            </div>
          ) : null}

          <details className="mt-2">
            <summary className="cursor-pointer text-[11px] font-bold text-primary">View the YAML</summary>
            <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-muted p-2 font-mono text-[10px] leading-relaxed text-foreground">
              {currentWorkflow}
            </pre>
          </details>
        </div>

        <IosSigningSetup pipeline={pipeline} />

        {!pipeline?.configured && !checking ? (
          <p className="mt-3 rounded-xl bg-soft-1 px-3 py-2 text-[11.5px] font-medium leading-relaxed text-muted-foreground">
            Until the token and repository are set, a build will stop at step 4 and tell you what is missing — nothing is
            silently faked.
          </p>
        ) : null}
      </section>
      ) : null}
    </div>
  );
}