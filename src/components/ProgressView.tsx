import { AppView, GenerationRun } from '../types/studio';
import { formatDuration, generateSampleRows } from '../utils/synthGenerator';

interface ProgressViewProps {
  run: GenerationRun;
  onOpenMobileMenu: () => void;
  onNavigate: (view: AppView) => void;
  onTogglePause: () => void;
  onCancelRun: () => void;
  onRestartRun: () => void;
}

export function ProgressView({
  run,
  onOpenMobileMenu,
  onNavigate,
  onTogglePause,
  onCancelRun,
  onRestartRun,
}: ProgressViewProps) {
  const sampleOffset = Math.max(0, run.currentCount - 3);
  const sampleRows = generateSampleRows(
    run,
    4,
    run.id === 'patient-records-v3' && run.currentCount === 31000 ? 30997 : sampleOffset
  );
  const headers = Object.keys(sampleRows[0] ?? {});

  const isCompleted = run.status === 'completed';
  const isPaused = run.status === 'paused';
  const isCancelled = run.status === 'cancelled';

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
            Generation progress
          </h1>
          <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums whitespace-nowrap shrink-0">
            {run.runLabel}
          </span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className="mx-auto w-full max-w-5xl flex flex-col gap-6">
          {/* Editorial Status Summary + Run Actions */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <p className="font-display text-display-body text-on-background max-w-prose text-pretty">
              Synthesizing {run.targetCount.toLocaleString()} {run.unitLabel} for {run.name}. Marginal distributions and temporal constraints are validated after each batch.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              {isCompleted || isCancelled ? (
                <>
                  <button
                    type="button"
                    onClick={onRestartRun}
                    className="px-3.5 py-1.5 rounded bg-surface text-on-surface border border-outline-variant hover:bg-surface-subtle transition-colors duration-state-change"
                  >
                    <span className="font-body text-label-md">Re-run synthesis</span>
                  </button>
                  {isCompleted && (
                    <button
                      type="button"
                      onClick={() => onNavigate('quality')}
                      className="px-3.5 py-1.5 rounded bg-primary text-on-primary hover:bg-terracotta-hover transition-colors duration-state-change"
                    >
                      <span className="font-body text-label-md">View quality report</span>
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onTogglePause}
                    className="px-3.5 py-1.5 rounded bg-surface text-on-surface border border-outline-variant hover:bg-surface-subtle transition-colors duration-state-change"
                  >
                    <span className="font-body text-label-md">
                      {isPaused ? 'Resume run' : 'Pause run'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onCancelRun}
                    className="px-3.5 py-1.5 rounded bg-surface text-error border border-outline-variant hover:bg-surface-subtle transition-colors duration-state-change"
                  >
                    <span className="font-body text-label-md">Cancel</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Primary Progress Card */}
          <section
            className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-5"
            aria-label="Active synthesis progress"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-body text-label-sm text-on-surface-variant">
                  {isCompleted
                    ? 'Synthesis complete'
                    : isPaused
                    ? 'Synthesis paused'
                    : isCancelled
                    ? 'Synthesis cancelled'
                    : 'Active synthesis'}
                </span>
                <h2 className="font-headline text-headline-md text-on-surface tabular-nums">
                  {run.currentCount.toLocaleString()} of {run.targetCount.toLocaleString()} {run.unitLabel} generated
                </h2>
              </div>
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {run.rowsPerSec.toLocaleString()} {run.unitLabel}/sec
                </span>
                <span
                  className={`font-headline text-headline-md tabular-nums ${
                    isCompleted ? 'text-success' : 'text-primary'
                  }`}
                >
                  {run.progress}%
                </span>
              </div>
            </div>

            <div
              className="w-full h-2.5 rounded-full bg-surface-subtle overflow-hidden"
              role="progressbar"
              aria-valuenow={run.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Dataset generation progress"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isCompleted ? 'bg-success' : isCancelled ? 'bg-outline' : 'bg-terracotta'
                }`}
                style={{ width: `${run.progress}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-outline-variant">
              <div className="flex flex-wrap items-center gap-6">
                <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                  Elapsed: {formatDuration(run.elapsedSec)}
                </span>
                <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                  Estimated remaining: {isCompleted ? '00:00' : `~${formatDuration(run.etaSec)}`}
                </span>
                <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                  Seed: {run.seed}
                </span>
              </div>
              <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums">
                Batch {run.batchCurrent} / {run.batchTotal}
              </span>
            </div>

            {/* Pipeline Stages Stepper */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded bg-surface-subtle border border-outline-variant flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-sm text-on-surface">1. Schema</span>
                  <span className="w-2 h-2 rounded-full bg-success" aria-label="Completed" />
                </div>
                <span className="font-caption text-caption text-on-surface-variant">
                  {run.schemaRows.length} fields validated
                </span>
              </div>

              <div className="p-3 rounded bg-surface-subtle border border-outline-variant flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-sm text-on-surface">2. Copula fit</span>
                  <span className="w-2 h-2 rounded-full bg-success" aria-label="Completed" />
                </div>
                <span className="font-caption text-caption text-on-surface-variant">
                  Fit R² = {(run.fidelity / 100).toFixed(2)}
                </span>
              </div>

              <div
                className={`p-3 rounded border flex flex-col gap-1 ${
                  isCompleted
                    ? 'bg-surface-subtle border-outline-variant'
                    : 'bg-surface border-terracotta'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-sm text-on-surface">3. Sampling</span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isCompleted ? 'bg-success' : 'bg-terracotta'
                    }`}
                    aria-label={isCompleted ? 'Completed' : 'In progress'}
                  />
                </div>
                <span
                  className={`font-caption text-caption tabular-nums ${
                    isCompleted ? 'text-on-surface-variant' : 'text-primary'
                  }`}
                >
                  {run.currentCount.toLocaleString()} / {run.targetCount.toLocaleString()} {run.unitLabel}
                </span>
              </div>

              <div className="p-3 rounded bg-surface-subtle border border-outline-variant flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span
                    className={`font-body text-label-sm ${
                      isCompleted ? 'text-on-surface' : 'text-on-surface-variant'
                    }`}
                  >
                    4. Privacy audit
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isCompleted ? 'bg-success' : 'bg-outline'
                    }`}
                    aria-label={isCompleted ? 'Completed' : 'Queued'}
                  />
                </div>
                <span className="font-caption text-caption text-on-surface-variant">
                  {isCompleted ? `Score ${run.privacy}% (Passed)` : `Queued after batch ${run.batchTotal}`}
                </span>
              </div>
            </div>
          </section>

          {/* Lower Two-Column Grid: Live Sample + Execution Log */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <section
              className="lg:col-span-7 bg-surface border border-outline-variant rounded-md p-4 flex flex-col gap-3"
              aria-label="Live synthesized rows"
            >
              <header className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Live sample stream
                </h2>
                <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                  Showing {run.unitLabel} {Math.max(1, run.currentCount - 3).toLocaleString()}–{Math.max(4, run.currentCount).toLocaleString()}
                </span>
              </header>

              <div className="overflow-x-auto border border-outline-variant rounded">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant bg-surface-subtle">
                      {headers.map((h) => (
                        <th key={h} scope="col" className="px-3 py-2">
                          <span className="font-body text-label-sm text-on-surface-variant">
                            {h}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {sampleRows.map((row, idx) => (
                      <tr key={idx}>
                        {headers.map((h, cIdx) => (
                          <td key={h} className="px-3 py-2">
                            <span
                              className={`font-mono text-mono-sm tabular-nums ${
                                cIdx >= 3 ? 'text-on-surface-variant' : 'text-on-surface'
                              }`}
                            >
                              {String(row[h])}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section
              className="lg:col-span-5 bg-surface border border-outline-variant rounded-md p-4 flex flex-col gap-3"
              aria-label="Execution log"
            >
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-on-surface">Execution log</h2>
                <span className="font-caption text-caption text-on-surface-variant">Worker #04</span>
              </header>

              <div className="flex-1 bg-surface-subtle border border-outline-variant rounded p-3 font-mono text-mono-sm text-on-surface-variant flex flex-col gap-2 tabular-nums max-h-56 overflow-y-auto">
                {run.logs.map((entry, idx) => (
                  <p key={`${entry.time}-${idx}`} className={entry.active ? 'text-primary' : ''}>
                    <span className="text-on-surface">[{entry.time}]</span> {entry.message}
                  </p>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
