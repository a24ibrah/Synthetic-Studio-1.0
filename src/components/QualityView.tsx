import { AppView, GenerationRun } from '../types/studio';
import { buildAuditJson, triggerFileDownload } from '../utils/synthGenerator';

interface QualityViewProps {
  run: GenerationRun;
  onOpenMobileMenu: () => void;
  onNavigate: (view: AppView) => void;
  onToast: (message: string) => void;
}

export function QualityView({
  run,
  onOpenMobileMenu,
  onNavigate,
  onToast,
}: QualityViewProps) {
  const handleExportAudit = () => {
    triggerFileDownload(
      `${run.slug}_quality_audit.json`,
      buildAuditJson(run),
      'application/json;charset=utf-8'
    );
    onToast(`Exported ${run.slug}_quality_audit.json`);
  };

  const maxPct = Math.max(
    30,
    ...run.distributionBins.flatMap((b) => [b.realPct, b.synthPct])
  );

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
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span className="font-body text-label-md">Workspace</span>
          </button>
          <span className="text-outline" aria-hidden="true">/</span>
          <h1 className="font-headline text-headline-sm text-on-surface truncate">
            Quality &amp; Privacy Report
          </h1>
          <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums whitespace-nowrap shrink-0">
            {run.runLabel}
          </span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className="mx-auto w-full max-w-5xl flex flex-col gap-6">
          {/* Editorial Summary */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <p className="font-display text-display-body text-on-background max-w-prose text-pretty">
              {run.qualitySummary}
            </p>
            <button
              type="button"
              onClick={handleExportAudit}
              className="px-3.5 py-1.5 rounded bg-primary text-on-primary hover:bg-terracotta-hover transition-colors duration-state-change shrink-0"
            >
              <span className="font-body text-label-md">Export audit JSON</span>
            </button>
          </div>

          {/* Top 3 Summary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-surface border border-outline-variant rounded-md p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-body text-label-md text-on-surface-variant">
                  Overall fidelity
                </span>
                <span className="w-2 h-2 rounded-full bg-success" aria-label="Passed" />
              </div>
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {run.fidelity}%
              </p>
              <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                {run.ksAvgLabel}
              </span>
            </div>

            <div className="bg-surface border border-outline-variant rounded-md p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-body text-label-md text-on-surface-variant">
                  Privacy score
                </span>
                <span className="w-2 h-2 rounded-full bg-success" aria-label="Passed" />
              </div>
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {run.privacy}%
              </p>
              <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                {run.dcrLabel}
              </span>
            </div>

            <div className="bg-surface border border-outline-variant rounded-md p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-body text-label-md text-on-surface-variant">
                  Constraint validity
                </span>
                <span className="w-2 h-2 rounded-full bg-success" aria-label="Passed" />
              </div>
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {run.constraintValidity}%
              </p>
              <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                {run.validSummaryLabel}
              </span>
            </div>
          </div>

          {/* Two-Column Grid: Distribution Comparison + Privacy Checks */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <section
              className="lg:col-span-7 bg-surface border border-outline-variant rounded-md p-4 flex flex-col gap-3"
              aria-label="Distribution comparison"
            >
              <header className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {run.distributionTitle}
                </h2>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-chart-slate" aria-hidden="true" />
                    <span className="font-caption text-caption text-on-surface-variant">Real</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-chart-teal" aria-hidden="true" />
                    <span className="font-caption text-caption text-on-surface-variant">
                      Synthetic
                    </span>
                  </span>
                </div>
              </header>

              <div className="w-full pt-2">
                <svg
                  viewBox="0 0 460 170"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Grouped bar chart comparing real and synthetic distributions"
                >
                  <line x1="36" y1="16" x2="450" y2="16" stroke="#E6E3DC" strokeWidth="1" />
                  <line x1="36" y1="56" x2="450" y2="56" stroke="#E6E3DC" strokeWidth="1" />
                  <line x1="36" y1="96" x2="450" y2="96" stroke="#E6E3DC" strokeWidth="1" />
                  <line x1="36" y1="136" x2="450" y2="136" stroke="#E6E3DC" strokeWidth="1" />

                  <text x="4" y="20" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">
                    {Math.round(maxPct)}%
                  </text>
                  <text x="4" y="60" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">
                    {Math.round(maxPct * 0.66)}%
                  </text>
                  <text x="4" y="100" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">
                    {Math.round(maxPct * 0.33)}%
                  </text>
                  <text x="10" y="140" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">
                    0%
                  </text>

                  {run.distributionBins.map((bin, idx) => {
                    const baseX = 64 + idx * 80;
                    const realH = Math.round((bin.realPct / maxPct) * 120);
                    const synthH = Math.round((bin.synthPct / maxPct) * 120);
                    return (
                      <g key={bin.label}>
                        <rect
                          x={baseX}
                          y={136 - realH}
                          width="18"
                          height={realH}
                          rx="3"
                          fill="#5B6B79"
                        />
                        <rect
                          x={baseX + 22}
                          y={136 - synthH}
                          width="18"
                          height={synthH}
                          rx="3"
                          fill="#2E7D7B"
                        />
                        <text
                          x={baseX + 20}
                          y="156"
                          textAnchor="middle"
                          fill="#66635B"
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="10"
                        >
                          {bin.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>

            <section
              className="lg:col-span-5 bg-surface border border-outline-variant rounded-md p-4 flex flex-col gap-3"
              aria-label="Privacy checks"
            >
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Privacy &amp; leakage checks
                </h2>
                <span className="font-caption text-caption text-success">All passed</span>
              </header>

              <dl className="divide-y divide-outline-variant">
                {run.privacyChecks.map((check) => (
                  <div key={check.label} className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="font-body text-body-md text-on-surface-variant">
                      {check.label}
                    </dt>
                    <dd className="font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap">
                      {check.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          {/* Column-by-Column Fidelity Table */}
          <section
            className="bg-surface border border-outline-variant rounded-md overflow-hidden"
            aria-label="Column fidelity breakdown"
          >
            <header className="px-4 py-3 border-b border-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Column-level fidelity
              </h2>
              <span className="font-caption text-caption text-on-surface-variant">
                {run.columnFidelity.length} columns evaluated
              </span>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-subtle">
                    <th scope="col" className="px-4 py-2.5">
                      <span className="font-body text-label-sm text-on-surface-variant">Column</span>
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      <span className="font-body text-label-sm text-on-surface-variant">Metric</span>
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      <span className="font-body text-label-sm text-on-surface-variant">Score</span>
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      <span className="font-body text-label-sm text-on-surface-variant">
                        Correlation drift
                      </span>
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-right">
                      <span className="font-body text-label-sm text-on-surface-variant">Status</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {run.columnFidelity.map((col) => (
                    <tr key={col.column}>
                      <td className="px-4 py-2.5">
                        <span className="font-mono text-mono-sm text-on-surface">{col.column}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="font-body text-body-md text-on-surface-variant">
                          {col.metric}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                          {col.score.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                          {col.drift.toFixed(3)}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <span className="font-body text-label-sm text-success">{col.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
