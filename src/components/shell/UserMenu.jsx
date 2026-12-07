import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Settings, CreditCard, LogOut } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/lib/AuthContext';

export default function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const name = user?.full_name || 'Your workspace';
  const email = user?.email || '';
  const initial = name.trim().charAt(0).toUpperCase() || 'A';
  const avatarUrl = user?.avatar_url || '';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account menu"
          className="flex items-center gap-2 rounded-full p-0.5 pr-0.5 transition-colors hover:bg-surface-2 sm:pr-2"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-white/90 shadow-[0_6px_14px_-8px_rgba(20,15,60,0.5)] dark:ring-white/10"
            />
          ) : (
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(140deg,#7c6bff,#5a49dd)] text-[13px] font-semibold text-white ring-2 ring-white/90 shadow-[0_6px_14px_-8px_rgba(20,15,60,0.5)] dark:ring-white/10">
              {initial}
            </span>
          )}
          <span className="hidden min-w-0 text-left leading-tight lg:block">
            <span className="block max-w-[120px] truncate text-[12.5px] font-medium text-ink">{name}</span>
          </span>
          <ChevronDown className="hidden h-4 w-4 shrink-0 text-ink-3 lg:block" strokeWidth={1.7} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[220px] rounded-[20px] border-surface-line bg-popover p-1.5">
        <div className="px-2.5 py-2">
          <p className="truncate text-[12.5px] font-semibold text-ink">{name}</p>
          {email ? <p className="truncate text-[11px] text-ink-3">{email}</p> : null}
        </div>
        <DropdownMenuSeparator className="bg-surface-line" />
        <DropdownMenuItem asChild className="rounded-xl text-[12.5px]">
          <Link to="/settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" strokeWidth={1.7} />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="rounded-xl text-[12.5px]">
          <Link to="/pricing" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" strokeWidth={1.7} />
            Plans
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-surface-line" />
        <DropdownMenuItem
          className="rounded-xl text-[12.5px]"
          onSelect={async () => {
            await logout();
            navigate('/login', { replace: true });
          }}
        >
          <LogOut className="h-4 w-4" strokeWidth={1.7} />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
