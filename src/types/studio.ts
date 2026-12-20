export type Modality = 'tabular' | 'time-series' | 'image';

export type AppView =
  | 'landing'
  | 'workspace'
  | 'projects'
  | 'history'
  | 'datasets'
  | 'templates'
  | 'progress'
  | 'quality'
  | 'export'
  | 'api-usage'
  | 'manual';

export type InspectorTab = 'spec' | 'preview' | 'quality' | 'export';

export type RunStatus = 'active' | 'paused' | 'completed' | 'draft' | 'cancelled';

export interface SchemaRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface EditableSpecItem {
  key: string;
  value: string;
  editable?: boolean;
}

export interface FidelityColumnRow {
  column: string;
  metric: string;
  score: number;
  drift: number;
  status: 'Pass' | 'Review';
}

export interface PrivacyCheckRow {
  label: string;
  value: string;
  status: 'Pass' | 'Low' | 'Review';
}

export interface DistributionBin {
  label: string;
  realPct: number;
  synthPct: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  attachment?: string;
}

export interface SampleImageItem {
  id: string;
  src: string;
  alt: string;
  label: string;
  category: string;
  resolution: string;
  lighting: string;
  clipScore: string;
}

export interface GenerationRun {
  id: string;
  slug: string;
  name: string;
  runLabel: string;
  modality: Modality;
  status: RunStatus;
  progress: number;
  targetCount: number;
  currentCount: number;
  volumeLabel: string;
  unitLabel: string;
  rowsPerSec: number;
  elapsedSec: number;
  etaSec: number;
  seed: number;
  summary: string;
  createdLabel: string;
  shortAge: string;
  fidelity: number;
  privacy: number;
  constraintValidity: number;
  ksAvgLabel: string;
  dcrLabel: string;
  validSummaryLabel: string;
  schemaTitle: string;
  schemaHeaders: [string, string, string];
  schemaRows: SchemaRow[];
  editableSpec: EditableSpecItem[];
  quickActions: string[];
  messages: ChatMessage[];
  logs: { time: string; message: string; active?: boolean }[];
  correlation: boolean;
  constraints: string[];
  backdrop?: string;
  anomalyRate?: number;
  batchCurrent: number;
  batchTotal: number;
  inSidebarRecent?: boolean;
  qualitySummary: string;
  distributionTitle: string;
  distributionBins: DistributionBin[];
  privacyChecks: PrivacyCheckRow[];
  columnFidelity: FidelityColumnRow[];
  sampleImages?: SampleImageItem[];
  fileSizes: {
    parquet: string;
    csv: string;
    jsonl: string;
  };
}

export interface StudioProject {
  id: string;
  name: string;
  modality: Modality;
  activeRunId: string;
  latestRunLabel: string;
  description: string;
  runsCount: number;
  fidelity: number;
  privacy: number;
  badgeText: string;
  updatedLabel: string;
  dotColor: 'terracotta' | 'chart-teal' | 'chart-slate' | 'success';
  actionLabel: string;
  targetView: AppView;
}

export type HistoryEventType = 'generation' | 'schema' | 'privacy' | 'export';

export interface HistoryEvent {
  id: string;
  dayGroup: string;
  time: string;
  type: HistoryEventType;
  title: string;
  runLabel: string;
  runId: string;
  statusPill?: string;
  statusTone?: 'terracotta' | 'success';
  dotColor: 'terracotta' | 'chart-slate' | 'success' | 'chart-teal';
  description: string;
  tags: string[];
  actionLabel?: string;
  targetView?: AppView;
}

export interface TemplateItem {
  id: string;
  modality: Modality;
  volumeLabel: string;
  title: string;
  description: string;
  metaLabel: string;
  prompt: string;
  schemaHeaders: [string, string, string];
  schemaRows: SchemaRow[];
  constraints: string[];
  targetCount: number;
  unitLabel: string;
}

export interface ApiKeyItem {
  id: string;
  name: string;
  masked: string;
  fullPreview: string;
  status: 'Active' | 'Revoked';
  lastUsed: string;
  createdAt: string;
}

export interface UsageDayPoint {
  dateLabel: string;
  shortLabel?: string;
  tabularSeries: number;
  images: number;
  isToday?: boolean;
}

export interface InvoiceItem {
  id: string;
  period: string;
  amount: string;
  status: 'Paid' | 'Pending';
}

export interface StudioState {
  activeView: AppView;
  activeRunId: string;
  inspectorTab: InspectorTab;
  inspectorOpen: boolean;
  runs: GenerationRun[];
  projects: StudioProject[];
  history: HistoryEvent[];
  apiKeys: ApiKeyItem[];
  invoices: InvoiceItem[];
  monthlyRowsUsed: number;
  monthlyRowsLimit: number;
  imageCreditsUsed: number;
  imageCreditsLimit: number;
  cycleSpendBase: number;
  cycleSpendBurst: number;
  planName: string;
  planPrice: string;
  paymentLast4: string;
  paymentExp: string;
  billingEmail: string;
  isNewDraft: boolean;
}
