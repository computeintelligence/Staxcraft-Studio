import React from 'react';
import { ShieldAlert } from 'lucide-react';
import IconTile from '@/components/IconTile';

const STEPS = [
  'Verify you are logged in with the correct account',
  'Contact the app administrator for access',
  'Try logging out and back in again',
];

const UserNotRegisteredError = () => {
  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-page p-[clamp(10px,2.4vw,28px)]">
      <div className="app-shell-bg absolute inset-[clamp(10px,2.4vw,28px)] overflow-hidden rounded-[32px]" aria-hidden="true">
        <span className="glass-orb orb-a" />
        <span className="glass-orb orb-b" />
      </div>

      <div className="relative w-full max-w-md rounded-[28px] border border-line bg-glass p-7 text-center shadow-[0_1px_0_rgba(255,255,255,0.6)_inset,0_30px_60px_-40px_rgba(70,60,140,0.4)] backdrop-blur-2xl">
        <IconTile size="lg" tone="warning" className="mx-auto">
          <ShieldAlert />
        </IconTile>
        <h1 className="mt-4 font-heading text-[24px] font-semibold tracking-[-0.02em] text-ink">Access restricted</h1>
        <p className="mt-2 text-[12.5px] leading-relaxed text-ink-2">
          You are not registered to use this application. Please contact the app administrator to request access.
        </p>
        <ul className="mt-5 space-y-2.5 rounded-[20px] border border-line bg-glass-2 p-4 text-left">
          {STEPS.map((step) => (
            <li key={step} className="flex gap-2.5 text-[11.5px] leading-snug text-ink-2">
              <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              {step}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default UserNotRegisteredError;