import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import PhonePreview from '@/components/PhonePreview';
import DesktopPreview from '@/components/wizard/DesktopPreview';
import StepIndicator from '@/components/wizard/StepIndicator';
import StepAppType from '@/components/wizard/StepAppType';
import StepBasics from '@/components/wizard/StepBasics';
import StepBranding from '@/components/wizard/StepBranding';
import StepPlatforms from '@/components/wizard/StepPlatforms';
import ReviewStep from '@/components/wizard/ReviewStep';
import { buildPayload, validateApp, normalizeUrl } from '@/lib/validation';
import { defaultTargets, isComingSoon, targetsFor } from '@/lib/appTargets';
import { isFreePlan } from '@/lib/plan';
import { normalizePermissions, permissionSupported } from '@/lib/appPermissions';
import PreviewPermissions from '@/components/PreviewPermissions';
import { useAuth } from '@/lib/AuthContext';
import TvPreview from '@/components/tv/TvPreview';

const STEPS = ['App type', 'Basics', 'Branding', 'Platforms', 'Review'];
const STEP_FIELDS = [['app_type'], ['app_name', 'website_url', 'package_name'], ['theme_color'], ['platforms', 'nav_items'], []];

/** The dashboard composer hands its website address straight to the wizard. */
function urlFromQuery() {
  const value = new URLSearchParams(window.location.search).get('url') || '';
  return normalizeUrl(value);
}

const EMPTY_FORM = {
  app_type: '',
  app_name: '',
  website_url: '',
  package_name: '',
  theme_color: '#4F46E5',
  logo_url: '',
  splash_screen_url: '',
  desktop_splash_screen_url: '',
  tv_splash_screen_url: '',
  platforms: [],
  // A converted app asks for notifications the first time it opens; the picker
  // on the platforms step adds or removes the rest.
  permissions: ['push'],
  nav_items: [{ label: 'Home', url: '', icon: 'home' }],
};

