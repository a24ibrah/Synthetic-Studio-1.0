import { useState } from 'react';
import { GenerationRun, Modality } from '../types/studio';

interface DatasetsViewProps {
  runs: GenerationRun[];
  onOpenMobileMenu: () => void;
  onSelectRun: (runId: string) => void;
}

export function DatasetsView({ runs, onOpenMobileMenu, onSelectRun }: DatasetsViewProps) {
  const [search, setSearch] = useState('');
  const [modalityFilter, setModalityFilter] = useState<'all' | Modality>('all');

  const query = search.trim().toLowerCase();
  const filtered = runs.filter((run) => {
    const matchesMod = modalityFilter === 'all' || run.modality === modalityFilter;
    const matchesQuery =
      !query ||
      `${run.name} ${run.runLabel} ${run.modality} ${run.summary}`.toLowerCase().includes(query);
    return matchesMod && matchesQuery;
  });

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
          <h1 className="font-headline text-headline-sm text-on-surface">Datasets</h1>
          <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums whitespace-nowrap">
            {filtered.length} runs
          </span>
        </div>
      </header>

      {/* Library Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className="mx-auto w-full max-w-5xl flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <p className="font-display text-display-body text-on-background max-w-prose text-pretty">
              Browse generated datasets and inspect previous synthesis runs. Every dataset retains its seed, constraint spec, and fidelity evaluation.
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
                <label htmlFor="dataset-search" className="sr-only">
                  Search datasets or run IDs
                </label>
                <input
                  id="dataset-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search datasets or runs..."
                  className="w-full pl-9 pr-3 py-1.5 rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-outline focus:ring-0 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by modality">
                {(['all', 'tabular', 'time-series', 'image'] as const).map((mod) => {
                  const selected = modalityFilter === mod;
                  const label =
                    mod === 'all'
                      ? 'All'
                      : mod === 'tabular'
                      ? 'Tabular'
                      : mod === 'time-series'
                      ? 'Time-series'
                      : 'Image';
                  return (
                    <button
                      key={mod}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setModalityFilter(mod)}
                      className={`px-3 py-1.5 rounded-full transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-surface text-on-surface border border-terracotta'
                          : 'bg-surface text-on-surface-variant border border-outline-variant hover:bg-surface-subtle hover:text-on-surface'
                      }`}
                    >
                      <span className="font-body text-label-sm">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="w-full overflow-x-auto border border-outline-variant rounded-md bg-surface">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-subtle">
                  <th scope="col" className="px-4 py-3">
                    <span className="font-body text-label-sm text-on-surface-variant">Dataset</span>
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="font-body text-label-sm text-on-surface-variant">Run</span>
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="font-body text-label-sm text-on-surface-variant">Modality</span>
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="font-body text-label-sm text-on-surface-variant">Volume</span>
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="font-body text-label-sm text-on-surface-variant">Fidelity / Privacy</span>
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="font-body text-label-sm text-on-surface-variant">Created</span>
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    <span className="font-body text-label-sm text-on-surface-variant">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center">
                      <p className="font-body text-body-md text-on-surface-variant">
                        No datasets match your current filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((run) => (
                    <tr
                      key={run.id}
                      className="hover:bg-surface-subtle transition-colors duration-state-change"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-body text-label-md text-on-surface">
                            {run.name}
                          </span>
                          <span className="font-caption text-caption text-on-surface-variant">
                            {run.summary}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums whitespace-nowrap">
                          {run.runLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-body text-label-sm text-on-surface capitalize">
                          {run.modality}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap">
                          {run.volumeLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              run.status === 'active' ? 'bg-terracotta' : 'bg-success'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                            {run.fidelity}% · {run.privacy}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-caption text-caption text-on-surface-variant whitespace-nowrap">
                          {run.status === 'active' ? `Running (${run.progress}%)` : run.createdLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectRun(run.id)}
                          className="px-3 py-1 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-hover transition-colors duration-state-change"
                        >
                          <span className="font-body text-label-sm">
                            {run.status === 'active' ? 'Open' : 'Inspect'}
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
