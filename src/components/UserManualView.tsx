import { useMemo, useState } from 'react';
import { AppView, InspectorTab, Modality } from '../types/studio';

interface UserManualViewProps {
  onOpenMobileMenu: () => void;
  onNavigate: (view: AppView) => void;
  onStartTour: () => void;
  onLaunchInspectorTab: (tab: InspectorTab) => void;
  onSwitchModalityRun: (modality: Modality) => void;
}

type ManualChapter = 'workspace' | 'quality' | 'progress-export' | 'glossary';

interface AnnotationItem {
  id: number;
  chapter: Exclude<ManualChapter, 'glossary'>;
  title: string;
  regionLabel: string;
  whatItIs: string;
  howToUse: string;
  proTip: string;
  actionLabel: string;
  actionType:
    | { kind: 'view'; view: AppView }
    | { kind: 'inspector'; tab: InspectorTab }
    | { kind: 'modality'; modality: Modality }
    | { kind: 'tour' };
}

const WORKSPACE_ANNOTATIONS: AnnotationItem[] = [
  {
    id: 1,
    chapter: 'workspace',
    title: 'Start a fresh generation',
    regionLabel: 'Sidebar · Top button',
    whatItIs: 'The "+ New generation" button opens a clean prompt starter screen without deleting or overwriting your active runs.',
    howToUse: 'Click "+ New generation", pick one of the 3 starter prompts or type your own dataset description, and press Enter.',
    proTip: 'Unsure what to type? Click "Templates" right below it to load a pre-built Clinical EHR, IoT, or Product Photo schema in one click.',
    actionLabel: 'Open Templates gallery →',
    actionType: { kind: 'view', view: 'templates' },
  },
  {
    id: 2,
    chapter: 'workspace',
    title: 'Primary sections & Recent runs',
    regionLabel: 'Sidebar · Navigation & Runs',
    whatItIs: 'Switches between studio areas (Projects, History, Datasets, Templates, User manual) and your recent Tabular, Time-series, and Image runs.',
    howToUse: 'Click any item under "Recent runs" (for example Patient records v3, IoT sensor stream, or Product photos) to load its conversation, schema, and charts.',
    proTip: 'Click the "Synthetic Studio" wordmark at the very top of the sidebar anytime to return to the overview landing page.',
    actionLabel: 'Browse Projects →',
    actionType: { kind: 'view', view: 'projects' },
  },
  {
    id: 3,
    chapter: 'workspace',
    title: 'Inline Schema & Constraint Card',
    regionLabel: 'Center · Proposal card',
    whatItIs: 'Shows the exact columns, data types, statistical distributions, and privacy rules that Synthetic Studio will synthesize.',
    howToUse: 'Click "Edit schema" to modify any column or distribution directly in the table, click "Save changes", and press "Approve & run" to start live generation.',
    proTip: 'Every run uses a deterministic seed so re-running the same schema reproduces identical statistical distributions.',
    actionLabel: 'Try editing schema in Workspace →',
    actionType: { kind: 'view', view: 'workspace' },
  },
  {
    id: 4,
    chapter: 'workspace',
    title: 'Live Generation Progress Card',
    regionLabel: 'Center · Progress banner',
    whatItIs: 'Displays current completion percentage, rows/sec throughput, and remaining time right inside your workspace thread.',
    howToUse: 'Click anywhere on the progress card (or "Open monitor →") to inspect live batch shards, pause/resume generation, or view streaming sample rows.',
    proTip: 'When a run reaches 100%, a completion entry is automatically logged in your History timeline.',
    actionLabel: 'Open Progress Monitor →',
    actionType: { kind: 'view', view: 'progress' },
  },
  {
    id: 5,
    chapter: 'workspace',
    title: 'One-click Quick Refinements',
    regionLabel: 'Center · Suggestion chips',
    whatItIs: 'Context-aware shortcut chips that apply common schema tweaks without needing to write a prompt.',
    howToUse: 'Click a chip like "Tighten ε to 0.8", "Add anomaly burst", or "Switch backdrop" to immediately update the specification and log the change.',
    proTip: 'Chips adapt automatically depending on whether you are working on Tabular, Time-series, or Image data.',
    actionLabel: 'Try in Workspace →',
    actionType: { kind: 'view', view: 'workspace' },
  },
  {
    id: 6,
    chapter: 'workspace',
    title: 'Modality Switcher & Prompt Box',
    regionLabel: 'Center · Bottom dock',
    whatItIs: 'Lets you switch between Tabular, Time-series, and Image synthesis, attach a reference CSV/JSON file, and describe refinements in plain English.',
    howToUse: 'Toggle Tabular / Time-series / Image above the input box, optionally click the paperclip icon to attach a seed schema, then type instructions and press Enter.',
    proTip: 'Press Shift + Enter to add a new line without submitting.',
    actionLabel: 'Switch to Time-Series workspace →',
    actionType: { kind: 'modality', modality: 'time-series' },
  },
  {
    id: 7,
    chapter: 'workspace',
    title: '4-Tab Right Inspector (Spec, Preview, Quality, Export)',
    regionLabel: 'Right panel · 420px inspector',
    whatItIs: 'Your live verification companion synced with every edit you make in the center thread.',
    howToUse: 'Click "Spec" to edit key/values or copy YAML, "Preview" to zoom charts or inspect sample rows/photos, "Quality" for quick fidelity scores, and "Export" to download files.',
    proTip: 'In the Image workspace, clicking any photo in the Preview contact sheet opens a full-resolution lightbox with CLIP score details.',
    actionLabel: 'Open Preview tab in Workspace →',
    actionType: { kind: 'inspector', tab: 'preview' },
  },
  {
    id: 8,
    chapter: 'workspace',
    title: 'Header Controls (Guide me & Panel Toggle)',
    regionLabel: 'Top bar · Right controls',
    whatItIs: 'Gives one-click access to the interactive live spotlight tour ("Guide me"), this manual, and collapsing the right inspector.',
    howToUse: 'Click the panel icon on smaller laptops to hide the right inspector and widen your schema table, or click "Guide me" for an on-screen walkthrough.',
    proTip: 'All changes you make are automatically saved in your browser so you never lose your draft.',
    actionLabel: 'Start live UI spotlight tour →',
    actionType: { kind: 'tour' },
  },
];

