import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Blocks, Loader2, Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { createBuilderProject, slugify } from '@/lib/builderProjects';
import { BUILDER_TEMPLATES, DEFAULT_TEMPLATE_ID } from '@/lib/builderTemplates';
import PagePreview from '@/components/builder/PagePreview';
import BuilderProjectCard from '@/components/builder/BuilderProjectCard';
import { cn } from '@/lib/utils';

/** The "start from nothing" choice in the New app dialog. */
const BLANK_START_ID = 'blank';

export default function AppBuilder() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [templateId, setTemplateId] = useState(DEFAULT_TEMPLATE_ID);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const load = useCallback(async () => {
    const page = await base44.entities.BuilderProject.filter({}, { sort: '-updated_at', limit: 60 });
    setProjects(page.items);
    return page.items;
  }, []);

  useEffect(() => {
    load()
      .catch((error) => toast({ variant: 'destructive', title: 'Could not load your apps', description: error?.message }))
      .finally(() => setLoading(false));
  }, [load, toast]);

  useEffect(() => {
    return base44.entities.BuilderProject.subscribe(() => {
      load().catch(() => null);
    });
  }, [load]);

  const create = async () => {
    if (!name.trim()) return;
    setCreating(true);
    try {
      const blank = templateId === BLANK_START_ID;
      const project = await createBuilderProject({
        appName: name,
        userId: user?.id,
        template: blank ? null : BUILDER_TEMPLATES.find((template) => template.id === templateId),
        blank,
      });
      setOpen(false);
      setName('');
      setTemplateId(DEFAULT_TEMPLATE_ID);
      navigate(`/builder/${project.id}`);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Could not create the app', description: error?.message });
    } finally {
      setCreating(false);
    }
  };

  const remove = async () => {
    const target = pendingDelete;
    setPendingDelete(null);
    if (!target) return;
    try {
      await base44.entities.BuilderProject.delete(target.id);
      setProjects((previous) => previous.filter((item) => item.id !== target.id));
      toast({ title: 'App deleted', description: `${target.app_name} was removed.` });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Could not delete', description: error?.message });
    }
  };

  return (
    <div className="animate-fade-up space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title text-[26px] text-ink sm:text-[32px]">
            Visual app builder
          </h1>
          <p className="mt-1 max-w-2xl text-[12.5px] font-medium text-muted-foreground">
            Design a mobile-responsive screen in the browser, publish it to a live address, then compile Android and
            desktop installers from the same design.
          </p>
        </div>
        <Button type="button" onClick={() => setOpen(true)} className="rounded-xl">
          <Plus className="mr-1 h-4 w-4" /> New app
        </Button>
      </header>

      {loading ? (
        <div className="grid min-h-[220px] place-items-center rounded-[24px] border border-line bg-glass">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-line bg-glass/60 px-6 py-16 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Blocks className="h-6 w-6" />
          </span>
          <h2 className="mt-3 text-[15px] font-semibold text-ink">Design your first app screen</h2>
          <p className="mx-auto mt-1 max-w-sm text-[12px] leading-relaxed text-ink-3">
            Pick a polished template, drag in blocks, and publish when it looks right.
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[12px] font-bold text-primary-foreground"
          >
            <Plus className="h-3.5 w-3.5" /> Create an app
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <BuilderProjectCard key={project.id} project={project} onDelete={setPendingDelete} />
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>New app</DialogTitle>
            <DialogDescription>
              Name it, pick a starting point, and the address is generated for you. Everything stays editable.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              create();
            }}
          >
            <input
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="My shop"
              className="w-full rounded-xl border border-line bg-glass-2 px-3 py-2.5 text-[13px] text-ink outline-none focus:border-primary/50"
            />
            <p className="mt-2 text-[10.5px] text-ink-3">/site/{slugify(name)}</p>

            <div className="mt-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">Start from</span>
              <div className="slim-scroll mt-2 grid max-h-[270px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setTemplateId(BLANK_START_ID)}
                  aria-pressed={templateId === BLANK_START_ID}
                  className={cn(
                    'rounded-xl border p-1.5 text-left transition',
                    templateId === BLANK_START_ID
                      ? 'border-primary/60 bg-primary/[0.05] ring-1 ring-primary/30'
                      : 'border-line bg-glass hover:border-primary/30'
                  )}
                >
                  <span className="grid aspect-[4/3] place-items-center rounded-lg border border-dashed border-line bg-glass-2 text-ink-3">
                    <Plus className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <span className="mt-1.5 flex items-center gap-1 px-0.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-ink-3/50" />
                    <span className="truncate text-[10.5px] font-semibold text-ink">Blank page</span>
                  </span>
                  <span className="block truncate px-0.5 text-[9px] text-ink-3">Start from a clean slate</span>
                </button>
                {BUILDER_TEMPLATES.map((template) => (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => setTemplateId(template.id)}
                    aria-pressed={templateId === template.id}
                    className={cn(
                      'rounded-xl border p-1.5 text-left transition',
                      templateId === template.id
                        ? 'border-primary/60 bg-primary/[0.05] ring-1 ring-primary/30'
                        : 'border-line bg-glass hover:border-primary/30'
                    )}
                  >
                    <span className="block aspect-[4/3] overflow-hidden rounded-lg border border-line/60">
                      <PagePreview html={template.html} css={template.css} title={template.name} />
                    </span>
                    <span className="mt-1.5 flex items-center gap-1 px-0.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: template.accent }} />
                      <span className="truncate text-[10.5px] font-semibold text-ink">{template.name}</span>
                    </span>
                    <span className="block truncate px-0.5 text-[9px] text-ink-3">{template.tagline}</span>
                  </button>
                ))}
              </div>
            </div>

            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={creating || !name.trim()}>
                {creating ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <ArrowUpRight className="mr-1 h-4 w-4" />}
                Create and open
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(pendingDelete)} onOpenChange={(next) => !next && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {pendingDelete?.app_name}?</AlertDialogTitle>
            <AlertDialogDescription>
              The design, its published page and its build links are removed. Finished binaries already downloaded stay
              with you.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={remove} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete app
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
