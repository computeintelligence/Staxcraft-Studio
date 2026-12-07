import { WifiOff } from 'lucide-react';
import SourceOptions from '@/components/codebase/SourceOptions';
import ZipDropzone from '@/components/codebase/ZipDropzone';
import CompanionSource from '@/components/codebase/CompanionSource';
import GithubSource from '@/components/codebase/GithubSource';
import SupabaseConfig from '@/components/codebase/SupabaseConfig';
import IconTile from '@/components/IconTile';
import Field from '@/components/wizard/Field';

const inputClass =
  'h-10 w-full rounded-xl border border-input bg-card px-3 text-[13px] font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

export default function CodebaseSource({ form, errors, onChange, onPick, disabled }) {
  return (
    <div className="space-y-4">
      <SourceOptions value={form.source} onChange={(source) => onChange({ source })} disabled={disabled} />

      {form.source === 'zip' ? <ZipDropzone file={form.file} onPick={onPick} disabled={disabled} /> : null}
      {form.source === 'companion' ? <CompanionSource file={form.file} onPick={onPick} disabled={disabled} /> : null}
      {form.source === 'github' ? (
        <GithubSource
          repo={form.repo}
          branch={form.branch}
          onRepo={(repo) => onChange({ repo })}
          onBranch={(branch) => onChange({ branch })}
          disabled={disabled}
        />
      ) : null}

      {errors.source ? (
        <p className="text-[11.5px] font-semibold text-destructive" role="alert">
          {errors.source}
        </p>
      ) : null}
      {errors.file ? (
        <p className="text-[11.5px] font-semibold text-destructive" role="alert">
          {errors.file}
        </p>
      ) : null}

      <Field
        label="Original site URL (optional)"
        htmlFor="codebase-site-url"
        error={errors.site_url}
        hint="The live address your compiled app calls for API requests and sign-in. Leave it empty and the app stays entirely self-contained."
      >
        <input
          id="codebase-site-url"
          type="url"
          inputMode="url"
          value={form.site_url}
          onChange={(event) => onChange({ site_url: event.target.value })}
          placeholder="https://smartbooks.com"
          disabled={disabled}
          className={inputClass + (errors.site_url ? ' border-destructive' : '')}
          autoComplete="off"
        />
      </Field>

      <SupabaseConfig
        url={form.supabase_url}
        anonKey={form.supabase_key}
        onUrl={(supabase_url) => onChange({ supabase_url })}
        onKey={(supabase_key) => onChange({ supabase_key })}
        disabled={disabled}
      />
      {errors.database ? (
        <p className="text-[11.5px] font-semibold text-destructive" role="alert">
          {errors.database}
        </p>
      ) : null}

      <div className="space-y-2 rounded-xl border border-border bg-soft-2 px-3 py-3">
        <div className="flex items-start gap-2.5">
          <IconTile size="sm" className="h-7 w-7 rounded-[9px] [&_svg]:h-[14px] [&_svg]:w-[14px]">
            <WifiOff />
          </IconTile>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            <span className="font-bold text-foreground">Offline first, syncs when online.</span> Your files ship inside
            the binary, so the app opens and keeps working with no connection.
          </p>
        </div>
        <Field
          label="Sync service (optional)"
          htmlFor="codebase-sync-endpoint"
          hint="Offline changes are held on the device and sent here once the connection returns."
        >
          <input
            id="codebase-sync-endpoint"
            type="url"
            inputMode="url"
            value={form.sync_endpoint}
            onChange={(event) => onChange({ sync_endpoint: event.target.value })}
            placeholder="https://api.mysite.com/app-sync"
            disabled={disabled}
            className={inputClass}
          />
        </Field>
      </div>
    </div>
  );
}