const QUALITY_ANNOTATIONS: AnnotationItem[] = [
  {
    id: 1,
    chapter: 'quality',
    title: 'Summary Score Cards (Fidelity, Privacy, Validity)',
    regionLabel: 'Top row · 3 KPI cards',
    whatItIs: 'Summarizes overall statistical accuracy, differential privacy strength, and rule compliance for the active dataset.',
    howToUse: 'Aim for ≥ 90% Fidelity and ≥ 95% Privacy before using a dataset to train downstream machine learning models.',
    proTip: 'Numbers always display in aligned monospace figures so you can compare across runs effortlessly.',
    actionLabel: 'Open Quality & Privacy Report →',
    actionType: { kind: 'view', view: 'quality' },
  },
  {
    id: 2,
    chapter: 'quality',
    title: 'Real vs. Synthetic Distribution Chart',
    regionLabel: 'Middle left · Grouped bar chart',
    whatItIs: 'Compares real baseline buckets (slate bars) side by side against synthesized buckets (teal bars).',
    howToUse: 'Look for nearly equal bar heights across every bucket. Large gaps indicate drift that you can fix by tightening column constraints.',
    proTip: 'Each modality uses its domain-appropriate benchmark (KS for tabular, DTW for time-series, CLIP for images).',
    actionLabel: 'Inspect distribution chart →',
    actionType: { kind: 'view', view: 'quality' },
  },
  {
    id: 3,
    chapter: 'quality',
    title: 'Privacy & Leakage Guardrails',
    regionLabel: 'Middle right · Safety checklist',
    whatItIs: 'Verifies that synthetic records cannot be traced back to real individuals using DCR, Exact Match, and Nearest-Neighbor checks.',
    howToUse: 'Confirm "Exact Record Matches" is 0 and every check shows "Pass" or "Low" risk before sharing data outside your team.',
    proTip: 'If Privacy drops below target, return to Workspace and click "Tighten ε to 0.8" to increase differential privacy protection.',
    actionLabel: 'View privacy checks →',
    actionType: { kind: 'view', view: 'quality' },
  },
  {
    id: 4,
    chapter: 'quality',
    title: 'Export Audit JSON Button',
    regionLabel: 'Top right · Compliance export',
    whatItIs: 'Downloads a structured JSON audit file containing every column metric, privacy score, and constraint check.',
    howToUse: 'Click "Export audit JSON" to save a timestamped verification artifact for HIPAA, GDPR, or internal security review.',
    proTip: 'You can also bundle this audit automatically when exporting Parquet/CSV from the Export screen.',
    actionLabel: 'Go to Quality Report to export →',
    actionType: { kind: 'view', view: 'quality' },
  },
];

const PROGRESS_EXPORT_ANNOTATIONS: AnnotationItem[] = [
  {
    id: 1,
    chapter: 'progress-export',
    title: 'Live Run Controls (Pause, Resume, Cancel, Restart)',
    regionLabel: 'Progress view · Top bar',
    whatItIs: 'Gives you full control over an active synthesis batch without leaving your run history.',
    howToUse: 'Click "Pause" to freeze generation while inspecting early sample rows, "Resume" to continue, or "Restart" to re-run from 0%.',
    proTip: 'Paused or completed runs stay accessible in your Datasets library and Recent runs list.',
    actionLabel: 'Open Progress Monitor →',
    actionType: { kind: 'view', view: 'progress' },
  },
  {
    id: 2,
    chapter: 'progress-export',
    title: 'Batch Stepper & Live Execution Log',
    regionLabel: 'Progress view · Lower panels',
    whatItIs: 'Shows which shard is currently being synthesized alongside timestamped privacy and seed commit logs.',
    howToUse: 'Watch each batch commit and verify sample synthetic rows populating live in the preview table.',
    proTip: 'If you ever need to reproduce a dataset exactly, copy the seed number shown in the execution log.',
    actionLabel: 'Inspect live batches →',
    actionType: { kind: 'view', view: 'progress' },
  },
  {
    id: 3,
    chapter: 'progress-export',
    title: 'Format Selector (Parquet, CSV, JSON Lines)',
    regionLabel: 'Export view · Format cards',
    whatItIs: 'Chooses the output file format and displays the estimated file size for your current run.',
    howToUse: 'Pick Parquet for Python/DuckDB/PyTorch ML training, CSV for Excel or BI tools, or JSON Lines for streaming APIs.',
    proTip: 'Switching the format card automatically updates the SDK code snippet on the right.',
    actionLabel: 'Open Export & SDK screen →',
    actionType: { kind: 'view', view: 'export' },
  },
  {
    id: 4,
    chapter: 'progress-export',
    title: 'Artifact Bundle & Download Button',
    regionLabel: 'Export view · Package controls',
    whatItIs: 'Lets you include the YAML specification and Quality/Privacy JSON audit alongside your dataset download.',
    howToUse: 'Check the supporting files you want, then click "Generate export package" to trigger a real file download to your computer.',
    proTip: 'Every export is logged automatically in your History timeline for audit traceability.',
    actionLabel: 'Download sample dataset →',
    actionType: { kind: 'view', view: 'export' },
  },
  {
    id: 5,
    chapter: 'progress-export',
    title: 'Live-Synced SDK Snippets (Python, cURL, TypeScript)',
    regionLabel: 'Export view · Code panel',
    whatItIs: 'Ready-to-paste code snippets pinned to your run ID, seed, modality, and selected file format.',
    howToUse: 'Switch between Python SDK, cURL, and TypeScript tabs, then click "Copy code" to paste into notebooks or CI pipelines.',
    proTip: 'Create or revoke personal API keys anytime under "API and usage" at the bottom of the sidebar.',
    actionLabel: 'Open API & Usage keys →',
    actionType: { kind: 'view', view: 'api-usage' },
  },
];

