import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import StepIndicator from '@/components/wizard/StepIndicator';
import StepAppType from '@/components/wizard/StepAppType';
import CodebaseSource from '@/components/codebase/steps/CodebaseSource';
import CodebaseBranding from '@/components/codebase/steps/CodebaseBranding';
import CodebasePlatforms from '@/components/codebase/steps/CodebasePlatforms';
import CodebaseReview from '@/components/codebase/steps/CodebaseReview';
import supabaseIssue from '@/lib/supabaseCredentials';
import githubInvoke from '@/lib/githubRepos';
import codebaseRequestError from '@/lib/codebaseRequestError';
import { MAX_ZIP_BYTES, formatBytes } from '@/lib/codebasePlatforms';
import { normalizeNavItems, navRouteProblem } from '@/lib/navItems';

const STEPS = ['App type', 'Source', 'Branding', 'Platforms', 'Review'];
const SITE_URL_RE = /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?::\d{2,5})?(\/\S*)?$/i;
const DEFAULT_PLATFORMS = { mobile: ['android'], desktop: ['windows'], tv: ['android_tv'] };

const EMPTY = {
  app_type: '',
  app_name: '',
  source: 'github',
  repo: '',
  branch: '',
  file: null,
  site_url: '',
  sync_endpoint: '',
  supabase_url: '',
  supabase_key: '',
  logo_url: '',
  splash_screen_url: '',
  desktop_splash_screen_url: '',
  tv_splash_screen_url: '',
  platforms: [],
  // A compiled app asks for notifications the first time it opens; the picker
  // on the platforms step adds or removes the rest.
  permissions: ['push'],
  nav_items: [{ label: 'Home', url: '', icon: 'home' }],
};

