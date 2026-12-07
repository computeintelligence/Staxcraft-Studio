import { useCallback, useEffect, useRef, useState } from 'react';
import { FileArchive, Loader2 } from 'lucide-react';
import IconTile from '@/components/IconTile';
import { base44 } from '@/api/base44Client';
import CodebaseWizard from '@/components/codebase/CodebaseWizard';
import ZipBuildProgress from '@/components/codebase/ZipBuildProgress';
import CodebaseProjectCard from '@/components/codebase/CodebaseProjectCard';
import { useToast } from '@/components/ui/use-toast';

const IN_FLIGHT = ['queued', 'building'];
const QUERY = { source_type: 'zip_codebase' };

const STEPS = [
  'Choose what you are building, then pick the repository or archive to compile.',
  'The runner compiles the project when needed, then bundles the site for every chosen platform.',
  'Each installer ships the files and your icon and splash screen, so the app works offline.',
];

export default function CodebaseCompiler() {
  const { toast } = useToast();
  const [builds, setBuilds] = useState([]);
  const [projectId, setProjectId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [projectCount, setProjectCount] = useState(0);
  const [nextCursor, setNextCursor] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [busy, setBusy] = useState(false);

  const buildsRef = useRef([]);
  useEffect(() => {
    buildsRef.current = builds;
  }, [builds]);

  const loadProjects = useCallback(async () => {
    const [page, count] = await Promise.all([
      base44.entities.Project.filter(QUERY, { sort: '-created_date', limit: 12 }),
      base44.entities.Project.count(QUERY),
    ]);
    setProjects(page.items);
    setProjectCount(count);
    setNextCursor(page.has_more ? page.next_cursor : null);
    return page.items;
  }, []);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const page = await base44.entities.Project.filter(QUERY, { sort: '-created_date', limit: 12, cursor: nextCursor });
      setProjects((previous) => [...previous, ...page.items]);
      setNextCursor(page.has_more ? page.next_cursor : null);
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadProjects().finally(() => setLoadingProjects(false));
  }, [loadProjects]);

  // The dashboard record changes as soon as a webhook lands.
  useEffect(() => {
    return base44.entities.Project.subscribe((event) => {
      if (!event?.data?.id || event.data.source_type !== 'zip_codebase') return;
      loadProjects();
    });
  }, [loadProjects]);

  // Live status for the builds started on this page.
  useEffect(() => {
    const patch = (event) => {
      if (!event?.data?.id) return;
      setBuilds((prev) =>
        prev.map((build) =>
          build.id === event.data.id
            ? {
                ...build,
                status: event.data.status,
                artifact_url: event.data.artifact_url || '',
                message: event.data.message || '',
              }
            : build
        )
      );
    };
    const mobile = base44.entities.Build.subscribe(patch);
    const desktop = base44.entities.DesktopBuild.subscribe(patch);
    return () => {
      mobile();
      desktop();
    };
  }, []);

  const active = builds.some((build) => IN_FLIGHT.includes(build.status));

  // Webhooks are the primary signal; polling covers a missed callback by
  // reconciling each running build with GitHub, then re-reading the records.
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(async () => {
      await Promise.all(
        buildsRef.current
          .filter((build) => IN_FLIGHT.includes(build.status))
          .map((build) =>
            base44.functions
              .invoke(build.kind === 'mobile' ? 'syncBuild' : 'desktopSync', { build_id: build.id })
              .catch(() => null)
          )
      );
      const next = await Promise.all(
        buildsRef.current.map(async (build) => {
          const entity = build.kind === 'mobile' ? base44.entities.Build : base44.entities.DesktopBuild;
          const record = await entity.get(build.id).catch(() => null);
          if (!record) return build;
          return {
            ...build,
            status: record.status,
            artifact_url: record.artifact_url || '',
            message: record.message || '',
          };
        })
      );
      setBuilds(next);
    }, 12000);
    return () => clearInterval(timer);
  }, [active]);

  useEffect(() => {
    if (!active && builds.length > 0) loadProjects();
  }, [active, builds.length, loadProjects]);

  const compile = async (request) => {
    setBusy(true);
    try {
      const response = await base44.functions.invoke('zipBuild', request);
      const data = response?.data || {};
      if (data.error) {
        toast({ variant: 'destructive', title: 'The compilers did not start', description: data.error });
      } else {
        toast({
          title: 'Compilation started',
          description: `${data.builds?.length || 1} build${data.builds?.length === 1 ? '' : 's'} will be ready shortly.`,
        });
      }
      setBuilds(data.builds || []);
      setProjectId(data.project_id || null);
      // A failed list refresh must never look like a failed compilation.
      await loadProjects().catch(() => null);
      if (data.error) throw new Error(data.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="animate-fade-up space-y-5">
      <header>
        <h1 className="page-title text-[26px] text-ink sm:text-[32px]">
          Code compiler
        </h1>
        <p className="mt-1 text-[12.5px] font-medium text-muted-foreground">
          Build straight from your GitHub repositories or a zip archive and get offline mobile, desktop or Android TV apps.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <CodebaseWizard onCompile={compile} />

        <section className="h-fit rounded-[24px] border border-line bg-glass p-5 backdrop-blur-[18px]">
          <IconTile size="sm">
            <FileArchive />
          </IconTile>
          <h2 className="mt-3 text-[13.5px] font-semibold text-ink">How codebase compilation works</h2>
          <ol className="mt-2 space-y-2">
            {STEPS.map((step, index) => (
              <li key={step} className="flex gap-2 text-[11.5px] leading-relaxed text-muted-foreground">
                <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-card text-[9.5px] font-bold text-primary">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-3 border-t border-border/70 pt-3 text-[11px] leading-relaxed text-muted-foreground">
            Root-absolute paths such as <span className="font-semibold">/assets/app.js</span> are rewritten to relative
            ones automatically, so the files load from inside the app.
          </p>
        </section>
      </div>

      <ZipBuildProgress builds={builds} projectId={projectId} />

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-[14px] font-semibold tracking-[-0.01em]">Codebase apps</h2>
          <span className="inline-flex items-center rounded-full border border-line bg-glass-2 px-2.5 py-1 text-[10.5px] font-semibold text-ink-3">
            {projectCount} total
          </span>
        </div>

        {loadingProjects ? (
          <div className="flex min-h-[140px] items-center justify-center rounded-[24px] border border-line bg-glass backdrop-blur-[18px]">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-line bg-glass/60 px-6 py-12 text-center backdrop-blur-[18px]">
            <h3 className="text-[14px] font-semibold tracking-[-0.01em]">No codebase builds yet</h3>
            <p className="mx-auto mt-1.5 max-w-sm text-[12px] leading-relaxed text-ink-3">
              Upload your first archive to compile an app that runs without a connection.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {projects.map((project) => (
              <CodebaseProjectCard key={project.id} project={project} />
            ))}
          </ul>
        )}
        {nextCursor ? (
          <button
            type="button"
            onClick={loadMore}
            disabled={loadingMore}
            className="glass-pill mt-3 px-4 py-2 text-[12px] font-semibold text-ink transition-colors duration-200 hover:text-primary disabled:opacity-60"
          >
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        ) : null}
      </section>

      {busy ? <span className="sr-only">Starting the compilers</span> : null}
    </div>
  );
}