import { useEffect, useState } from 'react';
import moment from 'moment';
import { Hammer, Smartphone } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import Hero from '@/components/dashboard/Hero';
import RecentApps from '@/components/dashboard/RecentApps';
import BuildHistoryTable from '@/components/dashboard/BuildHistoryTable';
import PlanCard from '@/components/dashboard/PlanCard';
import UsageOverview from '@/components/dashboard/UsageOverview';
import MiniStatCard from '@/components/dashboard/MiniStatCard';
import PipelineCard from '@/components/dashboard/PipelineCard';
import { nativePlatformLabel } from '@/lib/platformLabel';

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [builds, setBuilds] = useState([]);
  const [completed, setCompleted] = useState(0);
  const [pipeline, setPipeline] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [projectPage, buildPage, completedCount] = await Promise.all([
        base44.entities.Project.filter({}, { sort: '-created_date', limit: 50 }),
        base44.entities.Build.filter({}, { sort: '-created_date', limit: 4 }),
        base44.entities.Build.count({ status: 'success' }),
      ]);
      if (cancelled) return;
      setProjects(projectPage.items);
      setBuilds(buildPage.items);
      setCompleted(completedCount);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // The build pipeline is a developer control; only the admin account sees it.
  useEffect(() => {
    if (!isAdmin) {
      setPipeline(null);
      return undefined;
    }
    let cancelled = false;
    base44.functions
      .invoke('pipelineStatus', {})
      .then((res) => {
        if (!cancelled) setPipeline(res?.data || null);
      })
      .catch(() => {
        if (!cancelled) setPipeline(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const firstName = user?.full_name ? user.full_name.split(' ')[0] : 'there';
  const rows = builds.map((build) => ({
    id: build.id,
    appName: build.app_name || 'Untitled app',
    platform: build.platform,
    status: build.status,
    date: moment(build.created_date).format('D MMM'),
    target: nativePlatformLabel(build.platform),
  }));

  return (
    <div className="fade-up space-y-5">
      <Hero />

      <div className="grid items-start gap-5 min-[880px]:grid-cols-[minmax(0,1fr)_232px] min-[880px]:gap-6 min-[1240px]:grid-cols-[minmax(0,1fr)_292px]">
        <div className="min-w-0 space-y-6">
          <RecentApps projects={projects} loading={loading} />
          <BuildHistoryTable rows={rows} loading={loading} />
        </div>

        <aside className="grid min-w-0 grid-cols-1 gap-4 min-[560px]:grid-cols-2 min-[880px]:grid-cols-1">
          <PlanCard user={user} />
          <UsageOverview
            completed={completed}
            apps={projects.length}
            lastActivity={builds[0]?.created_date}
            loading={loading}
            user={user}
          />
          <div className="grid grid-cols-2 gap-4">
            <MiniStatCard icon={Smartphone} label="Active apps" value={projects.length} loading={loading} />
            <MiniStatCard icon={Hammer} label="Completed builds" value={completed} loading={loading} />
          </div>
          {isAdmin ? <PipelineCard pipeline={pipeline} /> : null}
        </aside>
      </div>
    </div>
  );
}
