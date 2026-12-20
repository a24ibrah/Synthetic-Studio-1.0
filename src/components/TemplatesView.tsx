import { useState } from 'react';
import { Modality, TemplateItem } from '../types/studio';

interface TemplatesViewProps {
  templates: TemplateItem[];
  onOpenMobileMenu: () => void;
  onUseTemplate: (template: TemplateItem) => void;
}

export function TemplatesView({
  templates,
  onOpenMobileMenu,
  onUseTemplate,
}: TemplatesViewProps) {
  const [filter, setFilter] = useState<'all' | Modality>('all');
  const filtered = templates.filter((t) => filter === 'all' || t.modality === filter);

  return (
    <main className="flex-1 min-w-0 min-h-screen flex flex-col bg-background">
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
          <h1 className="font-headline text-headline-sm text-on-surface">Templates</h1>
          <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums whitespace-nowrap">
            {filtered.length} starter schemas
          </span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className="mx-auto w-full max-w-5xl flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="font-display text-display-body text-on-background max-w-prose text-pretty">
              Start from a pre-calibrated schema and constraint set. Each template opens directly in the workspace chat so you can adjust distributions in plain language.
            </p>

            <div className="flex flex-wrap items-center gap-2 shrink-0" role="group" aria-label="Filter templates by modality">
              {(['all', 'tabular', 'time-series', 'image'] as const).map((mod) => {
                const selected = filter === mod;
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
                    onClick={() => setFilter(mod)}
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {filtered.map((tpl) => (
              <article
                key={tpl.id}
                className="h-full bg-surface border border-outline-variant rounded-md p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant capitalize">
                      {tpl.modality}
                    </span>
                    <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                      {tpl.volumeLabel}
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-sm text-on-surface">{tpl.title}</h2>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {tpl.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-xs text-on-surface-variant">
                    {tpl.metaLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUseTemplate(tpl)}
                    className="shrink-0 whitespace-nowrap px-3 py-1.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change"
                  >
                    <span className="font-body text-label-sm">Use template</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
