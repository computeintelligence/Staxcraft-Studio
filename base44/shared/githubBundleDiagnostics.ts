import { githubHeaders } from './workflowTemplate.ts';

async function jobLog(api, token, jobId) {
  const response = await fetch(`${api}/actions/jobs/${jobId}/logs`, {
    headers: githubHeaders(token), signal: AbortSignal.timeout(15000),
  });
  return response.ok ? (await response.text()).slice(-800000) : '';
}

function marker(log, name) {
  // GitHub also prints the shell script. Accept executed output, not echoed source.
  const line = log.split('\n').map((item) => item.replace(/^\d{4}-\d{2}-\d{2}T\S+\s+/, ''))
    .find((item) => item.startsWith(name + ' '));
  if (!line) return null;
  try { return JSON.parse(line.slice(name.length + 1)); } catch { return null; }
}

export async function diagnoseBundle(config, build, kind) {
  const api = `https://api.github.com/repos/${config.owner}/${config.repo}`;
  const gh = async (path) => {
    const response = await fetch(api + path, { headers: githubHeaders(config.token), signal: AbortSignal.timeout(12000) });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`GitHub responded ${response.status}.`);
    return response.json();
  };
  const workflow = kind === 'desktop' ? 'desktop.yml' : 'build.yml';
  const runs = await gh(`/actions/workflows/${workflow}/runs?event=repository_dispatch&per_page=100`);
  const run = (runs?.workflow_runs || []).find((item) => String(item.display_title || '').includes(build.id));
  if (!run) return { state: 'unknown', message: 'No run with this build ID was found in the latest 100 runs. Older builds need rebuilding to record the new checks.' };
  const jobs = await gh(`/actions/runs/${run.id}/jobs?per_page=100`);
  // The TV build compiles in the same `android` job.
  const jobName = build.platform === 'android_tv' ? 'android' : build.platform;
  const job = (jobs?.jobs || []).find((item) => item.name === jobName && item.conclusion !== 'skipped');
  if (!job) return { state: 'running', run_id: run.id, message: 'Waiting for this platform’s compiler job.' };
  const steps = job.steps || [];
  const bundle = steps.find((step) => /codebase/i.test(step.name) && /bundle|unpack/i.test(step.name));
  const verification = steps.find((step) => step.name === 'Verify the local bundle server');
  const base = { run_id: run.id, platform: build.platform, run_url: run.html_url };
  if (!bundle || bundle.conclusion === 'skipped') return { ...base, state: 'missing', message: 'This run did not bundle the uploaded ZIP.' };
  if ((bundle.conclusion && bundle.conclusion !== 'success') || (verification?.conclusion && !['success', 'skipped'].includes(verification.conclusion))) {
    const log = await jobLog(api, config.token, job.id);
    const errors = log.split('\n').filter((line) => line.includes('::error::'));
    return { ...base, state: 'failed', message: errors.at(-1)?.replace(/.*::error::/, '').trim().slice(0, 500) || 'Bundle preparation or local-origin verification failed. Open the runner log for the failing check.' };
  }
  if (!bundle.conclusion || (verification && !verification.conclusion)) {
    return { ...base, state: 'running', message: 'The runner is preparing assets and checking the local web origin.' };
  }
  const log = await jobLog(api, config.token, job.id);
  const verified = marker(log, 'MYAPPS_LOCAL_ORIGIN_VERIFIED');
  const assets = marker(log, 'MYAPPS_ASSETS_NORMALIZED');
  const entry = marker(log, 'MYAPPS_APP_ENTRYPOINT');
  const runtimeConfig = marker(log, 'MYAPPS_RUNTIME_CONFIG');
  const count = log.match(/Bundled (\d+) files into the app/);
  if (verification?.conclusion !== 'success' || !verified || !entry) {
    return { ...base, state: 'bundled', files: count ? Number(count[1]) : null, message: 'Files were bundled, but an executed local-origin verification result is not available for this run.' };
  }
  const shipped = entry.title ? `“${entry.title}”` : 'your site';
  return {
    ...base, state: 'verified', files: count ? Number(count[1]) : verified.checked,
    origin: verified.origin, verification_level: verified.level,
    site_url: runtimeConfig?.siteUrl || '',
    spa_fallback: verified.spaFallback === true, history_reload: verified.historyReload === true,
    native_assets: verified.nativeAssets === true, assets_rewritten: assets?.rewritten ?? null,
    entry_title: entry.title || '', entry_assets: entry.assets ?? null,
    offline_ready: entry.offline === true, sync_enabled: entry.sync === true,
    message: (entry.sync
      ? `${shipped} opens from the files inside the app when there is no connection, and the changes it holds are sent to your sync service when a connection returns.`
      : `${shipped} opens from the files inside the app when there is no connection. No sync service was set, so changes stay on the device.`)
      + (runtimeConfig?.siteUrl
        ? ` API and sign-in calls can read ${runtimeConfig.siteUrl} from the app's runtime configuration.`
        : ''),
  };
}