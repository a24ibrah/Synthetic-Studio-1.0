import React, { useState, useRef, useEffect } from 'react';
import {
  AppView,
  GenerationRun,
  InspectorTab,
  Modality,
  SampleImageItem,
  SchemaRow,
} from '../types/studio';
import {
  buildSpecYaml,
  exportDatasetSample,
  formatDuration,
  generateSampleRows,
} from '../utils/synthGenerator';

interface WorkspaceViewProps {
  run: GenerationRun;
  isNewDraft: boolean;
  inspectorTab: InspectorTab;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  onChangeInspectorTab: (tab: InspectorTab) => void;
  onOpenMobileMenu: () => void;
  onNavigate: (view: AppView) => void;
  onSubmitPrompt: (text: string, modality: Modality, attachment?: string) => void;
  onQuickAction: (action: string) => void;
  onApproveSchema: () => void;
  onSaveSchemaRows: (rows: SchemaRow[]) => void;
  onUpdateSpecItem: (key: string, value: string) => void;
  onToast: (message: string) => void;
  onSwitchModalityRun: (modality: Modality) => void;
  onStartTour: () => void;
}

export function WorkspaceView({
  run,
  isNewDraft,
  inspectorTab,
  inspectorOpen,
  onToggleInspector,
  onChangeInspectorTab,
  onOpenMobileMenu,
  onNavigate,
  onSubmitPrompt,
  onQuickAction,
  onApproveSchema,
  onSaveSchemaRows,
  onUpdateSpecItem,
  onToast,
  onSwitchModalityRun,
  onStartTour,
}: WorkspaceViewProps) {
  const [prompt, setPrompt] = useState('');
  const [composerModality, setComposerModality] = useState<Modality>(run.modality);
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const [editingSchema, setEditingSchema] = useState(false);
  const [draftSchemaRows, setDraftSchemaRows] = useState<SchemaRow[]>(run.schemaRows);
  const [editingSpecKey, setEditingSpecKey] = useState<string | null>(null);
  const [editingSpecValue, setEditingSpecValue] = useState('');
  const [chartZoom, setChartZoom] = useState(1);
  const [lightboxImg, setLightboxImg] = useState<SampleImageItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setComposerModality(run.modality);
    setDraftSchemaRows(run.schemaRows);
    setEditingSchema(false);
    setEditingSpecKey(null);
    setChartZoom(1);
  }, [run.id, run.modality, run.schemaRows]);

  useEffect(() => {
    if (!isNewDraft) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [run.messages.length, isNewDraft]);

  const handleFormSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed) return;
    onSubmitPrompt(trimmed, composerModality, attachedFile ?? undefined);
    setPrompt('');
    setAttachedFile(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedFile(file.name);
    onToast(`Attached ${file.name}`);
    e.target.value = '';
  };

  const handleCopyYaml = async () => {
    try {
      await navigator.clipboard.writeText(buildSpecYaml(run));
      onToast('Copied YAML specification');
    } catch {
      onToast('Ready to copy YAML specification');
    }
  };

  const handleModalitySwitch = (mod: Modality) => {
    setComposerModality(mod);
    if (!isNewDraft && mod !== run.modality) {
      onSwitchModalityRun(mod);
    }
  };

  const previewRows = generateSampleRows(run, 4, run.modality === 'tabular' ? 30997 : 0);

  return (
    <div className="flex-1 min-w-0 min-h-screen flex bg-background">
      {/* Center Conversation Column */}
      <main className="flex-1 min-w-0 h-screen flex flex-col bg-background">
        {/* Top Context Header */}
        <header className="h-14 px-4 sm:px-6 border-b border-outline-variant flex items-center justify-between shrink-0 bg-background gap-3">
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
            <h1 className="font-headline text-headline-sm text-on-surface truncate">
              {isNewDraft ? 'New generation' : run.name}
            </h1>
            {!isNewDraft && (
              <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums whitespace-nowrap shrink-0">
                {run.runLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0" data-tour="workspace-header-actions">
            <button
              type="button"
              onClick={onStartTour}
              title="Launch interactive annotated UI tour"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-surface border border-outline-variant text-label-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-subtle transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
            >
              <svg
                className="w-3.5 h-3.5 text-terracotta shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
              <span>Guide me</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('manual')}
              title="Open annotated User Manual"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-surface border border-outline-variant text-label-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-subtle transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
            >
              <span>User manual</span>
            </button>
            {!isNewDraft && (
              <button
                type="button"
                onClick={onToggleInspector}
                aria-label="Toggle workspace panel"
                aria-expanded={inspectorOpen}
                title={inspectorOpen ? 'Collapse workspace panel' : 'Expand workspace panel'}
                className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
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
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <path d="M15 4v16" />
                </svg>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Conversation Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
          {isNewDraft ? (
            <div className="mx-auto w-full h-full flex flex-col items-center justify-center gap-6 py-12" style={{ maxWidth: '640px' }}>
              <div className="text-center flex flex-col gap-2">
                <h2 className="font-display text-2xl text-on-background">
                  What dataset would you like to synthesize?
                </h2>
                <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-md mx-auto">
                  Describe columns, correlations, temporal drift, or visual styles in plain language. You can inspect and refine every constraint before running.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                {[
                  {
                    modality: 'tabular' as Modality,
                    title: 'Clinical EHR cohort',
                    prompt: 'Generate 25,000 synthetic patient records with correlated age, ICD-10 diagnosis codes, and blood pressure',
                  },
                  {
                    modality: 'time-series' as Modality,
                    title: 'Turbine telemetry',
                    prompt: 'Generate 60,000 1Hz multivariate sensor timesteps with diurnal drift and 4% bearing-fault bursts',
                  },
                  {
                    modality: 'image' as Modality,
                    title: 'Product catalog',
                    prompt: 'Generate 4,000 studio-lit ceramic and glass product photos on warm off-white backdrops at 512x512',
                  },
                ].map((starter) => (
                  <button
                    key={starter.title}
                    type="button"
                    onClick={() => {
                      setComposerModality(starter.modality);
                      setPrompt(starter.prompt);
                    }}
                    className="text-left p-4 rounded-md bg-surface border border-outline-variant hover:border-terracotta transition-colors flex flex-col gap-1.5"
                  >
                    <span className="font-mono text-mono-xs text-on-surface-variant capitalize">
                      {starter.modality}
                    </span>
                    <span className="font-headline text-headline-sm text-on-surface">
                      {starter.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full flex flex-col gap-6" style={{ maxWidth: '720px' }}>
              {run.messages.map((msg, idx) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="bg-surface border border-outline-variant rounded-md px-4 py-3 max-w-xl">
                      <p className="font-body text-body-md text-on-surface text-pretty">
                        {msg.text}
                      </p>
                      {msg.attachment && (
                        <p className="mt-2 pt-2 border-t border-outline-variant font-mono text-mono-xs text-on-surface-variant">
                          Attached: {msg.attachment}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex flex-col gap-4">
                    <div className="max-w-prose">
                      <p className="font-display text-display-body text-on-background text-pretty">
                        {msg.text}
                      </p>
                    </div>

                    {/* Attach schema proposal & progress cards after first assistant turn */}
                    {idx === 1 && (
                      <>
                        {/* Schema proposal / Temporal spec / Generation spec card */}
                        <article
                          data-tour="workspace-schema"
                          className="w-full bg-surface border border-outline-variant rounded-md p-4 flex flex-col gap-3.5"
                        >
                          <header className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {run.modality === 'tabular' && (
                                <svg
                                  className="w-4 h-4 text-on-surface-variant"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <rect x="3" y="4" width="18" height="16" rx="2" />
                                  <path d="M3 10h18M9 4v16" />
                                </svg>
                              )}
                              {run.modality === 'time-series' && (
                                <svg
                                  className="w-4 h-4 text-on-surface-variant"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="M3 12h4l3-7 4 14 3-7h4" />
                                </svg>
                              )}
                              {run.modality === 'image' && (
                                <svg
                                  className="w-4 h-4 text-on-surface-variant"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <rect x="3" y="3" width="18" height="18" rx="2" />
                                  <circle cx="8.5" cy="8.5" r="1.5" />
                                  <path d="M21 15l-5-5L5 21" />
                                </svg>
                              )}
                              <h2 className="font-headline text-headline-sm text-on-surface">
                                {run.schemaTitle}
                              </h2>
                            </div>
                            <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle tabular-nums">
                              {run.runLabel}
                            </span>
                          </header>

                          <div className="w-full overflow-x-auto border border-outline-variant rounded bg-surface">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="border-b border-outline-variant bg-surface-subtle">
                                  {run.schemaHeaders.map((h) => (
                                    <th key={h} scope="col" className="px-3 py-2">
                                      <span className="font-body text-label-sm text-on-surface-variant">
                                        {h}
                                      </span>
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-outline-variant">
                                {(editingSchema ? draftSchemaRows : run.schemaRows).map((row, rIdx) => (
                                  <tr key={`${row.col1}-${rIdx}`}>
                                    <td className="px-3 py-2">
                                      {editingSchema ? (
                                        <input
                                          value={row.col1}
                                          onChange={(e) => {
                                            const copy = [...draftSchemaRows];
                                            copy[rIdx] = { ...copy[rIdx], col1: e.target.value };
                                            setDraftSchemaRows(copy);
                                          }}
                                          className="w-full px-2 py-1 rounded border border-outline font-mono text-mono-sm text-on-surface bg-surface focus:outline-none focus:border-terracotta"
                                        />
                                      ) : (
                                        <span className="font-mono text-mono-sm text-on-surface">
                                          {row.col1}
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-3 py-2">
                                      {editingSchema ? (
                                        <input
                                          value={row.col2}
                                          onChange={(e) => {
                                            const copy = [...draftSchemaRows];
                                            copy[rIdx] = { ...copy[rIdx], col2: e.target.value };
                                            setDraftSchemaRows(copy);
                                          }}
                                          className="w-full px-2 py-1 rounded border border-outline font-mono text-mono-sm text-on-surface-variant bg-surface focus:outline-none focus:border-terracotta"
                                        />
                                      ) : (
                                        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                                          {row.col2}
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-3 py-2">
                                      {editingSchema ? (
                                        <input
                                          value={row.col3}
                                          onChange={(e) => {
                                            const copy = [...draftSchemaRows];
                                            copy[rIdx] = { ...copy[rIdx], col3: e.target.value };
                                            setDraftSchemaRows(copy);
                                          }}
                                          className="w-full px-2 py-1 rounded border border-outline font-mono text-mono-sm text-on-surface-variant bg-surface focus:outline-none focus:border-terracotta"
                                        />
                                      ) : (
                                        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                                          {row.col3}
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          <footer className="flex items-center justify-end gap-2 pt-1">
                            {editingSchema ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDraftSchemaRows(run.schemaRows);
                                    setEditingSchema(false);
                                  }}
                                  className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded bg-surface text-on-surface border border-outline-variant hover:bg-surface-subtle transition-colors duration-state-change"
                                >
                                  <span className="font-body text-label-md">Cancel</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSaveSchemaRows(draftSchemaRows);
                                    setEditingSchema(false);
                                  }}
                                  className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded bg-primary text-on-primary hover:bg-terracotta-hover transition-colors duration-state-change"
                                >
                                  <span className="font-body text-label-md">Save schema</span>
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDraftSchemaRows(run.schemaRows);
                                    setEditingSchema(true);
                                  }}
                                  className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded bg-surface text-on-surface border border-outline-variant hover:bg-surface-subtle transition-colors duration-state-change"
                                >
                                  <span className="font-body text-label-md">Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={onApproveSchema}
                                  className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded bg-primary text-on-primary hover:bg-terracotta-hover transition-colors duration-state-change"
                                >
                                  <span className="font-body text-label-md">
                                    {run.modality === 'tabular' ? 'Approve' : 'Regenerate'}
                                  </span>
                                </button>
                              </>
                            )}
                          </footer>
                        </article>

                        {/* Generation Progress / Complete Card */}
                        <article
                          onClick={() => onNavigate('progress')}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onNavigate('progress');
                            }
                          }}
                          className="w-full bg-surface border border-outline-variant hover:border-outline rounded-md p-4 flex flex-col gap-3 cursor-pointer transition-colors"
                        >
                          <header className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {run.status === 'completed' ? (
                                <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                              ) : (
                                <svg
                                  className="w-4 h-4 text-terracotta"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="M12 3v3M12 18v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M3 12h3M18 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
                                </svg>
                              )}
                              <h2 className="font-headline text-headline-sm text-on-surface">
                                {run.status === 'completed'
                                  ? 'Generation complete'
                                  : run.status === 'paused'
                                  ? 'Generation paused'
                                  : run.status === 'cancelled'
                                  ? 'Generation cancelled'
                                  : 'Generation progress'}
                              </h2>
                            </div>
                            <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle tabular-nums">
                              {run.runLabel}
                            </span>
                          </header>

                          <div className="flex flex-col gap-2">
                            <div
                              className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden"
                              role="progressbar"
                              aria-valuenow={run.progress}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label="Generation progress"
                            >
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  run.status === 'completed' ? 'bg-success' : 'bg-terracotta'
                                }`}
                                style={{ width: `${run.progress}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between gap-4">
                              <span className="font-body text-body-md text-on-surface tabular-nums">
                                {run.status === 'completed' ? 'Generated' : 'Generating'}{' '}
                                {run.targetCount.toLocaleString()} {run.unitLabel}
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                                  {formatDuration(run.elapsedSec)} elapsed
                                </span>
                                <span
                                  className={`font-body text-label-sm tabular-nums ${
                                    run.status === 'completed' ? 'text-success' : 'text-on-surface'
                                  }`}
                                >
                                  {run.progress}%
                                </span>
                              </div>
                            </div>
                          </div>
                        </article>

                        {/* Quick-action chips row */}
                        <div className="flex flex-wrap items-center gap-2 pt-1" role="group" aria-label="Quick refinement actions">
                          {run.quickActions.map((action) => (
                            <button
                              key={action}
                              type="button"
                              onClick={() => onQuickAction(action)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-outline-variant text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                            >
                              <span className="font-body text-label-sm">{action}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Pinned Composer at Bottom */}
        <div
          data-tour="workspace-composer"
          className="px-4 sm:px-6 pb-5 pt-2 shrink-0 bg-background"
        >
          <div className="mx-auto w-full flex flex-col gap-2.5" style={{ maxWidth: '720px' }}>
            {/* Segmented Modality Selector */}
            <div className="flex items-center justify-between gap-2">
              <div
                className="inline-flex items-center p-1 rounded bg-surface-sidebar border border-outline-variant gap-1"
                role="radiogroup"
                aria-label="Data modality"
              >
                {(['tabular', 'time-series', 'image'] as Modality[]).map((mod) => {
                  const active = composerModality === mod;
                  return (
                    <button
                      key={mod}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleModalitySwitch(mod)}
                      className={`px-3 py-1 rounded transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-surface text-on-surface border border-outline-variant'
                          : 'text-on-surface-variant hover:text-on-surface border border-transparent'
                      }`}
                    >
                      <span className="font-body text-label-sm">
                        {mod === 'tabular' ? 'Tabular' : mod === 'time-series' ? 'Time-series' : 'Image'}
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="font-caption text-caption text-on-surface-variant whitespace-nowrap">
                Synced with spec
              </span>
            </div>

            {/* Rounded Prompt Input Box */}
            <form
              onSubmit={handleFormSubmit}
              className="bg-surface border border-outline-variant rounded-md p-3 flex flex-col gap-2 focus-within:border-outline transition-colors duration-state-change"
            >
              {attachedFile && (
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded bg-surface-subtle border border-outline-variant">
                  <span className="font-mono text-mono-xs text-on-surface truncate">
                    Seed file: {attachedFile}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAttachedFile(null)}
                    className="text-caption text-on-surface-variant hover:text-on-surface ml-2"
                  >
                    Remove
                  </button>
                </div>
              )}
              <label htmlFor="prompt-input" className="sr-only">
                Describe the data you need
              </label>
              <textarea
                id="prompt-input"
                rows={2}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleFormSubmit();
                  }
                }}
                placeholder="Describe the data you need"
                className="w-full resize-none border-0 bg-transparent p-1 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:ring-0 focus:outline-none"
              />
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.json,.yaml,.yml,.parquet"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Attach seed file or schema"
                    aria-label="Attach seed file or schema"
                    className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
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
                      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                    </svg>
                  </button>
                </div>

                <button
                  type="submit"
                  aria-label="Send prompt"
                  title="Generate data"
                  disabled={!prompt.trim()}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-terracotta text-on-terracotta hover:bg-terracotta-hover disabled:opacity-50 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 19V5M5 12l7-7 7 7" />
                  </svg>
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      {/* Right Workspace Inspector Panel (420px, white, collapsible) */}
      {!isNewDraft && inspectorOpen && (
        <aside
          aria-label="Workspace inspector"
          data-tour="workspace-inspector"
          className="hidden xl:flex shrink-0 bg-surface border-l border-outline-variant h-screen sticky top-0 flex-col"
          style={{ width: '420px' }}
        >
          {/* Tabs Header */}
          <div className="px-5 pt-2 border-b border-outline-variant flex items-center justify-between shrink-0">
            <div role="tablist" aria-label="Workspace views" className="flex items-center gap-6">
              {(['spec', 'preview', 'quality', 'export'] as InspectorTab[]).map((tab) => {
                const selected = inspectorTab === tab;
                return (
                  <button
                    key={tab}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => onChangeInspectorTab(tab)}
                    className={`py-3 border-b-2 transition-colors duration-state-change whitespace-nowrap ${
                      selected
                        ? 'border-terracotta text-on-surface'
                        : 'border-transparent text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="font-body text-label-md capitalize">{tab}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preview Panel */}
          {inspectorTab === 'preview' && (
            <div className="flex-1 overflow-y-auto p-5 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-5">
                {/* Tabular Preview Chart */}
                {run.modality === 'tabular' && (
                  <section
                    className="border border-outline-variant rounded-md p-4 bg-surface flex flex-col gap-3"
                    aria-label="Multivariate series preview"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-0.5 bg-chart-teal rounded-full" aria-hidden="true" />
                          <span className="font-caption text-caption text-on-surface-variant">
                            Mean Age Index
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-0.5 bg-chart-slate rounded-full" aria-hidden="true" />
                          <span className="font-caption text-caption text-on-surface-variant">
                            Diagnosis Rate
                          </span>
                        </span>
                      </div>

                      <div
                        className="inline-flex items-center border border-outline-variant rounded bg-surface-subtle"
                        role="group"
                        aria-label="Chart zoom"
                      >
                        <button
                          type="button"
                          onClick={() => setChartZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))}
                          title="Zoom out"
                          aria-label="Zoom out"
                          className="px-2 py-0.5 text-on-surface-variant hover:text-on-surface"
                        >
                          <span className="font-caption text-caption">-</span>
                        </button>
                        <span className="px-1.5 font-mono text-mono-xs text-on-surface-variant tabular-nums border-x border-outline-variant">
                          {chartZoom}x
                        </span>
                        <button
                          type="button"
                          onClick={() => setChartZoom((z) => Math.min(1.6, Number((z + 0.2).toFixed(1))))}
                          title="Zoom in"
                          aria-label="Zoom in"
                          className="px-2 py-0.5 text-on-surface-variant hover:text-on-surface"
                        >
                          <span className="font-caption text-caption">+</span>
                        </button>
                      </div>
                    </div>

                    <div className="w-full pt-1 overflow-hidden">
                      <svg
                        viewBox="0 0 348 156"
                        className="w-full h-auto overflow-visible transition-transform duration-150"
                        style={{ transform: `scale(${chartZoom})`, transformOrigin: 'center center' }}
                        role="img"
                        aria-label="Multivariate cohort trajectory chart"
                      >
                        <line x1="28" y1="16" x2="344" y2="16" stroke="#E6E3DC" strokeWidth="1" />
                        <line x1="28" y1="54" x2="344" y2="54" stroke="#E6E3DC" strokeWidth="1" />
                        <line x1="28" y1="92" x2="344" y2="92" stroke="#E6E3DC" strokeWidth="1" />
                        <line x1="28" y1="130" x2="344" y2="130" stroke="#E6E3DC" strokeWidth="1" />
                        <text x="0" y="20" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">0.8</text>
                        <text x="0" y="58" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">0.6</text>
                        <text x="0" y="96" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">0.4</text>
                        <text x="0" y="134" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">0.2</text>
                        <path d="M28 106 L80 94 L132 98 L184 82 L236 86 L288 70 L344 74" fill="none" stroke="#5B6B79" strokeOpacity="0.35" strokeWidth="1.25" />
                        <path d="M28 84 L80 78 L132 64 L184 68 L236 52 L288 58 L344 46" fill="none" stroke="#2E7D7B" strokeOpacity="0.35" strokeWidth="1.25" />
                        <path d="M28 118 L80 110 L132 102 L184 108 L236 94 L288 88 L344 92" fill="none" stroke="#5B6B79" strokeOpacity="0.25" strokeWidth="1.25" />
                        <path d="M28 96 L80 86 L132 90 L184 72 L236 78 L288 60 L344 66" fill="none" stroke="#5B6B79" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M28 74 L80 62 L132 48 L184 54 L236 38 L288 42 L344 28" fill="none" stroke="#2E7D7B" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        <text x="28" y="150" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">2021</text>
                        <text x="132" y="150" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">2023</text>
                        <text x="236" y="150" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">2024</text>
                        <text x="318" y="150" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="10">2025</text>
                      </svg>
                    </div>

                    <div className="pt-1 border-t border-outline-variant flex items-center justify-between">
                      <span className="font-caption text-caption text-on-surface-variant">
                        Sample of 5 of {run.targetCount.toLocaleString()} series
                      </span>
                      <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums">
                        n={run.targetCount.toLocaleString()}
                      </span>
                    </div>
                  </section>
                )}

                {/* Time-Series Waveform Preview */}
                {run.modality === 'time-series' && (
                  <section
                    className="border border-outline-variant rounded-md p-4 bg-surface flex flex-col gap-3"
                    aria-label="Synthetic telemetry waveform preview"
                  >
                    <header className="flex items-center justify-between">
                      <h2 className="font-headline text-headline-sm text-on-surface">Node 07 waveform</h2>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1.5 text-caption font-caption text-on-surface-variant">
                          <span className="w-2 h-2 rounded-full bg-chart-teal" aria-hidden="true" />
                          temp_c
                        </span>
                        <span className="flex items-center gap-1.5 text-caption font-caption text-on-surface-variant">
                          <span className="w-2 h-2 rounded-full bg-chart-slate" aria-hidden="true" />
                          vib_rms
                        </span>
                      </div>
                    </header>

                    <svg viewBox="0 0 340 156" className="w-full h-40" role="img" aria-label="Telemetry waveform with bearing-fault anomaly window">
                      <rect
                        x="210"
                        y="12"
                        width={Math.min(82, Math.max(40, Math.round((run.anomalyRate ?? 0.03) * 1800)))}
                        height="118"
                        rx="4"
                        fill="#F7EBE6"
                      />
                      <text x="237" y="25" textAnchor="middle" fill="#9A4021" fontFamily="JetBrains Mono, monospace" fontSize="10">
                        fault
                      </text>
                      <line x1="12" y1="40" x2="328" y2="40" stroke="#E6E3DC" strokeWidth="1" />
                      <line x1="12" y1="85" x2="328" y2="85" stroke="#E6E3DC" strokeWidth="1" />
                      <line x1="12" y1="130" x2="328" y2="130" stroke="#D5D1C8" strokeWidth="1" />
                      <path
                        d="M12,92 L36,88 L60,84 L84,78 L108,74 L132,76 L156,72 L180,68 L204,64 L224,48 L244,44 L264,62 L288,70 L312,74 L328,72"
                        fill="none"
                        stroke="#2E7D7B"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M12,114 L36,112 L60,115 L84,110 L108,113 L132,109 L156,112 L180,108 L204,106 L218,86 L228,64 L238,76 L248,58 L260,98 L288,108 L312,111 L328,110"
                        fill="none"
                        stroke="#5B6B79"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <text x="12" y="148" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="11">00:00</text>
                      <text x="170" y="148" textAnchor="middle" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="11">02:00</text>
                      <text x="328" y="148" textAnchor="end" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="11">04:00</text>
                    </svg>

                    <div className="pt-1 border-t border-outline-variant flex items-center justify-between">
                      <span className="font-caption text-caption text-on-surface-variant">
                        {run.targetCount.toLocaleString()} steps · 48 nodes
                      </span>
                      <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums">
                        1.0 Hz
                      </span>
                    </div>
                  </section>
                )}

                {/* Image 2x2 Contact Sheet Preview */}
                {run.modality === 'image' && (
                  <section
                    className="border border-outline-variant rounded-md p-4 bg-surface flex flex-col gap-3"
                    aria-label="Generated image sample grid"
                  >
                    <div className="grid grid-cols-2 gap-2.5">
                      {(run.sampleImages ?? []).map((img) => (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => setLightboxImg(img)}
                          className="rounded overflow-hidden border border-outline-variant bg-surface-subtle hover:border-terracotta transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                        >
                          <img
                            src={img.src}
                            alt={img.alt}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-square object-cover"
                          />
                        </button>
                      ))}
                    </div>

                    <div className="pt-1 border-t border-outline-variant flex items-center justify-between">
                      <span className="font-caption text-caption text-on-surface-variant">
                        Sample of {(run.sampleImages ?? []).length} of {run.targetCount.toLocaleString()} images
                      </span>
                      <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums">
                        512×512
                      </span>
                    </div>
                  </section>
                )}

                {/* Editable Spec Card */}
                <section
                  className="border border-outline-variant rounded-md p-4 bg-surface flex flex-col gap-3"
                  aria-label="Editable specification"
                >
                  <header className="flex items-center justify-between">
                    <h2 className="font-headline text-headline-sm text-on-surface">Editable spec</h2>
                    <span className="font-caption text-caption text-on-surface-variant">Auto-synced</span>
                  </header>

                  <dl className="divide-y divide-outline-variant">
                    {run.editableSpec.map((item) => {
                      const isEditing = editingSpecKey === item.key;
                      return (
                        <div key={item.key} className="py-2 flex items-center justify-between gap-3">
                          <dt className="font-body text-body-md text-on-surface-variant">
                            {item.key}
                          </dt>
                          <dd className="flex items-center gap-2 min-w-0">
                            {isEditing ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  onUpdateSpecItem(item.key, editingSpecValue);
                                  setEditingSpecKey(null);
                                }}
                                className="flex items-center gap-1.5"
                              >
                                <input
                                  autoFocus
                                  value={editingSpecValue}
                                  onChange={(e) => setEditingSpecValue(e.target.value)}
                                  className="w-32 px-2 py-0.5 rounded border border-terracotta font-mono text-mono-sm text-on-surface bg-surface focus:outline-none"
                                />
                                <button
                                  type="submit"
                                  className="px-2 py-0.5 rounded bg-primary text-on-primary text-caption"
                                >
                                  Save
                                </button>
                              </form>
                            ) : (
                              <>
                                <span className="font-mono text-mono-sm text-on-surface tabular-nums truncate">
                                  {item.value}
                                </span>
                                <button
                                  type="button"
                                  title={`Edit ${item.key}`}
                                  aria-label={`Edit ${item.key}`}
                                  onClick={() => {
                                    setEditingSpecKey(item.key);
                                    setEditingSpecValue(item.value);
                                  }}
                                  className="p-1 rounded text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors duration-state-change"
                                >
                                  <svg
                                    className="w-3.5 h-3.5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d="M12 20h9M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                                  </svg>
                                </button>
                              </>
                            )}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </section>
              </div>

              {/* Bottom Two Metric Cards Side by Side */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-surface border border-outline-variant rounded-md p-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-label-md text-on-surface-variant">Fidelity</span>
                    <span className="w-2 h-2 rounded-full bg-success" aria-label="Healthy status" />
                  </div>
                  <p className="font-headline text-headline-md text-on-surface tabular-nums">
                    {run.fidelity}%
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('quality')}
                    className="inline-flex items-center gap-1 text-primary hover:underline text-left"
                  >
                    <span className="font-body text-label-sm">View report</span>
                  </button>
                </div>

                <div className="bg-surface border border-outline-variant rounded-md p-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-label-md text-on-surface-variant">Privacy</span>
                    <span className="w-2 h-2 rounded-full bg-success" aria-label="Healthy status" />
                  </div>
                  <p className="font-headline text-headline-md text-on-surface tabular-nums">
                    {run.privacy}%
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('quality')}
                    className="inline-flex items-center gap-1 text-primary hover:underline text-left"
                  >
                    <span className="font-body text-label-sm">View report</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Spec Tab */}
          {inspectorTab === 'spec' && (
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
              <div className="border border-outline-variant rounded-md p-4 bg-surface-subtle flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-headline text-headline-sm text-on-surface">spec.yaml</span>
                  <button
                    type="button"
                    onClick={handleCopyYaml}
                    className="px-2.5 py-1 rounded bg-surface border border-outline-variant text-label-sm text-on-surface hover:bg-surface-hover"
                  >
                    Copy
                  </button>
                </div>
                <pre className="font-mono text-mono-sm text-on-surface overflow-x-auto leading-relaxed">
                  {buildSpecYaml(run)}
                </pre>
              </div>

              <section className="border border-outline-variant rounded-md p-4 bg-surface flex flex-col gap-3">
                <h3 className="font-headline text-headline-sm text-on-surface">Sample preview</h3>
                <div className="overflow-x-auto border border-outline-variant rounded">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-subtle border-b border-outline-variant">
                        {Object.keys(previewRows[0] ?? {}).slice(0, 3).map((k) => (
                          <th key={k} className="px-2.5 py-1.5 font-mono text-mono-xs text-on-surface-variant">
                            {k}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {previewRows.map((r, i) => (
                        <tr key={i}>
                          {Object.values(r).slice(0, 3).map((v, j) => (
                            <td key={j} className="px-2.5 py-1.5 font-mono text-mono-xs text-on-surface tabular-nums">
                              {String(v)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* Quality Tab */}
          {inspectorTab === 'quality' && (
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
              <div className="border border-outline-variant rounded-md p-4 flex flex-col gap-2">
                <span className="font-headline text-headline-sm text-on-surface">Quality evaluation</span>
                <p className="font-body text-body-md text-on-surface-variant">
                  {run.qualitySummary}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="border border-outline-variant rounded-md p-3.5 bg-surface flex flex-col gap-1">
                  <span className="font-caption text-caption text-on-surface-variant">Fidelity</span>
                  <span className="font-headline text-headline-md text-on-surface tabular-nums">{run.fidelity}%</span>
                </div>
                <div className="border border-outline-variant rounded-md p-3.5 bg-surface flex flex-col gap-1">
                  <span className="font-caption text-caption text-on-surface-variant">Privacy</span>
                  <span className="font-headline text-headline-md text-success tabular-nums">{run.privacy}%</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('quality')}
                className="w-full py-2 px-4 rounded bg-primary text-on-primary hover:bg-terracotta-hover font-body text-label-md transition-colors"
              >
                Open full quality &amp; privacy report
              </button>
            </div>
          )}

          {/* Export Tab */}
          {inspectorTab === 'export' && (
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
              <div className="border border-outline-variant rounded-md p-4 flex flex-col gap-3">
                <span className="font-headline text-headline-sm text-on-surface">Export dataset</span>
                <p className="font-body text-body-md text-on-surface-variant">
                  Download a sample package directly or open full SDK configuration.
                </p>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      exportDatasetSample(run, 'parquet', true, true);
                      onToast(`Downloaded ${run.slug} Parquet bundle`);
                    }}
                    className="w-full px-3.5 py-2 rounded bg-surface border border-outline-variant hover:bg-surface-subtle text-left flex items-center justify-between font-body text-label-md text-on-surface"
                  >
                    <span>Parquet (.parquet)</span>
                    <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums">
                      {run.fileSizes.parquet}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportDatasetSample(run, 'csv', true, false);
                      onToast(`Downloaded ${run.slug}_sample.csv`);
                    }}
                    className="w-full px-3.5 py-2 rounded bg-surface border border-outline-variant hover:bg-surface-subtle text-left flex items-center justify-between font-body text-label-md text-on-surface"
                  >
                    <span>CSV (.csv)</span>
                    <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums">
                      {run.fileSizes.csv}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportDatasetSample(run, 'jsonl', true, false);
                      onToast(`Downloaded ${run.slug}_sample.jsonl`);
                    }}
                    className="w-full px-3.5 py-2 rounded bg-surface border border-outline-variant hover:bg-surface-subtle text-left flex items-center justify-between font-body text-label-md text-on-surface"
                  >
                    <span>JSON Lines (.jsonl)</span>
                    <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums">
                      {run.fileSizes.jsonl}
                    </span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('export')}
                  className="mt-1 w-full py-2 px-4 rounded bg-primary text-on-primary hover:bg-terracotta-hover font-body text-label-md transition-colors"
                >
                  Open export &amp; API code
                </button>
              </div>
            </div>
          )}
        </aside>
      )}

      {/* Image Lightbox Modal */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-on-background/60 flex items-center justify-center p-6"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="bg-surface border border-outline-variant rounded-md max-w-lg w-full overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxImg.src}
              alt={lightboxImg.alt}
              referrerPolicy="no-referrer"
              className="w-full aspect-square object-cover bg-surface-subtle"
            />
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-headline text-headline-sm text-on-surface">
                  {lightboxImg.label}
                </h3>
                <p className="font-caption text-caption text-on-surface-variant">
                  {lightboxImg.category} · {lightboxImg.resolution} · CLIP {lightboxImg.clipScore}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="px-3 py-1.5 rounded bg-surface border border-outline-variant text-label-sm text-on-surface hover:bg-surface-subtle"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
