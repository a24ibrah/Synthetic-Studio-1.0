import { useState } from 'react';
import { AppView, GenerationRun } from '../types/studio';
import { buildSdkSnippet, exportDatasetSample } from '../utils/synthGenerator';

interface ExportViewProps {
  run: GenerationRun;
  onOpenMobileMenu: () => void;
  onNavigate: (view: AppView) => void;
  onRecordExport: (formatLabel: string) => void;
  onToast: (message: string) => void;
}

export function ExportView({
  run,
  onOpenMobileMenu,
  onNavigate,
  onRecordExport,
  onToast,
}: ExportViewProps) {
  const [format, setFormat] = useState<'parquet' | 'csv' | 'jsonl'>('parquet');
  const [includeSpec, setIncludeSpec] = useState(true);
  const [includeReport, setIncludeReport] = useState(true);
  const [compressGzip, setCompressGzip] = useState(false);
  const [lang, setLang] = useState<'python' | 'curl' | 'typescript'>('python');
  const [copied, setCopied] = useState(false);

  const snippet = buildSdkSnippet(run, lang, format);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
    } catch {
      // Fallback toast still confirms
    }
    setCopied(true);
    onToast('Copied SDK snippet');
    setTimeout(() => setCopied(false), 1500);
  };

  const handleGenerateExport = () => {
    exportDatasetSample(run, format, includeSpec, includeReport);
    const label = format === 'parquet' ? 'Parquet' : format === 'csv' ? 'CSV' : 'JSON Lines';
    onRecordExport(`${label}${compressGzip ? ' (.gz)' : ''}`);
    onToast(`Downloaded ${run.name} (${label} package)`);
  };

  const formats: { id: 'parquet' | 'csv' | 'jsonl'; title: string; subtitle: string; size: string }[] = [
    {
      id: 'parquet',
      title: 'Apache Parquet (.parquet)',
      subtitle: 'Columnar · preserves int32 & date types',
      size: run.fileSizes.parquet,
    },
    {
      id: 'csv',
      title: 'CSV (.csv)',
      subtitle: 'UTF-8 comma-separated with header',
      size: run.fileSizes.csv,
    },
    {
      id: 'jsonl',
      title: 'JSON Lines (.jsonl)',
      subtitle: 'Newline-delimited records for streaming',
      size: run.fileSizes.jsonl,
    },
  ];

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
            Export &amp; API Code
          </h1>
          <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums whitespace-nowrap shrink-0">
            {run.runLabel}
          </span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className="mx-auto w-full max-w-5xl flex flex-col gap-6">
          <p className="font-display text-display-body text-on-background max-w-prose text-pretty">
            Export {run.name} for local training or reproduce this generation pipeline programmatically with your locked seed, schema, and relational constraints.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Format & Artifact Options */}
            <section
              className="lg:col-span-5 bg-surface border border-outline-variant rounded-md p-5 flex flex-col gap-5"
              aria-label="Dataset export configuration"
            >
              <header className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Format &amp; bundle
                </h2>
                <p className="font-caption text-caption text-on-surface-variant">
                  {run.volumeLabel} · {run.schemaRows.length} fields
                </p>
              </header>

              <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Export file format">
                {formats.map((opt) => {
                  const selected = format === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setFormat(opt.id)}
                      className={`w-full text-left p-3.5 rounded bg-surface border flex items-center justify-between transition-colors duration-state-change ${
                        selected
                          ? 'border-terracotta'
                          : 'border-outline-variant hover:bg-surface-subtle'
                      }`}
                    >
                      <div className="flex flex-col gap-0.5 pr-2">
                        <span className="font-body text-label-md text-on-surface">
                          {opt.title}
                        </span>
                        <span className="font-caption text-caption text-on-surface-variant">
                          {opt.subtitle}
                        </span>
                      </div>
                      <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums shrink-0">
                        {opt.size}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-outline-variant flex flex-col gap-2.5">
                <span className="font-body text-label-sm text-on-surface-variant">
                  Include in archive
                </span>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeSpec}
                    onChange={(e) => setIncludeSpec(e.target.checked)}
                    className="rounded border-outline text-primary accent-primary focus:ring-terracotta"
                  />
                  <span className="font-body text-body-md text-on-surface">
                    Schema &amp; constraints (spec.yaml)
                  </span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeReport}
                    onChange={(e) => setIncludeReport(e.target.checked)}
                    className="rounded border-outline text-primary accent-primary focus:ring-terracotta"
                  />
                  <span className="font-body text-body-md text-on-surface">
                    Quality &amp; privacy audit (report.json)
                  </span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={compressGzip}
                    onChange={(e) => setCompressGzip(e.target.checked)}
                    className="rounded border-outline text-primary accent-primary focus:ring-terracotta"
                  />
                  <span className="font-body text-body-md text-on-surface">
                    Compress output with gzip
                  </span>
                </label>
              </div>

              <button
                type="button"
                onClick={handleGenerateExport}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-terracotta-hover transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
              >
                <span className="font-body text-label-md">Generate export package</span>
              </button>
            </section>

            {/* Right Column: API & SDK Code Generation */}
            <section
              className="lg:col-span-7 bg-surface border border-outline-variant rounded-md p-5 flex flex-col gap-4"
              aria-label="API code generation"
            >
              <header className="flex items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    API &amp; SDK snippet
                  </h2>
                  <p className="font-caption text-caption text-on-surface-variant">
                    Reproduce {run.runLabel} from CI or notebooks
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-subtle transition-colors duration-state-change whitespace-nowrap shrink-0"
                >
                  <svg
                    className="w-3.5 h-3.5 text-on-surface-variant"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="9" y="9" width="13" height="13" rx="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  <span className="font-body text-label-sm">
                    {copied ? 'Copied' : 'Copy snippet'}
                  </span>
                </button>
              </header>

              {/* Language Tabs */}
              <div role="tablist" aria-label="SDK language" className="flex items-center gap-6 border-b border-outline-variant">
                {(
                  [
                    ['python', 'Python SDK'],
                    ['curl', 'cURL'],
                    ['typescript', 'TypeScript'],
                  ] as const
                ).map(([id, label]) => {
                  const selected = lang === id;
                  return (
                    <button
                      key={id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => setLang(id)}
                      className={`py-2.5 border-b-2 transition-colors duration-state-change whitespace-nowrap ${
                        selected
                          ? 'border-terracotta text-on-surface'
                          : 'border-transparent text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <span className="font-body text-label-md">{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="bg-surface-subtle border border-outline-variant rounded p-4 overflow-x-auto">
                <pre className="font-mono text-mono-sm text-on-surface leading-relaxed">
                  {snippet}
                </pre>
              </div>

              <div className="pt-1 flex items-center justify-between">
                <span className="font-caption text-caption text-on-surface-variant">
                  Endpoint: POST /v1/generations
                </span>
                <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums">
                  SDK v2.4.0
                </span>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
