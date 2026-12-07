import { useState } from 'react';
import BundleDiagnostics from '@/components/BundleDiagnostics';

export default function DesktopBundleDiagnostics({ build }) {
  const [open, setOpen] = useState(false);
  if (build.build_type !== 'zip') return null;
  return (
    <details className="mt-3" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="cursor-pointer text-[11px] font-bold text-primary">Check ZIP bundle and local loading</summary>
      {open ? <BundleDiagnostics build={build} kind="desktop" /> : null}
    </details>
  );
}