export default function CodebaseWizard({ onCompile }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [error, setError] = useState('');

  const patch = (values) => {
    setForm((prev) => ({ ...prev, ...values }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(values).forEach((key) => delete next[key]);
      return next;
    });
  };

  const chooseType = (appType) => {
    setForm((prev) => ({ ...prev, app_type: appType, platforms: DEFAULT_PLATFORMS[appType] || [] }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.app_type;
      delete next.platforms;
      return next;
    });
  };

  const togglePlatform = (key) =>
    setForm((prev) => ({
      ...prev,
      platforms: prev.platforms.includes(key)
        ? prev.platforms.filter((item) => item !== key)
        : [...prev.platforms, key],
    }));

  const pick = (picked) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next.file;
      delete next.source;
      return next;
    });
    if (picked && !/\.zip$/i.test(picked.name)) {
      setErrors((prev) => ({ ...prev, file: 'That file is not a .zip archive.' }));
      return;
    }
    if (picked && picked.size > MAX_ZIP_BYTES) {
      setErrors((prev) => ({
        ...prev,
        file: `That archive is ${formatBytes(picked.size)}. The limit is ${formatBytes(MAX_ZIP_BYTES)}.`,
      }));
      return;
    }
    setForm((prev) => ({ ...prev, file: picked }));
  };

  /** Only the current step's own rules, so earlier steps never block the way forward. */
  const checkStep = (index) => {
    const found = {};

    if (index === 0 && !form.app_type) {
      found.app_type = 'Choose what you are building.';
    }

    if (index === 1) {
      const site = form.site_url.trim();
      if (site && !SITE_URL_RE.test(site)) {
        found.site_url = 'Enter the full original site address, starting with https:// — for example https://smartbooks.com.';
      }
      const databaseIssue = supabaseIssue(form.supabase_url, form.supabase_key);
      if (databaseIssue) found.database = databaseIssue;
      if (form.source === 'github') {
        if (!form.repo) found.source = 'Choose the repository you want to compile.';
        else if (!form.branch) found.source = 'Choose the branch you want to compile.';
      } else if (!form.file) {
        found.source =
          form.source === 'companion'
            ? 'Attach the archive the companion created.'
            : 'Add the .zip archive of your built site.';
      }
    }

    if (index === 2) {
      const name = form.app_name.trim();
      if (name.length < 2) found.app_name = 'Give your app a name of at least 2 characters.';
      else if (name.length > 60) found.app_name = 'Keep the app name under 60 characters.';
    }

    if (index === 3) {
      if (form.platforms.length === 0) found.platforms = 'Choose at least one platform.';
      const badTab = (form.nav_items || []).find((item) => item.label?.trim() && navRouteProblem(item.url));
      if (badTab) found.nav_items = navRouteProblem(badTab.url);
    }

    return found;
  };

  const next = () => {
    const found = checkStep(step);
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }
    setError('');
    setStep((current) => Math.min(STEPS.length - 1, current + 1));
  };

  /** Everything a source needs to reach the runner as one downloadable archive. */
  const prepareSource = async () => {
    if (form.source === 'github') {
      setStage('Downloading the repository');
      const data = await githubInvoke('archive', { repo: form.repo, branch: form.branch });
      if (!data.zip_url) throw new Error('The repository archive link could not be created.');
      return { zip_url: data.zip_url, source_kind: 'github' };
    }
    setStage('Uploading the archive');
    // Public storage: the build runner downloads the archive without signing in.
    const { file_url } = await base44.integrations.Core.UploadPublicFile({
      file: form.file,
      bucket: 'source-archives',
    });
    return { zip_url: file_url, source_kind: form.source };
  };

  const submit = async () => {
    setError('');
    setBusy(true);
    try {
      const prepared = await prepareSource();
      setStage('Starting the compilers');
      await onCompile({
        app_name: form.app_name.trim(),
        ...prepared,
        logo_url: form.logo_url,
        splash_screen_url: form.app_type === 'mobile' ? form.splash_screen_url : '',
        desktop_splash_screen_url: form.app_type === 'desktop' ? form.desktop_splash_screen_url : '',
        tv_splash_screen_url: form.app_type === 'tv' ? form.tv_splash_screen_url : '',
        permissions: form.permissions,
        nav_items: normalizeNavItems(form.nav_items),
        mobile_platforms: form.app_type === 'mobile' ? form.platforms : [],
        tv_platforms: form.app_type === 'tv' ? ['android_tv'] : [],
        desktop_platforms: form.app_type === 'desktop' ? form.platforms : [],
        sync_endpoint: form.sync_endpoint.trim(),
        website_url: form.site_url.trim(),
        supabase_url: form.supabase_url.trim(),
        supabase_anon_key: form.supabase_key.trim(),
      });
      setForm(EMPTY);
      setErrors({});
      setStep(0);
    } catch (thrown) {
      setError(codebaseRequestError(thrown, 'The project could not be uploaded.'));
    } finally {
      setBusy(false);
      setStage('');
    }
  };

  const disabled = busy || Boolean(stage);

  return (
    <div className="min-w-0">
      <StepIndicator steps={STEPS} current={step} onSelect={setStep} />

      <div className="mt-4 rounded-[28px] border border-line bg-card p-5 sm:p-6">
        {step === 0 ? <StepAppType form={form} errors={errors} onChange={chooseType} /> : null}
        {step === 1 ? (
          <CodebaseSource form={form} errors={errors} onChange={patch} onPick={pick} disabled={disabled} />
        ) : null}
        {step === 2 ? <CodebaseBranding form={form} errors={errors} onChange={patch} /> : null}
        {step === 3 ? (
          <CodebasePlatforms form={form} errors={errors} onToggle={togglePlatform} onChange={patch} />
        ) : null}
        {step === 4 ? (
          <CodebaseReview
            form={form}
            busy={disabled}
            stage={stage}
            error={error}
            onCompile={submit}
            onBack={() => setStep(3)}
          />
        ) : null}

        {step < 4 ? (
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => setStep((current) => Math.max(0, current - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12.5px] font-bold text-muted-foreground transition hover:text-foreground disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={next}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-[12.5px] font-bold text-primary-foreground transition hover:brightness-110"
            >
              Continue
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}