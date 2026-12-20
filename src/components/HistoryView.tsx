import { useState } from 'react';
import { AppView, HistoryEvent, HistoryEventType } from '../types/studio';

interface HistoryViewProps {
  events: HistoryEvent[];
  onOpenMobileMenu: () => void;
  onNavigateRun: (runId: string, view: AppView) => void;
}

const DOT_COLOR: Record<HistoryEvent['dotColor'], string> = {
  terracotta: 'bg-terracotta',
  'chart-slate': 'bg-chart-slate',
  success: 'bg-success',
  'chart-teal': 'bg-chart-teal',
};

export function HistoryView({ events, onOpenMobileMenu, onNavigateRun }: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | HistoryEventType>('all');

  const query = search.trim().toLowerCase();
  const filtered = events.filter((ev) => {
    const matchesType = typeFilter === 'all' || ev.type === typeFilter;
    const matchesQuery =
      !query ||
      `${ev.title} ${ev.description} ${ev.runLabel} ${ev.tags.join(' ')}`
        .toLowerCase()
        .includes(query);
    return matchesType && matchesQuery;
  });

  const dayGroups = Array.from(new Set(filtered.map((e) => e.dayGroup)));

  return (
    <main className="flex-1 min-w-0 min-h-screen flex flex-col bg-background">
      {/* Top Context Header */}
      <header className="h-14 px-4 sm:px-8 border-b border-outline-variant flex items-center justify-between shrink-0 bg-background gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          </button>
          <h1 className="font-headline text-headline-sm text-on-surface">History</h1>
          <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums whitespace-nowrap shrink-0">
            {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-body text-label-sm text-on-surface-variant px-3 py-1.5 rounded bg-surface border border-outline-variant whitespace-nowrap">
            Last 7 days
          </span>
        </div>
      </header>

      {/* Timeline Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className="mx-auto w-full max-w-4xl flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <p className="font-display text-display-body text-on-background max-w-prose text-pretty">
              Chronological audit trail of schema proposals, generation runs, privacy evaluations, and exports across your workspace.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="relative w-full sm:w-72">
                <svg
                  className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by run, event, or actor..."
                  aria-label="Filter history events"
                  className="w-full pl-9 pr-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta transition-colors"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by event type">
                {(
                  [
                    ['all', 'All events'],
                    ['generation', 'Generation'],
                    ['schema', 'Schema edits'],
                    ['privacy', 'Privacy checks'],
                    ['export', 'Exports'],
                  ] as const
                ).map(([val, label]) => {
                  const selected = typeFilter === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setTypeFilter(val)}
                      className={`px-3 py-1.5 rounded-full text-label-sm font-body transition-colors whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-surface text-on-surface border border-terracotta'
                          : 'bg-surface-subtle text-on-surface-variant border border-outline-variant hover:bg-surface-hover hover:text-on-surface'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {dayGroups.length === 0 ? (
            <div className="bg-surface border border-outline-variant rounded-md p-10 text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                No history events match your current filters.
              </p>
            </div>
          ) : (
            dayGroups.map((group) => (
              <section key={group} className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="font-body text-label-sm text-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                    {group}
                  </h2>
                  <div className="h-px flex-1 bg-outline-variant" />
                </div>

                <div className="relative pl-6 border-l border-outline-variant flex flex-col gap-3 ml-2">
                  {filtered
                    .filter((ev) => ev.dayGroup === group)
                    .map((ev) => (
                      <article
                        key={ev.id}
                        className="relative bg-surface border border-outline-variant rounded-md p-4 flex flex-col gap-2.5"
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full ring-4 ring-background absolute -left-[29px] top-5 ${DOT_COLOR[ev.dotColor]}`}
                          aria-hidden="true"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums shrink-0">
                              {ev.time}
                            </span>
                            <h3 className="font-headline text-headline-sm text-on-surface truncate">
                              {ev.title}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums whitespace-nowrap shrink-0">
                              {ev.runLabel}
                            </span>
                            {ev.statusPill && (
                              <span
                                className={`font-body text-label-sm px-2.5 py-0.5 rounded-full border whitespace-nowrap shrink-0 tabular-nums ${
                                  ev.statusTone === 'terracotta'
                                    ? 'text-on-surface bg-terracotta-soft border-terracotta/30'
                                    : 'text-success bg-surface-subtle border-outline-variant'
                                }`}
                              >
                                {ev.statusPill}
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="font-body text-body-md text-on-surface-variant text-pretty">
                          {ev.description}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {ev.tags.map((tag) => (
                              <span
                                key={tag}
                                className="font-caption text-caption text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          {ev.actionLabel && ev.targetView && (
                            <button
                              type="button"
                              onClick={() => onNavigateRun(ev.runId, ev.targetView!)}
                              className={`font-body text-label-sm hover:underline whitespace-nowrap shrink-0 ${
                                ev.targetView === 'progress' || ev.targetView === 'quality' || ev.actionLabel.includes('contact')
                                  ? 'text-primary'
                                  : 'text-on-surface-variant hover:text-on-surface'
                              }`}
                            >
                              {ev.actionLabel}
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
