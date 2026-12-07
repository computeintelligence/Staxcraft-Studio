import StatusPill from '@/components/StatusPill';

const SECRETS = [
  { name: 'IOS_CERTIFICATE_P12', hint: 'Base64 of your Apple signing certificate (.p12).' },
  { name: 'IOS_CERTIFICATE_PASSWORD', hint: 'The password chosen when the .p12 was exported.' },
  { name: 'IOS_PROVISIONING_PROFILE', hint: 'Base64 of the .mobileprovision for the app bundle id.' },
  { name: 'IOS_TEAM_ID', hint: 'Your 10-character Apple Developer Team ID.' },
];

function SecretState({ state }) {
  return (
    <StatusPill
      status={state === 'set' ? 'success' : state === 'missing' ? 'failed' : 'idle'}
      label={state === 'set' ? 'Set' : state === 'missing' ? 'Missing' : 'Hidden'}
    />
  );
}

/**
 * Apple refuses an unsigned app. The runner signs with a certificate and
 * provisioning profile kept in the repository's encrypted Actions secrets, so
 * this panel lists exactly what has to be there.
 */
export default function IosSigningSetup({ pipeline }) {
  const names = Array.isArray(pipeline?.ios_signing_secrets) ? pipeline.ios_signing_secrets : null;
  const stateOf = (name) => (names ? (names.includes(name) ? 'set' : 'missing') : 'unknown');
  const missingCount = names ? SECRETS.filter((secret) => !names.includes(secret.name)).length : null;
  const signed = Boolean(pipeline?.workflow_ios_signed);

  return (
    <div className="mt-3 rounded-xl border border-border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11.5px] font-bold">3. iOS signing</p>
        <StatusPill
          status={missingCount === null ? 'idle' : missingCount === 0 ? 'success' : 'failed'}
          label={missingCount === null ? 'Not checked' : missingCount === 0 ? 'Ready' : `${missingCount} missing`}
        />
      </div>

      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
        Apple only installs a signed app. Create a certificate and an App ID in the Apple Developer portal, then add these
        as encrypted Actions secrets on <span className="font-semibold">{pipeline?.repo_full_name || 'your repository'}</span>.
        The macOS runner imports them, signs the archive and publishes a .ipa — no key is ever stored in this app.
      </p>

      <ul className="mt-2 space-y-1.5">
        {SECRETS.map((secret) => (
          <li key={secret.name} className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[10.5px] font-semibold text-foreground">{secret.name}</p>
              <p className="text-[10.5px] leading-snug text-muted-foreground">{secret.hint}</p>
            </div>
            <SecretState state={stateOf(secret.name)} />
          </li>
        ))}
      </ul>

      <details className="mt-2">
        <summary className="cursor-pointer text-[11px] font-bold text-primary">How to get each value</summary>
        <div className="mt-2 space-y-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
          <p>
            <span className="font-semibold text-foreground">Certificate:</span> export the signing certificate from Keychain
            Access as a .p12 with a password, then base64 it:
          </p>
          <code className="block break-all rounded-md bg-muted px-2 py-1.5 font-mono text-[10px] text-foreground">
            base64 -i certificate.p12 | pbcopy
          </code>
          <p>
            <span className="font-semibold text-foreground">Profile:</span> download the provisioning profile whose App ID
            matches the app's bundle id, then base64 it the same way:
          </p>
          <code className="block break-all rounded-md bg-muted px-2 py-1.5 font-mono text-[10px] text-foreground">
            base64 -i profile.mobileprovision | pbcopy
          </code>
          <p>
            <span className="font-semibold text-foreground">Team ID</span> is shown next to your team name in the Apple
            Developer portal. Optionally set <span className="font-mono">IOS_EXPORT_METHOD</span> to{' '}
            <span className="font-mono">app-store-connect</span> or <span className="font-mono">ad-hoc</span>; it defaults
            to <span className="font-mono">development</span>.
          </p>
        </div>
      </details>

      <p className="mt-2 text-[10.5px] leading-relaxed text-muted-foreground">
        {signed
          ? 'The workflow already contains the signing job — add the secrets and build again.'
          : 'This workflow only reported the gap. It is replaced with the signed macOS job on your next iOS build, or with Update workflow above.'}
      </p>
    </div>
  );
}