const GLOSSARY_TERMS = [
  {
    term: 'Differential Privacy (ε)',
    target: 'Lower ε = stricter privacy (typical: 0.8 – 1.5)',
    plain:
      'A mathematical guarantee that adding or removing any single real person from the source data barely changes the synthetic output, preventing re-identification.',
  },
  {
    term: 'KS Fidelity (Kolmogorov–Smirnov)',
    target: 'Target ≥ 90%',
    plain:
      'Measures how closely a synthetic numerical column matches the real column’s distribution shape. 100% means an identical statistical curve.',
  },
  {
    term: 'DCR (Distance to Closest Record)',
    target: 'Higher median distance = safer',
    plain:
      'Checks how far each synthetic row sits from its nearest real neighbor so you can prove the generator did not memorize or copy real rows.',
  },
  {
    term: 'DTW Alignment (Dynamic Time Warping)',
    target: 'Target ≥ 90% for time-series',
    plain:
      'Measures whether synthetic sensor streams preserve realistic temporal timing, seasonal drift, and correlated multi-channel lag.',
  },
  {
    term: 'CLIP Diversity & Alignment',
    target: 'Target ≥ 0.85 for images',
    plain:
      'Verifies that generated product or defect images match your lighting and category prompt while remaining visually distinct from one another.',
  },
  {
    term: 'Deterministic Seed',
    target: 'Integer (e.g. 4201)',
    plain:
      'A reproducible starting number for the synthetic engine. Sharing the same spec + seed lets any teammate regenerate the exact same dataset.',
  },
];

const COMMON_TASKS = [
  {
    question: 'I want to start quickly without writing a schema from scratch.',
    answer: 'Open the Templates gallery, pick Clinical EHR, IoT Telemetry, or Studio Product Catalog, and click "Use template".',
    actionLabel: 'Go to Templates →',
    view: 'templates' as AppView,
  },
  {
    question: 'I want to switch between Tabular, Time-Series, and Image data.',
    answer: 'In the Workspace, either click a run under "Recent runs" in the left sidebar or use the Tabular / Time-series / Image switcher right above the bottom prompt box.',
    actionLabel: 'Open Workspace →',
    view: 'workspace' as AppView,
  },
  {
    question: 'I want to verify HIPAA / GDPR privacy before downloading.',
    answer: 'Click the "Quality" tab in the right inspector—or click "Open full quality report" to inspect every column check and export an Audit JSON.',
    actionLabel: 'Open Quality Report →',
    view: 'quality' as AppView,
  },
  {
    question: 'I want to download an actual CSV, Parquet, or JSONL file right now.',
    answer: 'Open the Export screen, select your preferred format card, and click "Generate export package". Your browser downloads the generated sample immediately.',
    actionLabel: 'Open Export →',
    view: 'export' as AppView,
  },
];

