import { useState, useRef, useEffect } from 'react';
import { AppView, GenerationRun } from '../types/studio';

interface SidebarProps {
  activeView: AppView;
  activeRunId: string;
  isNewDraft: boolean;
  runs: GenerationRun[];
  usagePct: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (view: AppView) => void;
  onSelectRun: (runId: string) => void;
  onNewGeneration: () => void;
  onResetWorkspace: () => void;
}

export function Sidebar({
  activeView,
  activeRunId,
  isNewDraft,
  runs,
  usagePct,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onSelectRun,
  onNewGeneration,
  onResetWorkspace,
}: SidebarProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const recentRuns = runs.filter((r) => r.inSidebarRecent).slice(0, 5);
  const isProjectsSection =
    activeView === 'projects' ||
    activeView === 'workspace' ||
    activeView === 'progress' ||
    activeView === 'quality' ||
    activeView === 'export';

  const navItemClass = (active: boolean) =>
    active
      ? 'flex items-center gap-2.5 px-2.5 py-2 rounded bg-surface text-on-surface border border-outline-variant transition-colors duration-state-change whitespace-nowrap shrink-0'
      : 'flex items-center gap-2.5 px-2.5 py-2 rounded text-on-surface-variant hover:bg-surface-hover hover:text-on-surface border border-transparent transition-colors duration-state-change whitespace-nowrap shrink-0';

  const handleNav = (view: AppView) => {
    onNavigate(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <aside
      aria-label="Primary navigation"
      className="shrink-0 bg-surface-sidebar border-r border-outline-variant h-screen sticky top-0 flex flex-col justify-between p-4 select-none"
      style={{ width: '260px' }}
    >
      <div className="flex flex-col gap-5 min-h-0 overflow-y-auto">
        {/* Logo & App Name */}
        <div className="flex items-center justify-between px-1.5 pt-0.5">
          <button
            type="button"
            onClick={() => handleNav('landing')}
            title="Return to Synthetic Studio overview"
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta rounded"
          >
            <div
              className="w-7 h-7 rounded bg-surface border border-outline-variant flex items-center justify-center text-terracotta shrink-0"
              aria-hidden="true"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 16c2.5-6 5.5-6 8 0s5.5 6 8 0" />
                <path d="M4 8c2.5 6 5.5 6 8 0s5.5-6 8 0" />
              </svg>
            </div>
            <span className="font-headline text-headline-sm text-on-surface tracking-tight whitespace-nowrap">
              Synthetic Studio
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            className="lg:hidden p-1 rounded text-on-surface-variant hover:bg-surface-hover hover:text-on-surface"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Primary Action: New generation */}
        <button
          type="button"
          data-tour="sidebar-new"
          onClick={() => {
            onNewGeneration();
            onCloseMobile();
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded bg-surface text-on-surface border border-outline-variant hover:bg-surface-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta whitespace-nowrap shrink-0"
        >
          <svg
            className="w-4 h-4 text-terracotta shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span className="font-body text-label-md">New generation</span>
        </button>

        {/* Primary Navigation */}
        <nav aria-label="Workspace sections" data-tour="sidebar-nav" className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => handleNav('projects')}
            aria-current={activeView === 'projects' ? 'page' : undefined}
            className={navItemClass(isProjectsSection && activeView === 'projects')}
          >
            <svg
              className={`w-4 h-4 shrink-0 ${activeView === 'projects' ? 'text-terracotta' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
            </svg>
            <span className="font-body text-label-md">Projects</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('history')}
            aria-current={activeView === 'history' ? 'page' : undefined}
            className={navItemClass(activeView === 'history')}
          >
            <svg
              className={`w-4 h-4 shrink-0 ${activeView === 'history' ? 'text-terracotta' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <span className="font-body text-label-md">History</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('datasets')}
            aria-current={activeView === 'datasets' ? 'page' : undefined}
            className={navItemClass(activeView === 'datasets')}
          >
            <svg
              className={`w-4 h-4 shrink-0 ${activeView === 'datasets' ? 'text-terracotta' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <ellipse cx="12" cy="6" rx="8" ry="3" />
              <path d="M4 6v6c0 1.66 3.58 3 8 3s8-1.34 8-3V6" />
              <path d="M4 12v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" />
            </svg>
            <span className="font-body text-label-md">Datasets</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('templates')}
            aria-current={activeView === 'templates' ? 'page' : undefined}
            className={navItemClass(activeView === 'templates')}
          >
            <svg
              className={`w-4 h-4 shrink-0 ${activeView === 'templates' ? 'text-terracotta' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="4" y="4" width="7" height="7" rx="1.5" />
              <rect x="13" y="4" width="7" height="7" rx="1.5" />
              <rect x="4" y="13" width="7" height="7" rx="1.5" />
              <rect x="13" y="13" width="7" height="7" rx="1.5" />
            </svg>
            <span className="font-body text-label-md">Templates</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('manual')}
            aria-current={activeView === 'manual' ? 'page' : undefined}
            className={navItemClass(activeView === 'manual')}
          >
            <svg
              className={`w-4 h-4 shrink-0 ${activeView === 'manual' ? 'text-terracotta' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              <path d="M8 7h8M8 11h6" />
            </svg>
            <span className="font-body text-label-md">User manual</span>
          </button>
        </nav>

        {/* Recent Runs */}
        <div className="pt-3 border-t border-outline-variant flex flex-col gap-2">
          <span className="px-2.5 font-body text-label-sm text-on-surface-variant">Recent runs</span>
          <ul className="flex flex-col gap-1" aria-label="Recent generation runs">
            {recentRuns.map((run) => {
              const isSelected =
                !isNewDraft &&
                run.id === activeRunId &&
                (activeView === 'workspace' ||
                  activeView === 'progress' ||
                  activeView === 'quality' ||
                  activeView === 'export');

              return (
                <li key={run.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectRun(run.id);
                      onCloseMobile();
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded flex items-center justify-between gap-2 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
                      isSelected
                        ? 'bg-surface-hover text-on-surface'
                        : 'text-on-surface-variant hover:bg-surface-hover hover:text-on-surface'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-terracotta shrink-0" aria-hidden="true" />
                      )}
                      <span className="font-body text-body-md truncate">{run.name}</span>
                    </span>
                    <span className="font-caption text-caption text-on-surface-variant tabular-nums shrink-0">
                      {run.status === 'active' ? 'Now' : run.shortAge}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Bottom: API & usage + Account */}
      <div className="pt-3 border-t border-outline-variant flex flex-col gap-2 relative" ref={profileRef}>
        <button
          type="button"
          onClick={() => handleNav('api-usage')}
          aria-current={activeView === 'api-usage' ? 'page' : undefined}
          className={`flex items-center justify-between px-2.5 py-2 rounded transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
            activeView === 'api-usage'
              ? 'bg-surface text-on-surface border border-outline-variant'
              : 'text-on-surface-variant hover:bg-surface-hover hover:text-on-surface border border-transparent'
          }`}
        >
          <span className="flex items-center gap-2.5 whitespace-nowrap">
            <svg
              className={`w-4 h-4 shrink-0 ${activeView === 'api-usage' ? 'text-terracotta' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 17l6-6-6-6M12 19h8" />
            </svg>
            <span className="font-body text-label-md">API and usage</span>
          </span>
          <span className="font-caption text-caption text-on-surface-variant tabular-nums">
            {usagePct}%
          </span>
        </button>

        {profileOpen && (
          <div className="absolute bottom-14 left-0 right-0 bg-surface border border-outline-variant rounded-md p-2 flex flex-col gap-1 shadow-sm z-30">
            <div className="px-2.5 py-1.5 border-b border-outline-variant">
              <p className="font-body text-label-md text-on-surface">Maya Lin</p>
              <p className="font-caption text-caption text-on-surface-variant">maya.lin@mlresearch.io</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                handleNav('landing');
              }}
              className="w-full text-left px-2.5 py-1.5 rounded text-body-md text-on-surface hover:bg-surface-subtle transition-colors"
            >
              Product overview
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                handleNav('api-usage');
              }}
              className="w-full text-left px-2.5 py-1.5 rounded text-body-md text-on-surface hover:bg-surface-subtle transition-colors"
            >
              Manage API keys
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                onResetWorkspace();
              }}
              className="w-full text-left px-2.5 py-1.5 rounded text-body-md text-error hover:bg-surface-subtle transition-colors"
            >
              Reset sample data
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setProfileOpen((v) => !v)}
          className="flex items-center gap-2.5 px-2.5 py-1.5 rounded hover:bg-surface-hover transition-colors duration-state-change text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
        >
          <div className="w-7 h-7 rounded-full bg-surface border border-outline-variant flex items-center justify-center shrink-0">
            <span className="font-body text-label-sm text-on-surface">ML</span>
          </div>
          <div className="min-w-0 flex flex-col">
            <span className="font-body text-label-md text-on-surface truncate">Maya Lin</span>
            <span className="font-caption text-caption text-on-surface-variant truncate">ML Research</span>
          </div>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:block shrink-0">{sidebarContent}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-on-background/30 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
