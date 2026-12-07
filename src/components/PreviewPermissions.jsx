import { ShieldCheck } from 'lucide-react';
import { permissionLabels } from '@/lib/appPermissions';

/** What the compiled app will ask the device for, shown under the live preview. */
export default function PreviewPermissions({ value = [] }) {
  const labels = permissionLabels(value);
  return (
    <div className="mt-3 rounded-xl border border-border bg-card px-3 py-2">
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        <ShieldCheck className="h-3 w-3" />
        Permissions
      </p>
      <p className="mt-1 text-[11.5px] font-medium leading-relaxed text-foreground">
        {labels.length ? labels.join(' · ') : 'None requested'}
      </p>
    </div>
  );
}