export function UserManualView({
  onOpenMobileMenu,
  onNavigate,
  onStartTour,
  onLaunchInspectorTab,
  onSwitchModalityRun,
}: UserManualViewProps) {
  const [chapter, setChapter] = useState<ManualChapter>('workspace');
  const [selectedPin, setSelectedPin] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');

  const handleChapterChange = (next: ManualChapter) => {
    setChapter(next);
    setSelectedPin(1);
  };

  const runAnnotationAction = (action: AnnotationItem['actionType']) => {
    if (action.kind === 'view') {
      onNavigate(action.view);
    } else if (action.kind === 'inspector') {
      onLaunchInspectorTab(action.tab);
    } else if (action.kind === 'modality') {
      onSwitchModalityRun(action.modality);
    } else if (action.kind === 'tour') {
      onStartTour();
    }
  };

  const currentAnnotations =
    chapter === 'workspace'
      ? WORKSPACE_ANNOTATIONS
      : chapter === 'quality'
      ? QUALITY_ANNOTATIONS
      : chapter === 'progress-export'
      ? PROGRESS_EXPORT_ANNOTATIONS
      : [];

  const activeItem =
    currentAnnotations.find((item) => item.id === selectedPin) ?? currentAnnotations[0];

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedQuery) return null;
    const allAnnotations = [
      ...WORKSPACE_ANNOTATIONS,
      ...QUALITY_ANNOTATIONS,
      ...PROGRESS_EXPORT_ANNOTATIONS,
    ];
    const matchedAnnotations = allAnnotations.filter(
      (a) =>
        a.title.toLowerCase().includes(trimmedQuery) ||
        a.regionLabel.toLowerCase().includes(trimmedQuery) ||
        a.whatItIs.toLowerCase().includes(trimmedQuery) ||
        a.howToUse.toLowerCase().includes(trimmedQuery) ||
        a.proTip.toLowerCase().includes(trimmedQuery)
    );
    const matchedGlossary = GLOSSARY_TERMS.filter(
      (g) =>
        g.term.toLowerCase().includes(trimmedQuery) ||
        g.plain.toLowerCase().includes(trimmedQuery)
    );
    const matchedTasks = COMMON_TASKS.filter(
      (t) =>
        t.question.toLowerCase().includes(trimmedQuery) ||
        t.answer.toLowerCase().includes(trimmedQuery)
    );
    return { matchedAnnotations, matchedGlossary, matchedTasks };
  }, [trimmedQuery]);

  const pinBadgeClass = (id: number) =>
    selectedPin === id
      ? 'w-6 h-6 rounded-full bg-primary text-on-primary font-mono text-[11px] font-semibold inline-flex items-center justify-center ring-4 ring-terracotta/25 shadow-sm transition-transform scale-110'
      : 'w-6 h-6 rounded-full bg-surface text-primary border border-terracotta font-mono text-[11px] font-semibold inline-flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors';

  const zoneHighlight = (id: number) =>
    selectedPin === id
      ? 'ring-2 ring-terracotta bg-terracotta-soft/35 border-terracotta transition-colors'
      : 'border-outline-variant hover:border-outline transition-colors';

  return (
    <main className="flex-1 min-w-0 min-h-screen bg-background flex flex-col">
      {/* Top Bar */}
      <header className="h-14 px-4 sm:px-6 border-b border-outline-variant flex items-center justify-between bg-background shrink-0 sticky top-0 z-20 gap-3">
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
            User manual &amp; annotated UI guide
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onStartTour}
            className="px-3.5 py-1.5 rounded bg-primary text-on-primary text-label-sm hover:bg-terracotta-hover transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
          >
            Start live UI tour
          </button>
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="hidden sm:inline-flex px-3 py-1.5 rounded bg-surface border border-outline-variant text-label-sm text-on-surface hover:bg-surface-subtle transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Open workspace
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-7">
        <div className="max-w-[1140px] mx-auto flex flex-col gap-8">
          {/* Intro + Search Bar */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="flex flex-col gap-2 max-w-2xl">
              <p className="font-mono text-mono-xs text-primary">Interactive visual handbook</p>
              <h2 className="font-display text-[28px] sm:text-[32px] leading-tight text-on-surface tracking-tight">
                Learn every screen in two minutes with annotated UI maps.
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Click any numbered pin on the interface diagrams below to see what each control does,
                or launch the live spotlight tour to walk directly across the active workspace.
              </p>
            </div>

            <div className="w-full lg:w-80 shrink-0">
              <label htmlFor="manual-search" className="sr-only">
                Search user manual
              </label>
              <div className="relative">
                <svg
                  className="w-4 h-4 text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
                </svg>
                <input
                  id="manual-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search buttons, tabs, or terms..."
                  className="w-full pl-9 pr-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-terracotta"
                />
              </div>
            </div>
          </div>

          {/* 4-Step Quick-Start Strip */}
          <section aria-label="Quick start workflow" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                num: '01',
                title: 'Start from a prompt or template',
                desc: 'Open Templates for ready-made clinical, IoT, or vision schemas—or describe your data in plain English.',
                action: 'Open Templates →',
                view: 'templates' as AppView,
              },
              {
                num: '02',
                title: 'Edit columns & approve',
                desc: 'Adjust column ranges, correlations, or privacy ε directly in the schema card, then click Approve & run.',
                action: 'Open Workspace →',
                view: 'workspace' as AppView,
              },
              {
                num: '03',
                title: 'Verify fidelity & privacy',
                desc: 'Check real-vs-synthetic overlap, KS/DTW scores, and zero exact-record leakage in the Quality Report.',
                action: 'Open Quality →',
                view: 'quality' as AppView,
              },
              {
                num: '04',
                title: 'Export dataset or SDK code',
                desc: 'Download Parquet, CSV, or JSONL files—or copy live-synced Python, cURL, or TypeScript snippets.',
                action: 'Open Export →',
                view: 'export' as AppView,
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-surface border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-1.5">
                  <span className="font-mono text-mono-xs text-primary tabular-nums">{step.num}</span>
                  <h3 className="font-headline text-headline-sm text-on-surface">{step.title}</h3>
                  <p className="font-body text-[13px] leading-relaxed text-on-surface-variant">
                    {step.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(step.view)}
                  className="text-left text-label-sm text-primary hover:text-terracotta-hover transition-colors whitespace-nowrap"
                >
                  {step.action}
                </button>
              </div>
            ))}
          </section>

          {/* Search Results Mode */}
          {searchResults ? (
            <section className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4 border-b border-outline-variant pb-3">
                <h3 className="font-headline text-headline-sm text-on-surface">
                  Search results for &ldquo;{searchQuery.trim()}&rdquo;
                </h3>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-label-sm text-primary hover:text-terracotta-hover"
                >
                  Clear search
                </button>
              </div>

              {searchResults.matchedAnnotations.length === 0 &&
              searchResults.matchedGlossary.length === 0 &&
              searchResults.matchedTasks.length === 0 ? (
                <div className="py-10 text-center flex flex-col items-center gap-2">
                  <p className="font-headline text-headline-sm text-on-surface">
                    No matching manual topics
                  </p>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Try searching for &ldquo;schema&rdquo;, &ldquo;Parquet&rdquo;, &ldquo;privacy&rdquo;, &ldquo;inspector&rdquo;, or &ldquo;seed&rdquo;.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {searchResults.matchedAnnotations.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <h4 className="font-body text-label-sm text-on-surface-variant">
                        Annotated UI controls ({searchResults.matchedAnnotations.length})
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {searchResults.matchedAnnotations.map((item) => (
                          <div
                            key={`${item.chapter}-${item.id}`}
                            className="p-4 rounded border border-outline-variant bg-background flex flex-col justify-between gap-3"
                          >
                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-primary text-on-primary font-mono text-[11px] inline-flex items-center justify-center shrink-0">
                                  {item.id}
                                </span>
                                <span className="font-headline text-label-lg text-on-surface">
                                  {item.title}
                                </span>
                              </div>
                              <p className="text-caption font-mono text-on-surface-muted">
                                {item.regionLabel}
                              </p>
                              <p className="text-[13px] text-on-surface-variant leading-relaxed">
                                {item.howToUse}
                              </p>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant">
                              <button
                                type="button"
                                onClick={() => {
                                  setSearchQuery('');
                                  setChapter(item.chapter);
                                  setSelectedPin(item.id);
                                }}
                                className="text-label-sm text-on-surface-variant hover:text-on-surface underline underline-offset-4"
                              >
                                Show on UI diagram
                              </button>
                              <button
                                type="button"
                                onClick={() => runAnnotationAction(item.actionType)}
                                className="text-label-sm text-primary hover:text-terracotta-hover"
                              >
                                {item.actionLabel}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.matchedGlossary.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <h4 className="font-body text-label-sm text-on-surface-variant">
                        Glossary ({searchResults.matchedGlossary.length})
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {searchResults.matchedGlossary.map((g) => (
                          <div key={g.term} className="p-4 rounded border border-outline-variant bg-background flex flex-col gap-1">
                            <span className="font-headline text-label-lg text-on-surface">{g.term}</span>
                            <span className="font-mono text-[11px] text-chart-teal">{g.target}</span>
                            <p className="text-[13px] text-on-surface-variant mt-1">{g.plain}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.matchedTasks.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <h4 className="font-body text-label-sm text-on-surface-variant">
                        Common tasks ({searchResults.matchedTasks.length})
                      </h4>
                      <div className="flex flex-col gap-2.5">
                        {searchResults.matchedTasks.map((t) => (
                          <div key={t.question} className="p-4 rounded border border-outline-variant bg-background flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <p className="font-headline text-label-lg text-on-surface">{t.question}</p>
                              <p className="text-[13px] text-on-surface-variant mt-0.5">{t.answer}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onNavigate(t.view)}
                              className="text-label-sm text-primary hover:text-terracotta-hover whitespace-nowrap shrink-0"
                            >
                              {t.actionLabel}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          ) : (
            <>
              {/* Chapter Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-3">
                <div
                  role="tablist"
                  aria-label="Manual chapters"
                  className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded bg-surface-sidebar border border-outline-variant"
                >
                  {(
                    [
                      { id: 'workspace', label: '1. Main Workspace (8 pins)' },
                      { id: 'quality', label: '2. Quality & Privacy (4 pins)' },
                      { id: 'progress-export', label: '3. Progress & Export (5 pins)' },
                      { id: 'glossary', label: '4. Glossary & FAQ' },
                    ] as const
                  ).map((tab) => {
                    const active = chapter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleChapterChange(tab.id)}
                        className={`px-3 py-1.5 rounded text-label-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-surface text-on-surface border border-outline-variant'
                            : 'text-on-surface-variant hover:text-on-surface border border-transparent'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {chapter !== 'glossary' && (
                  <p className="text-caption text-on-surface-variant">
                    Click any numbered pin on the diagram or list to inspect it
                  </p>
                )}
              </div>

              {/* CHAPTER 1–3: INTERACTIVE ANNOTATED UI BLUEPRINT + SYNCHRONIZED LEGEND */}
              {chapter !== 'glossary' && activeItem && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  {/* Left: Annotated Miniature UI Schematic */}
                  <div className="xl:col-span-7 bg-surface border border-outline-variant rounded-md p-4 sm:p-5 flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-headline text-label-lg text-on-surface">
                        {chapter === 'workspace'
                          ? 'Annotated Map · Main Workspace'
                          : chapter === 'quality'
                          ? 'Annotated Map · Quality & Privacy Report'
                          : 'Annotated Map · Live Monitor & Export Studio'}
                      </span>
                      <span className="font-mono text-[11px] text-on-surface-muted tabular-nums">
                        Pin {selectedPin} of {currentAnnotations.length}
                      </span>
                    </div>

                    {/* WORKSPACE ANNOTATED DIAGRAM */}
                    {chapter === 'workspace' && (
                      <div className="rounded border border-outline-variant bg-background p-2.5 sm:p-3">
                        <div className="grid grid-cols-12 gap-2 min-h-[370px]">
                          {/* Mini Sidebar (Cols 1-3) */}
                          <div className="col-span-3 bg-surface-sidebar border border-outline-variant rounded p-2 flex flex-col gap-2">
                            <div className="flex items-center gap-1.5 px-1">
                              <span className="w-3 h-3 rounded-sm bg-terracotta/80 shrink-0" />
                              <span className="text-[10px] font-semibold text-on-surface truncate">
                                Synthetic Studio
                              </span>
                            </div>

                            {/* Pin 1: New generation */}
                            <button
                              type="button"
                              onClick={() => setSelectedPin(1)}
                              className={`relative w-full text-left px-2 py-1.5 rounded bg-surface border text-[10px] font-medium text-on-surface ${zoneHighlight(1)}`}
                            >
                              + New generation
                              <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(1)}`}>1</span>
                            </button>

                            {/* Pin 2: Nav & Recent runs */}
                            <button
                              type="button"
                              onClick={() => setSelectedPin(2)}
                              className={`relative flex-1 text-left p-1.5 rounded border flex flex-col gap-1 ${zoneHighlight(2)}`}
                            >
                              <span className="text-[9px] text-on-surface-variant">Projects</span>
                              <span className="text-[9px] text-on-surface-variant">History</span>
                              <span className="text-[9px] text-on-surface-variant">Datasets</span>
                              <span className="text-[9px] text-on-surface-variant">Templates</span>
                              <span className="text-[9px] text-primary font-medium">User manual</span>
                              <div className="mt-2 pt-1.5 border-t border-outline-variant flex flex-col gap-1">
                                <span className="text-[8px] font-mono text-on-surface-muted">Recent runs</span>
                                <span className="text-[9px] bg-surface-hover rounded px-1 py-0.5 text-on-surface truncate">
                                  Patient records v3
                                </span>
                                <span className="text-[9px] text-on-surface-variant truncate px-1">
                                  IoT sensor stream
                                </span>
                                <span className="text-[9px] text-on-surface-variant truncate px-1">
                                  Product photos
                                </span>
                              </div>
                              <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(2)}`}>2</span>
                            </button>
                          </div>

                          {/* Mini Center Workspace (Cols 4-8) */}
                          <div className="col-span-5 flex flex-col gap-2">
                            {/* Mini Header + Pin 8 */}
                            <div className="bg-surface border border-outline-variant rounded px-2 py-1.5 flex items-center justify-between gap-1">
                              <span className="text-[10px] font-semibold text-on-surface truncate">
                                Patient records v3
                              </span>
                              <button
                                type="button"
                                onClick={() => setSelectedPin(8)}
                                className={`relative px-1.5 py-0.5 rounded border text-[9px] text-on-surface-variant ${zoneHighlight(8)}`}
                              >
                                Guide · Panel
                                <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(8)}`}>8</span>
                              </button>
                            </div>

                            {/* Pin 3: Schema & Constraint Card */}
                            <button
                              type="button"
                              onClick={() => setSelectedPin(3)}
                              className={`relative text-left bg-surface border rounded p-2 flex flex-col gap-1.5 ${zoneHighlight(3)}`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-semibold text-on-surface">
                                  Proposed schema
                                </span>
                                <span className="text-[8px] font-mono text-on-surface-muted">Run 12 · v3</span>
                              </div>
                              <div className="grid grid-cols-3 gap-1 text-[8px] font-mono text-on-surface-variant bg-surface-subtle p-1 rounded">
                                <span>age</span>
                                <span>int32</span>
                                <span>[18, 89]</span>
                                <span>hba1c</span>
                                <span>float</span>
                                <span>corr 0.68</span>
                              </div>
                              <div className="flex items-center gap-1.5 pt-0.5">
                                <span className="px-1.5 py-0.5 rounded bg-primary text-on-primary text-[8px]">
                                  Approve &amp; run
                                </span>
                                <span className="px-1.5 py-0.5 rounded border border-outline-variant text-[8px] text-on-surface">
                                  Edit schema
                                </span>
                              </div>
                              <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(3)}`}>3</span>
                            </button>

                            {/* Pin 4: Live Progress Card */}
                            <button
                              type="button"
                              onClick={() => setSelectedPin(4)}
                              className={`relative text-left bg-surface border rounded p-2 flex flex-col gap-1 ${zoneHighlight(4)}`}
                            >
                              <div className="flex items-center justify-between text-[9px]">
                                <span className="font-medium text-on-surface">Generating 50,000 rows</span>
                                <span className="font-mono text-primary tabular-nums">62%</span>
                              </div>
                              <div className="h-1.5 w-full bg-surface-subtle rounded-full overflow-hidden">
                                <div className="h-full w-[62%] bg-terracotta rounded-full" />
                              </div>
                              <span className="text-[8px] text-on-surface-muted">Click to open full monitor →</span>
                              <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(4)}`}>4</span>
                            </button>

                            {/* Pin 5: Quick Action Chips */}
                            <button
                              type="button"
                              onClick={() => setSelectedPin(5)}
                              className={`relative text-left border rounded p-1.5 flex flex-wrap gap-1 ${zoneHighlight(5)}`}
                            >
                              <span className="px-1.5 py-0.5 rounded bg-surface border border-outline-variant text-[8px] text-on-surface-variant">
                                Tighten ε to 0.8
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-surface border border-outline-variant text-[8px] text-on-surface-variant">
                                Add BMI column
                              </span>
                              <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(5)}`}>5</span>
                            </button>

                            {/* Pin 6: Modality & Composer */}
                            <button
                              type="button"
                              onClick={() => setSelectedPin(6)}
                              className={`relative mt-auto text-left bg-surface border rounded p-2 flex flex-col gap-1.5 ${zoneHighlight(6)}`}
                            >
                              <div className="flex items-center gap-1 text-[8px]">
                                <span className="px-1.5 py-0.5 rounded bg-surface-subtle border border-outline-variant font-medium text-on-surface">
                                  Tabular
                                </span>
                                <span className="px-1.5 py-0.5 text-on-surface-muted">Time-series</span>
                                <span className="px-1.5 py-0.5 text-on-surface-muted">Image</span>
                              </div>
                              <div className="flex items-center justify-between text-[9px] text-on-surface-muted pt-1 border-t border-outline-variant">
                                <span>Describe the data you need...</span>
                                <span className="w-4 h-4 rounded-full bg-terracotta text-on-terracotta inline-flex items-center justify-center text-[9px]">
                                  ↑
                                </span>
                              </div>
                              <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(6)}`}>6</span>
                            </button>
                          </div>

                          {/* Mini Right Inspector (Cols 9-12) — Pin 7 */}
                          <button
                            type="button"
                            onClick={() => setSelectedPin(7)}
                            className={`relative col-span-4 text-left bg-surface border rounded p-2 flex flex-col gap-2 ${zoneHighlight(7)}`}
                          >
                            <div className="flex items-center justify-between text-[8px] font-medium border-b border-outline-variant pb-1.5">
                              <span className="text-on-surface-muted">Spec</span>
                              <span className="text-on-surface border-b border-terracotta pb-0.5">Preview</span>
                              <span className="text-on-surface-muted">Quality</span>
                              <span className="text-on-surface-muted">Export</span>
                            </div>
                            <div className="bg-background border border-outline-variant rounded p-1.5">
                              <svg viewBox="0 0 120 48" className="w-full h-11" aria-hidden="true">
                                <path
                                  d="M4,42 C24,38 42,14 62,12 C82,10 98,32 116,40"
                                  fill="none"
                                  stroke="#2E7D7B"
                                  strokeWidth="2"
                                />
                                <path
                                  d="M4,42 C24,40 44,16 64,14 C84,12 100,34 116,40"
                                  fill="none"
                                  stroke="#5B6B79"
                                  strokeWidth="1.5"
                                  strokeDasharray="3 2"
                                />
                              </svg>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <div className="bg-surface-subtle rounded p-1.5">
                                <div className="text-[8px] text-on-surface-muted">Fidelity</div>
                                <div className="font-mono text-[11px] font-medium text-on-surface">94%</div>
                              </div>
                              <div className="bg-surface-subtle rounded p-1.5">
                                <div className="text-[8px] text-on-surface-muted">Privacy</div>
                                <div className="font-mono text-[11px] font-medium text-success">97%</div>
                              </div>
                            </div>
                            <div className="mt-auto text-[8px] font-mono text-on-surface-muted bg-background border border-outline-variant rounded p-1.5">
                              row_30998 · age 54 · E11.9<br />
                              row_30999 · age 41 · I10
                            </div>
                            <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(7)}`}>7</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* QUALITY & PRIVACY ANNOTATED DIAGRAM */}
                    {chapter === 'quality' && (
                      <div className="rounded border border-outline-variant bg-background p-3 flex flex-col gap-3">
                        {/* Header + Pin 4 */}
                        <div className="flex items-center justify-between bg-surface border border-outline-variant rounded px-3 py-2">
                          <span className="text-[11px] font-semibold text-on-surface">
                            Quality &amp; privacy report · Patient records v3
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedPin(4)}
                            className={`relative px-2.5 py-1 rounded bg-surface border text-[10px] font-medium text-on-surface ${zoneHighlight(4)}`}
                          >
                            Export audit JSON
                            <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(4)}`}>4</span>
                          </button>
                        </div>

                        {/* Pin 1: 3 KPI Cards */}
                        <button
                          type="button"
                          onClick={() => setSelectedPin(1)}
                          className={`relative text-left grid grid-cols-3 gap-2.5 p-2 rounded border bg-surface ${zoneHighlight(1)}`}
                        >
                          <div className="p-2 rounded bg-background border border-outline-variant">
                            <div className="text-[9px] text-on-surface-muted">Fidelity</div>
                            <div className="font-mono text-[15px] font-semibold text-on-surface tabular-nums">94%</div>
                          </div>
                          <div className="p-2 rounded bg-background border border-outline-variant">
                            <div className="text-[9px] text-on-surface-muted">Privacy</div>
                            <div className="font-mono text-[15px] font-semibold text-success tabular-nums">97%</div>
                          </div>
                          <div className="p-2 rounded bg-background border border-outline-variant">
                            <div className="text-[9px] text-on-surface-muted">Validity</div>
                            <div className="font-mono text-[15px] font-semibold text-on-surface tabular-nums">99.8%</div>
                          </div>
                          <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(1)}`}>1</span>
                        </button>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* Pin 2: Distribution Bars */}
                          <button
                            type="button"
                            onClick={() => setSelectedPin(2)}
                            className={`relative text-left bg-surface border rounded p-3 flex flex-col gap-2 ${zoneHighlight(2)}`}
                          >
                            <span className="text-[10px] font-semibold text-on-surface">
                              Real vs. Synthetic overlap
                            </span>
                            <div className="flex items-end gap-2.5 h-24 pt-2 px-1">
                              {[
                                { r: 42, s: 44 },
                                { r: 78, s: 75 },
                                { r: 92, s: 90 },
                                { r: 64, s: 67 },
                                { r: 35, s: 36 },
                              ].map((bar, i) => (
                                <div key={i} className="flex-1 flex items-end gap-0.5 h-full">
                                  <div
                                    className="flex-1 bg-chart-slate rounded-t-sm"
                                    style={{ height: `${bar.r}%` }}
                                  />
                                  <div
                                    className="flex-1 bg-chart-teal rounded-t-sm"
                                    style={{ height: `${bar.s}%` }}
                                  />
                                </div>
                              ))}
                            </div>
                            <span className="text-[9px] font-mono text-on-surface-muted">
                              Slate = Real · Teal = Synthetic
                            </span>
                            <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(2)}`}>2</span>
                          </button>

                          {/* Pin 3: Privacy Guardrails */}
                          <button
                            type="button"
                            onClick={() => setSelectedPin(3)}
                            className={`relative text-left bg-surface border rounded p-3 flex flex-col gap-2 ${zoneHighlight(3)}`}
                          >
                            <span className="text-[10px] font-semibold text-on-surface">
                              Privacy &amp; leakage checks
                            </span>
                            <div className="flex flex-col gap-1.5 text-[10px]">
                              <div className="flex items-center justify-between border-b border-outline-variant pb-1">
                                <span className="text-on-surface-variant">Exact matches</span>
                                <span className="font-mono text-success">0 · Pass</span>
                              </div>
                              <div className="flex items-center justify-between border-b border-outline-variant pb-1">
                                <span className="text-on-surface-variant">Median DCR</span>
                                <span className="font-mono text-success">0.19 · Pass</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-on-surface-variant">Privacy budget</span>
                                <span className="font-mono text-on-surface">ε = 1.2</span>
                              </div>
                            </div>
                            <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(3)}`}>3</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* PROGRESS & EXPORT ANNOTATED DIAGRAM */}
                    {chapter === 'progress-export' && (
                      <div className="rounded border border-outline-variant bg-background p-3 flex flex-col gap-3">
                        {/* Top half: Progress Monitor */}
                        <div className="bg-surface border border-outline-variant rounded p-3 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-semibold text-on-surface">
                              Generation Monitor
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedPin(1)}
                              className={`relative flex items-center gap-1.5 px-2 py-1 rounded border text-[9px] ${zoneHighlight(1)}`}
                            >
                              <span className="text-on-surface font-medium">Pause</span>
                              <span className="text-on-surface-muted">·</span>
                              <span className="text-on-surface-variant">Cancel</span>
                              <span className="text-on-surface-muted">·</span>
                              <span className="text-primary">Restart</span>
                              <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(1)}`}>1</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedPin(2)}
                            className={`relative text-left p-2 rounded border bg-background flex flex-col gap-1.5 ${zoneHighlight(2)}`}
                          >
                            <div className="flex items-center justify-between text-[9px] font-mono">
                              <span className="text-on-surface">Batch 5 / 8 · Seed 4201</span>
                              <span className="text-primary">31,000 / 50,000 rows</span>
                            </div>
                            <div className="h-1.5 w-full bg-surface-subtle rounded-full overflow-hidden">
                              <div className="h-full w-[62%] bg-terracotta rounded-full" />
                            </div>
                            <div className="text-[8px] font-mono text-on-surface-muted">
                              14:20:09 · Batch 5 committed — privacy audit check passed
                            </div>
                            <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(2)}`}>2</span>
                          </button>
                        </div>

                        {/* Bottom half: Export & SDK */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-6 flex flex-col gap-2.5">
                            <button
                              type="button"
                              onClick={() => setSelectedPin(3)}
                              className={`relative text-left bg-surface border rounded p-2.5 flex flex-col gap-1.5 ${zoneHighlight(3)}`}
                            >
                              <span className="text-[10px] font-semibold text-on-surface">
                                Format selector
                              </span>
                              <div className="grid grid-cols-3 gap-1.5 text-[9px] font-mono">
                                <span className="p-1.5 rounded bg-terracotta-soft/50 border border-terracotta text-on-surface text-center">
                                  Parquet
                                </span>
                                <span className="p-1.5 rounded bg-background border border-outline-variant text-on-surface-variant text-center">
                                  CSV
                                </span>
                                <span className="p-1.5 rounded bg-background border border-outline-variant text-on-surface-variant text-center">
                                  JSONL
                                </span>
                              </div>
                              <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(3)}`}>3</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setSelectedPin(4)}
                              className={`relative text-left bg-surface border rounded p-2.5 flex flex-col gap-1.5 ${zoneHighlight(4)}`}
                            >
                              <span className="text-[9px] text-on-surface-variant">
                                ☑ Include YAML spec &amp; Audit JSON
                              </span>
                              <span className="px-2.5 py-1 rounded bg-primary text-on-primary text-[9px] font-medium text-center">
                                Generate export package
                              </span>
                              <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(4)}`}>4</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedPin(5)}
                            className={`relative sm:col-span-6 text-left bg-surface border rounded p-2.5 flex flex-col gap-1.5 ${zoneHighlight(5)}`}
                          >
                            <div className="flex items-center justify-between text-[9px] border-b border-outline-variant pb-1">
                              <span className="font-medium text-on-surface">Python · cURL · TS</span>
                              <span className="text-primary">Copy code</span>
                            </div>
                            <pre className="text-[8px] font-mono text-on-surface-variant leading-relaxed overflow-hidden">
{`from synth_studio import Client
df = client.export(
  run="patient-records-v3",
  format="parquet",
  seed=4201
)`}
                            </pre>
                            <span className={`absolute -top-2.5 -right-2.5 ${pinBadgeClass(5)}`}>5</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right: Selected Annotation Detail Card + Compact Numbered Index */}
                  <div className="xl:col-span-5 flex flex-col gap-4">
                    {/* Active Callout Detail */}
                    <article className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-mono text-[13px] font-semibold inline-flex items-center justify-center shrink-0 mt-0.5">
                            {activeItem.id}
                          </span>
                          <div>
                            <p className="font-mono text-[11px] text-on-surface-muted">
                              {activeItem.regionLabel}
                            </p>
                            <h3 className="font-headline text-[17px] font-semibold text-on-surface mt-0.5">
                              {activeItem.title}
                            </h3>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 text-[14px] leading-relaxed">
                        <div>
                          <p className="font-body text-label-sm text-on-surface mb-0.5">What it is</p>
                          <p className="text-on-surface-variant">{activeItem.whatItIs}</p>
                        </div>
                        <div>
                          <p className="font-body text-label-sm text-on-surface mb-0.5">How to use it</p>
                          <p className="text-on-surface-variant">{activeItem.howToUse}</p>
                        </div>
                        <div className="p-3 rounded bg-surface-subtle border border-outline-variant">
                          <p className="font-body text-label-sm text-on-surface mb-0.5">Tip</p>
                          <p className="text-[13px] text-on-surface-variant">{activeItem.proTip}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3 border-t border-outline-variant">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={selectedPin <= 1}
                            onClick={() => setSelectedPin((p) => Math.max(1, p - 1))}
                            className="px-2.5 py-1.5 rounded border border-outline-variant text-label-sm text-on-surface disabled:opacity-40 hover:bg-surface-subtle transition-colors"
                          >
                            Prev
                          </button>
                          <button
                            type="button"
                            disabled={selectedPin >= currentAnnotations.length}
                            onClick={() =>
                              setSelectedPin((p) => Math.min(currentAnnotations.length, p + 1))
                            }
                            className="px-2.5 py-1.5 rounded border border-outline-variant text-label-sm text-on-surface disabled:opacity-40 hover:bg-surface-subtle transition-colors"
                          >
                            Next
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => runAnnotationAction(activeItem.actionType)}
                          className="text-label-sm font-medium text-primary hover:text-terracotta-hover transition-colors whitespace-nowrap"
                        >
                          {activeItem.actionLabel}
                        </button>
                      </div>
                    </article>

                    {/* Clickable Index of All Pins in Current Chapter */}
                    <div className="bg-surface border border-outline-variant rounded-md divide-y divide-outline-variant overflow-hidden">
                      {currentAnnotations.map((item) => {
                        const isSelected = item.id === selectedPin;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedPin(item.id)}
                            className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                              isSelected
                                ? 'bg-surface-subtle text-on-surface'
                                : 'text-on-surface-variant hover:bg-surface-subtle/60 hover:text-on-surface'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-full font-mono text-[11px] inline-flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'bg-primary text-on-primary'
                                    : 'bg-background border border-outline-variant text-on-surface-variant'
                                }`}
                              >
                                {item.id}
                              </span>
                              <span className="text-[13px] font-medium truncate">{item.title}</span>
                            </span>
                            <span className="font-mono text-[11px] text-on-surface-muted shrink-0 hidden sm:inline">
                              {item.regionLabel.split('·')[0].trim()}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* CHAPTER 4: GLOSSARY & COMMON TASKS */}
              {chapter === 'glossary' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 flex flex-col gap-4">
                    <h3 className="font-headline text-headline-md text-on-surface">
                      Plain-English Metric Glossary
                    </h3>
                    <div className="bg-surface border border-outline-variant rounded-md divide-y divide-outline-variant">
                      {GLOSSARY_TERMS.map((item) => (
                        <div key={item.term} className="p-4 sm:p-5 flex flex-col gap-1.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="font-headline text-headline-sm text-on-surface">
                              {item.term}
                            </h4>
                            <span className="font-mono text-[12px] text-chart-teal tabular-nums">
                              {item.target}
                            </span>
                          </div>
                          <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                            {item.plain}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 flex flex-col gap-4">
                    <h3 className="font-headline text-headline-md text-on-surface">
                      Common &ldquo;How do I…?&rdquo; shortcuts
                    </h3>
                    <div className="flex flex-col gap-3">
                      {COMMON_TASKS.map((task) => (
                        <div
                          key={task.question}
                          className="bg-surface border border-outline-variant rounded-md p-4 flex flex-col gap-2"
                        >
                          <p className="font-headline text-label-lg text-on-surface">
                            {task.question}
                          </p>
                          <p className="text-[13px] leading-relaxed text-on-surface-variant">
                            {task.answer}
                          </p>
                          <button
                            type="button"
                            onClick={() => onNavigate(task.view)}
                            className="text-left text-label-sm text-primary hover:text-terracotta-hover pt-1"
                          >
                            {task.actionLabel}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
