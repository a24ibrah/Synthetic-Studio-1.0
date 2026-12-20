import { useState } from 'react';
import { Modality, StudioProject } from '../types/studio';

interface ProjectsViewProps {
  projects: StudioProject[];
  onOpenMobileMenu: () => void;
  onOpenProject: (project: StudioProject) => void;
  onCreateProject: (name: string, modality: Modality, description: string, badge: string) => void;
}

const DOT_BG: Record<StudioProject['dotColor'], string> = {
  terracotta: 'bg-terracotta',
  'chart-teal': 'bg-chart-teal',
  'chart-slate': 'bg-chart-slate',
  success: 'bg-success',
};

export function ProjectsView({
  projects,
  onOpenMobileMenu,
  onOpenProject,
  onCreateProject,
}: ProjectsViewProps) {
  const [search, setSearch] = useState('');
  const [modalityFilter, setModalityFilter] = useState<'all' | Modality>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newModality, setNewModality] = useState<Modality>('tabular');
  const [newDesc, setNewDesc] = useState('');
  const [newBadge, setNewBadge] = useState('ε = 1.0');

  const query = search.trim().toLowerCase();
  const filtered = projects.filter((p) => {
    const matchesMod = modalityFilter === 'all' || p.modality === modalityFilter;
    const matchesQuery =
      !query ||
      `${p.name} ${p.description} ${p.modality} ${p.latestRunLabel} ${p.badgeText}`
        .toLowerCase()
        .includes(query);
    return matchesMod && matchesQuery;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateProject(
      newName.trim(),
      newModality,
      newDesc.trim() || 'Synthetic data pipeline with automated privacy and fidelity checks.',
      newBadge.trim() || 'Draft spec'
    );
    setNewName('');
    setNewDesc('');
    setNewBadge('ε = 1.0');
    setModalOpen(false);
  };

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
          <h1 className="font-headline text-headline-sm text-on-surface">Projects</h1>
          <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums whitespace-nowrap shrink-0">
            {filtered.length} active
          </span>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-3.5 py-1.5 rounded bg-primary hover:bg-terracotta-hover text-on-primary text-label-sm font-body transition-colors whitespace-nowrap shrink-0"
        >
          + New project
        </button>
      </header>

      {/* Projects Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className="mx-auto w-full max-w-5xl flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <p className="font-display text-display-body text-on-background max-w-prose text-pretty">
              Organize synthetic data pipelines by domain, privacy policy, and target model. Each project groups versioned runs, shared schemas, and evaluation baselines.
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
                  placeholder="Search projects..."
                  aria-label="Search projects"
                  className="w-full pl-9 pr-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta transition-colors"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects by modality">
                {(['all', 'tabular', 'time-series', 'image'] as const).map((mod) => {
                  const selected = modalityFilter === mod;
                  const label =
                    mod === 'all'
                      ? 'All projects'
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

          {filtered.length === 0 ? (
            <div className="bg-surface border border-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-3">
              <p className="font-headline text-headline-sm text-on-surface">No matching projects</p>
              <p className="font-body text-body-md text-on-surface-variant">
                Adjust your search or modality filter to see available projects.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setModalityFilter('all');
                }}
                className="px-3.5 py-1.5 rounded bg-surface border border-outline-variant text-label-sm text-on-surface hover:bg-surface-subtle"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filtered.map((proj) => (
                <article
                  key={proj.id}
                  className="bg-surface border border-outline-variant rounded-md p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${DOT_BG[proj.dotColor]}`}
                            aria-hidden="true"
                          />
                          <h2 className="font-headline text-headline-sm text-on-surface truncate">
                            {proj.name}
                          </h2>
                        </div>
                        <span className="font-caption text-caption text-on-surface-variant">
                          {proj.latestRunLabel}
                        </span>
                      </div>
                      <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant whitespace-nowrap shrink-0 capitalize">
                        {proj.modality}
                      </span>
                    </div>

                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      {proj.description}
                    </p>

                    <div className="grid grid-cols-3 gap-3 p-3 rounded bg-surface-subtle border border-outline-variant">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-caption text-caption text-on-surface-variant">Runs</span>
                        <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                          {proj.runsCount}
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-caption text-caption text-on-surface-variant">Fidelity</span>
                        <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                          {proj.fidelity}%
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-caption text-caption text-on-surface-variant">Privacy</span>
                        <span className="font-mono text-mono-sm text-success tabular-nums">
                          {proj.privacy}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-caption text-caption text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant">
                        {proj.badgeText}
                      </span>
                      <span className="font-caption text-caption text-on-surface-variant">
                        {proj.updatedLabel}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenProject(proj)}
                      className="font-body text-label-sm text-primary hover:underline whitespace-nowrap shrink-0"
                    >
                      {proj.actionLabel}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Project Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-background/40 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-outline-variant rounded-md max-w-md w-full p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">New project</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface text-label-md"
              >
                Close
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="proj-name" className="font-body text-label-sm text-on-surface">
                Project name
              </label>
              <input
                id="proj-name"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Genomics Cohort Lab"
                className="px-3 py-2 rounded border border-outline-variant bg-surface text-body-md text-on-surface focus:outline-none focus:border-terracotta"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="proj-mod" className="font-body text-label-sm text-on-surface">
                  Modality
                </label>
                <select
                  id="proj-mod"
                  value={newModality}
                  onChange={(e) => setNewModality(e.target.value as Modality)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface text-body-md text-on-surface focus:outline-none focus:border-terracotta"
                >
                  <option value="tabular">Tabular</option>
                  <option value="time-series">Time-series</option>
                  <option value="image">Image</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="proj-badge" className="font-body text-label-sm text-on-surface">
                  Policy badge
                </label>
                <input
                  id="proj-badge"
                  value={newBadge}
                  onChange={(e) => setNewBadge(e.target.value)}
                  placeholder="ε = 1.0"
                  className="px-3 py-2 rounded border border-outline-variant bg-surface text-body-md text-on-surface focus:outline-none focus:border-terracotta"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="proj-desc" className="font-body text-label-sm text-on-surface">
                Description
              </label>
              <textarea
                id="proj-desc"
                rows={3}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Describe target schema, privacy goals, and model use case..."
                className="px-3 py-2 rounded border border-outline-variant bg-surface text-body-md text-on-surface focus:outline-none focus:border-terracotta resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-3.5 py-1.5 rounded bg-surface border border-outline-variant text-label-md text-on-surface hover:bg-surface-subtle"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-terracotta-hover text-label-md"
              >
                Create project
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
