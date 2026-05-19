import type { ReactNode } from 'react';
import {
  ClipboardListIcon,
  LayoutGridIcon,
  LifeBuoyIcon,
  LogOutIcon,
  ShieldIcon,
} from './icons';
import { SessionBanner } from './SessionBanner';

export type AppView = 'dashboard' | 'new' | 'audit';
type SidebarNav = 'overview' | 'audit';

interface LayoutProps {
  children: ReactNode;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

function sidebarActive(currentView: AppView, nav: SidebarNav): boolean {
  if (nav === 'audit') return currentView === 'audit';
  return currentView === 'dashboard' || currentView === 'new';
}

export function Layout({ children, currentView, onNavigate }: LayoutProps) {
  const navItemClass = (nav: SidebarNav) =>
    `flex min-h-[44px] w-full items-center gap-3 rounded-sentinel-lg px-3 text-sm font-medium transition-colors ${
      sidebarActive(currentView, nav)
        ? 'bg-halcyon-secondary-container text-halcyon-primary'
        : 'text-halcyon-neutral hover:bg-halcyon-surface-container-low hover:text-halcyon-text'
    }`;

  return (
    <div className="flex h-screen overflow-hidden bg-halcyon-background">
      <aside className="flex h-full w-60 shrink-0 flex-col overflow-hidden border-r border-halcyon-border/60 bg-halcyon-card">
        <div className="border-b border-halcyon-border/40 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-sentinel-lg bg-halcyon-primary-container text-white">
              <ShieldIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-wide text-halcyon-primary">SENTINEL</p>
              <p className="text-xs text-halcyon-text-muted">Risk Intelligence</p>
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3 py-4" aria-label="Primary">
          <button type="button" className={navItemClass('overview')} onClick={() => onNavigate('dashboard')}>
            <LayoutGridIcon className="h-5 w-5 shrink-0 opacity-80" />
            Overview
          </button>
          <button type="button" className={navItemClass('audit')} onClick={() => onNavigate('audit')}>
            <ClipboardListIcon className="h-5 w-5 shrink-0 opacity-80" />
            Audit Log
          </button>
        </nav>

        <div className="mt-auto border-t border-halcyon-border/40 px-3 py-4">
          <button
            type="button"
            className="flex min-h-[44px] w-full items-center gap-3 rounded-sentinel-lg px-3 text-sm text-halcyon-neutral hover:bg-halcyon-surface-container-low hover:text-halcyon-text"
          >
            <LifeBuoyIcon className="h-5 w-5 shrink-0 opacity-70" />
            Support
          </button>
          <button
            type="button"
            className="flex min-h-[44px] w-full items-center gap-3 rounded-sentinel-lg px-3 text-sm text-halcyon-neutral hover:bg-halcyon-surface-container-low hover:text-halcyon-text"
          >
            <LogOutIcon className="h-5 w-5 shrink-0 opacity-70" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header className="shrink-0 border-b border-halcyon-border/60 bg-halcyon-card">
          <div className="flex min-h-[72px] items-center justify-between gap-4 px-6 py-4">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-halcyon-text">
                Halcyon Capital Partners
              </h1>
              <p className="text-sm text-halcyon-text-muted">SENTINEL Onboarding</p>
            </div>
            <SessionBanner />
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto max-w-sentinel">{children}</div>
        </main>
      </div>
    </div>
  );
}