export default function AppNew() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const watermark = isFreePlan(user);

  const [form, setForm] = useState(() => ({ ...EMPTY_FORM, website_url: urlFromQuery() }));
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(isEditing);
  const [busy, setBusy] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        const project = await base44.entities.Project.get(id);
        if (cancelled) return;
        const tvOnly = project.platforms?.length === 1 && project.platforms[0] === 'android_tv';
        setForm({
          app_type: tvOnly ? 'tv' : 'mobile',
          app_name: project.app_name || '',
          website_url: project.website_url || '',
          package_name: project.package_name || '',
          theme_color: project.theme_color || '#4F46E5',
          logo_url: project.logo_url || '',
          splash_screen_url: project.splash_screen_url || '',
          desktop_splash_screen_url: project.desktop_splash_screen_url || '',
          tv_splash_screen_url: project.tv_splash_screen_url || '',
          platforms: project.platforms?.length ? project.platforms : ['android'],
          permissions: normalizePermissions(project.permissions),
          nav_items: project.nav_items?.length ? project.nav_items : EMPTY_FORM.nav_items,
        });
      } catch (err) {
        if (!cancelled) setLoadError(err?.message || 'This app could not be loaded.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  const patch = (values) => {
    setForm((prev) => ({ ...prev, ...values }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(values).forEach((key) => delete next[key]);
      return next;
    });
  };

  // Each type resets only to its own targets.
  const chooseType = (appType) => {
    if (form.app_type === appType && form.platforms.every((key) => targetsFor(appType).some((target) => target.key === key))) return;
    setForm((prev) => {
      const platforms = defaultTargets(appType);
      // A capability the new platforms cannot grant is dropped with the old targets.
      const permissions = normalizePermissions(prev.permissions).filter((key) => permissionSupported(key, platforms));
      return { ...prev, app_type: appType, platforms, permissions };
    });
    setErrors((prev) => {
      const next = { ...prev };
      delete next.app_type;
      delete next.platforms;
      return next;
    });
  };

  const badStep = (nextErrors) => {
    const index = STEP_FIELDS.findIndex((fields) => fields.some((field) => nextErrors[field]));
    return index === -1 ? 0 : index;
  };

  const goNext = () => {
    const nextErrors = validateApp(form);
    if (STEP_FIELDS[step].some((field) => nextErrors[field])) {
      setErrors(nextErrors);
      return;
    }
    setStep((current) => Math.min(STEPS.length - 1, current + 1));
  };

  const persist = async () => {
    const payload = buildPayload(form);
    if (isEditing) return base44.entities.Project.update(id, payload);
    return base44.entities.Project.create(payload);
  };

  const handleSave = async () => {
    const nextErrors = validateApp(form);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setStep(badStep(nextErrors));
      return;
    }
    setBusy('save');
    try {
      await persist();
      toast({ title: isEditing ? 'App updated' : 'App created', description: 'Your configuration is saved.' });
      navigate('/apps');
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Could not save',
        description: err?.response?.data?.error || err?.message || 'Please try again.',
      });
    } finally {
      setBusy('');
    }
  };

  const handleBuild = async (platform) => {
    if (isComingSoon(platform)) {
      toast({ title: 'iOS builds are coming soon', description: 'Android and Android TV builds are ready today.' });
      return;
    }
    const nextErrors = validateApp(form);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setStep(badStep(nextErrors));
      return;
    }
    setBusy(platform);
    try {
      if (form.app_type === 'desktop') {
        const response = await base44.functions.invoke('desktopBuild', {
          app_name: form.app_name.trim(),
          target_url: form.website_url.trim(),
          platforms: [platform],
          permissions: form.permissions,
          logo_url: form.logo_url || '',
          splash_screen_url: form.desktop_splash_screen_url || form.splash_screen_url || '',
        });
        const data = response?.data || {};
        if (data.error) {
          toast({ variant: 'destructive', title: 'The compiler did not start', description: data.error });
          return;
        }
        toast({
          title: 'Desktop build started',
          description: `Your ${platform === 'macos' ? 'macOS' : 'Windows'} installer is being packaged on the runner.`,
        });
        navigate('/desktop');
        return;
      }

      const project = await persist();
      const response = await base44.functions.invoke('triggerBuild', { project_id: project.id, platform });
      const data = response?.data || {};
      if (data.build_id) {
        navigate(`/builds/${data.build_id}`);
        return;
      }
      toast({ variant: 'destructive', title: 'Build could not start', description: data.error || 'Please try again.' });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Build could not start',
        description: err?.response?.data?.error || err?.message || 'Please try again.',
      });
    } finally {
      setBusy('');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border p-8 text-center">
        <p className="text-[14px] font-bold">We could not open that app</p>
        <p className="mt-1 text-[12.5px] text-muted-foreground">{loadError}</p>
        <Link to="/apps" className="mt-4 inline-block text-[12.5px] font-bold text-primary hover:underline">
          Back to My Apps
        </Link>
      </div>
    );
  }

  const isDesktop = form.app_type === 'desktop';

  return (
    <div className="animate-fade-up space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            to={isEditing ? '/apps' : '/'}
            className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isEditing ? 'My Apps' : 'Dashboard'}
          </Link>
          <h1 className="mt-2 page-title text-[26px] text-ink sm:text-[32px]">
            {isEditing ? 'Edit app' : 'Website to app'}
          </h1>
          <p className="mt-1 text-[12.5px] font-medium text-muted-foreground">
            Choose mobile, desktop or Android TV, then brand it and pick where it should install.
          </p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <StepIndicator steps={STEPS} current={step} onSelect={setStep} />

          <div className="mt-4 rounded-[28px] border border-line bg-card p-5 sm:p-6">
            {step === 0 ? <StepAppType form={form} errors={errors} onChange={chooseType} /> : null}
            {step === 1 ? <StepBasics form={form} errors={errors} onChange={patch} /> : null}
            {step === 2 ? <StepBranding form={form} errors={errors} onChange={patch} /> : null}
            {step === 3 ? <StepPlatforms form={form} errors={errors} onChange={patch} /> : null}
            {step === 4 ? (
              <ReviewStep
                form={form}
                busy={busy}
                isEditing={isEditing}
                watermark={watermark}
                onSave={handleSave}
                onBuild={handleBuild}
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
                  onClick={goNext}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-[12.5px] font-bold text-primary-foreground transition hover:brightness-110"
                >
                  Continue
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <aside className="h-fit lg:sticky lg:top-6">
          {form.app_type === 'tv' ? (
            <TvPreview
              appName={form.app_name}
              websiteUrl={form.website_url}
              logoUrl={form.logo_url}
              watermark={watermark}
            />
          ) : isDesktop ? (
            <DesktopPreview
              appName={form.app_name}
              websiteUrl={form.website_url}
              logoUrl={form.logo_url}
              watermark={watermark}
            />
          ) : (
            <PhonePreview
              appName={form.app_name}
              websiteUrl={form.website_url}
              themeColor={form.theme_color}
              logoUrl={form.logo_url}
              navItems={form.nav_items}
              watermark={watermark}
            />
          )}
          <PreviewPermissions value={form.permissions} />
        </aside>
      </div>
    </div>
  );
}