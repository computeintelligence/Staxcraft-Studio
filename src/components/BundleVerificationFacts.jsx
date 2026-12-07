export default function BundleVerificationFacts({ result }) {
  if (result?.state !== 'verified') return null;
  return (
    <dl className="mt-2 space-y-1 text-[11px] text-muted-foreground">
      {result.entry_title ? (
        <div><dt className="inline font-semibold">App that opens: </dt><dd className="inline">{result.entry_title}</dd></div>
      ) : null}
      <div><dt className="inline font-semibold">Local origin: </dt><dd className="inline break-all font-mono">{result.origin}</dd></div>
      <div>
        <dt className="inline font-semibold">Site URL for API calls: </dt>
        <dd className="inline break-all font-mono">{result.site_url || 'not set'}</dd>
      </div>
      <div>
        <dt className="inline font-semibold">Works offline: </dt>
        <dd className="inline">{result.offline_ready ? 'Bundled files ship inside the app' : 'Not confirmed for this run'}</dd>
      </div>
      <div>
        <dt className="inline font-semibold">Sync: </dt>
        <dd className="inline">{result.sync_enabled ? 'Queued changes sent to your sync service' : 'Offline only — no sync service set'}</dd>
      </div>
      <div><dt className="inline font-semibold">Routing: </dt><dd className="inline">{result.history_reload ? 'SPA fallback · history navigation and refresh passed' : 'Native routing defaults · not device-tested'}</dd></div>
      {result.assets_rewritten !== null ? <div><dt className="inline font-semibold">Asset paths corrected: </dt><dd className="inline">{result.assets_rewritten}</dd></div> : null}
    </dl>
  );
}