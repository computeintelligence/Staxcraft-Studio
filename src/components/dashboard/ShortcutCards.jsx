import { Link } from 'react-router-dom';
import { Smartphone, Monitor, Code2, Globe } from 'lucide-react';

const CARDS = [
  { title: 'Mobile Apps', text: 'Android and iOS installers from your site', to: '/apps', icon: Smartphone },
  { title: 'Desktop Apps', text: 'Windows, macOS and Linux builds', to: '/desktop', icon: Monitor },
  { title: 'Code Compiler', text: 'Upload a codebase and compile it', to: '/codebase', icon: Code2 },
  { title: 'Website To App', text: 'Wrap a site as mobile, desktop or TV', to: '/app/new', icon: Globe },
];

export default function ShortcutCards() {
  return (
    <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 min-[1060px]:grid-cols-4">
      {CARDS.map(({ title, text, to, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          className="group relative min-h-[132px] overflow-hidden rounded-2xl border border-line bg-glass p-5 text-left shadow-[0_1px_0_rgba(255,255,255,0.5)_inset] backdrop-blur-[18px] transition-all duration-300 hover:-translate-y-[3px] hover:shadow-[0_1px_0_rgba(255,255,255,0.5)_inset,0_24px_50px_-28px_rgba(70,60,140,0.45)]"
        >
          <span className="mb-4 grid h-[38px] w-[38px] place-items-center rounded-full border border-line bg-glass-2 text-ink shadow-[0_6px_12px_-8px_rgba(40,30,90,0.5)]">
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </span>
          <h3 className="text-[16.5px] font-medium tracking-[-0.01em] text-ink">{title}</h3>
          <p className="mt-1.5 max-w-[78%] text-[11.5px] leading-snug text-ink-3">{text}</p>
          <Icon
            className="pointer-events-none absolute -bottom-3.5 -right-3.5 h-24 w-24 text-ink opacity-[0.07]"
            strokeWidth={1.2}
            aria-hidden="true"
          />
        </Link>
      ))}
    </div>
  );
}