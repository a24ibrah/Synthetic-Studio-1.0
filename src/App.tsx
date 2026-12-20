import { useEffect, useState, useCallback, useRef } from 'react';
import {
  AppView,
  GenerationRun,
  HistoryEvent,
  InspectorTab,
  Modality,
  SchemaRow,
  StudioProject,
  StudioState,
  TemplateItem,
} from './types/studio';
import { INITIAL_STATE, PRODUCT_IMAGES, SEED_TEMPLATES } from './data/seedData';
import { Sidebar } from './components/Sidebar';
import { WorkspaceView } from './components/WorkspaceView';
import { ProjectsView } from './components/ProjectsView';
import { DatasetsView } from './components/DatasetsView';
import { HistoryView } from './components/HistoryView';
import { TemplatesView } from './components/TemplatesView';
import { ProgressView } from './components/ProgressView';
import { QualityView } from './components/QualityView';
import { ExportView } from './components/ExportView';
import { ApiUsageView } from './components/ApiUsageView';
import { LandingView } from './components/LandingView';
import { UserManualView } from './components/UserManualView';
import { GuidedTourOverlay } from './components/GuidedTourOverlay';
import { Toast } from './components/Toast';

const STORAGE_KEY = 'synthetic_studio_state_v2';

const VALID_VIEWS: AppView[] = [
  'landing',
  'workspace',
  'projects',
  'history',
  'datasets',
  'templates',
  'progress',
  'quality',
  'export',
  'api-usage',
  'manual',
];

function nowTimeString(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function nowLogTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

function loadInitialState(): StudioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StudioState;
      if (parsed && Array.isArray(parsed.runs) && parsed.runs.length > 0) {
        return {
          ...INITIAL_STATE,
          ...parsed,
        };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_STATE;
}

export default function App() {
  const [state, setState] = useState<StudioState>(() => loadInitialState());
  const [liveRunIds, setLiveRunIds] = useState<string[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2800);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Sync initial view from URL hash if present
  useEffect(() => {
    const applyHash = () => {
      const h = window.location.hash.replace('#', '') as AppView;
      if (VALID_VIEWS.includes(h)) {
        setState((prev) => ({ ...prev, activeView: h, isNewDraft: false }));
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  // Live synthesis simulation ticker for runs triggered by user
  useEffect(() => {
    if (liveRunIds.length === 0) return;

    const interval = window.setInterval(() => {
      setState((prev) => {
        let changed = false;
        const completedIds: string[] = [];
        const newEvents: HistoryEvent[] = [];

        const nextRuns = prev.runs.map((run) => {
          if (!liveRunIds.includes(run.id) || run.status !== 'active') return run;
          changed = true;
          const stepPct = Math.min(100, run.progress + 4);
          const nextCount = Math.round((run.targetCount * stepPct) / 100);
          const nextElapsed = run.elapsedSec + 1;
          const remainingRatio = (100 - stepPct) / Math.max(stepPct, 1);
          const nextEta = stepPct >= 100 ? 0 : Math.max(1, Math.round(nextElapsed * remainingRatio));
          const nextBatch = Math.min(
            run.batchTotal,
            Math.max(1, Math.ceil((stepPct / 100) * run.batchTotal))
          );

          const logs = [...run.logs];
          if (stepPct === 100) {
            completedIds.push(run.id);
            logs.push({
              time: nowLogTime(),
              message: `Completed ${run.targetCount.toLocaleString()} ${run.unitLabel} — privacy audit passed (${run.privacy}%)`,
            });
            newEvents.push({
              id: `ev-${Date.now()}-${run.id}`,
              dayGroup: 'Today — Dec 19',
              time: nowTimeString(),
              type: 'generation',
              title: `Generation completed · ${run.name}`,
              runLabel: run.runLabel,
              runId: run.id,
              statusPill: 'Completed',
              statusTone: 'success',
              dotColor: 'success',
              description: `Synthesized ${run.targetCount.toLocaleString()} ${run.unitLabel} (seed ${run.seed}) with fidelity ${run.fidelity}% and privacy ${run.privacy}%.`,
              tags: [run.modality === 'time-series' ? 'Time-series' : run.modality === 'image' ? 'Image' : 'Tabular', run.volumeLabel],
              actionLabel: 'View report →',
              targetView: 'quality',
            });
          } else if (nextBatch > run.batchCurrent) {
            logs.push({
              time: nowLogTime(),
              message: `Batch ${nextBatch}/${run.batchTotal} (${nextCount.toLocaleString()} ${run.unitLabel}) committed`,
              active: true,
            });
          }

          return {
            ...run,
            progress: stepPct,
            currentCount: nextCount,
            elapsedSec: nextElapsed,
            etaSec: nextEta,
            batchCurrent: nextBatch,
            status: (stepPct >= 100 ? 'completed' : 'active') as 'completed' | 'active',
            createdLabel: stepPct >= 100 ? 'Just now' : `Running (${stepPct}%)`,
            logs: logs.map((l, i) => ({ ...l, active: i === logs.length - 1 && stepPct < 100 })),
          };
        });

        if (completedIds.length > 0) {
          setLiveRunIds((ids) => ids.filter((id) => !completedIds.includes(id)));
          const completedName = nextRuns.find((r) => r.id === completedIds[0])?.name;
          if (completedName) showToast(`${completedName} finished generating`);
        }

        if (!changed) return prev;
        return {
          ...prev,
          runs: nextRuns,
          history: newEvents.length > 0 ? [...newEvents, ...prev.history] : prev.history,
        };
      });
    }, 900);

    return () => window.clearInterval(interval);
  }, [liveRunIds, showToast]);

  const activeRun =
    state.runs.find((r) => r.id === state.activeRunId) ?? state.runs[0];

  const usagePct = Math.min(
    100,
    Math.round((state.monthlyRowsUsed / state.monthlyRowsLimit) * 100)
  );

  const navigate = useCallback((view: AppView) => {
    window.location.hash = view;
    setState((prev) => ({
      ...prev,
      activeView: view,
      isNewDraft: view === 'workspace' ? prev.isNewDraft : false,
    }));
  }, []);

  const selectRun = useCallback((runId: string, view: AppView = 'workspace') => {
    window.location.hash = view;
    setState((prev) => ({
      ...prev,
      activeRunId: runId,
      activeView: view,
      isNewDraft: false,
    }));
  }, []);

  const handleNewGeneration = () => {
    window.location.hash = 'workspace';
    setState((prev) => ({
      ...prev,
      activeView: 'workspace',
      isNewDraft: true,
    }));
  };

  const handleResetWorkspace = () => {
    localStorage.removeItem(STORAGE_KEY);
    setLiveRunIds([]);
    setState(INITIAL_STATE);
    showToast('Workspace reset to default Stitch sample data');
  };

  const handleSwitchModalityRun = (modality: Modality) => {
    const match = state.runs.find((r) => r.modality === modality);
    if (match) {
      selectRun(match.id, 'workspace');
    }
  };

  const handleStartTour = () => {
    window.location.hash = 'workspace';
    setState((prev) => ({
      ...prev,
      activeView: 'workspace',
      isNewDraft: false,
      inspectorOpen: true,
    }));
    setTourOpen(true);
  };

  const handleLaunchInspectorTab = (tab: InspectorTab) => {
    window.location.hash = 'workspace';
    setState((prev) => ({
      ...prev,
      activeView: 'workspace',
      isNewDraft: false,
      inspectorOpen: true,
      inspectorTab: tab,
    }));
  };

  const handleCreateRunFromPrompt = (
    promptText: string,
    modality: Modality,
    attachment?: string
  ) => {
    const runNum = state.runs.length + 7;
    const id = `run-${Date.now()}`;
    const shortTitle =
      promptText
        .replace(/^(generate|create|synthesize|build)\s+/i, '')
        .split(' ')
        .slice(0, 4)
        .join(' ')
        .replace(/[,.;:]+$/, '') || 'Custom dataset';
    const title = shortTitle.charAt(0).toUpperCase() + shortTitle.slice(1);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '_');

    const numMatch = promptText.match(/(\d[\d,]*)/);
    const parsedTarget = numMatch ? Math.min(250000, Math.max(100, Number(numMatch[1].replace(/,/g, '')))) : modality === 'image' ? 2000 : 25000;
    const unitLabel = modality === 'image' ? 'images' : modality === 'time-series' ? 'timesteps' : 'rows';

    const newRun: GenerationRun = {
      id,
      slug,
      name: title,
      runLabel: `Run ${runNum} · v1`,
      modality,
      status: 'active',
      progress: 18,
      targetCount: parsedTarget,
      currentCount: Math.round(parsedTarget * 0.18),
      volumeLabel: `${parsedTarget.toLocaleString()} ${unitLabel}`,
      unitLabel,
      rowsPerSec: modality === 'image' ? 40 : 1450,
      elapsedSec: 4,
      etaSec: 18,
      seed: 42,
      summary: `${modality === 'image' ? '512×512 PNG · studio' : modality === 'time-series' ? '4 channels · 1Hz' : '5 columns · correlated'} · seed 42`,
      createdLabel: 'Running (18%)',
      shortAge: 'Now',
      fidelity: 93,
      privacy: 97,
      constraintValidity: 100,
      ksAvgLabel: modality === 'image' ? 'CLIP diversity avg 0.90' : 'KS marginal avg 0.934',
      dcrLabel: 'DCR 5th percentile 0.192',
      validSummaryLabel: `${parsedTarget.toLocaleString()} / ${parsedTarget.toLocaleString()} ${unitLabel} valid`,
      schemaTitle: modality === 'time-series' ? 'Temporal spec' : modality === 'image' ? 'Generation spec' : 'Schema proposal',
      schemaHeaders: modality === 'tabular' ? ['Column', 'Type', 'Distribution'] : ['Parameter', 'Value', 'Constraint'],
      schemaRows:
        modality === 'time-series'
          ? [
              { col1: 'frequency', col2: `1 Hz (${parsedTarget.toLocaleString()} steps)`, col3: 'multi-channel' },
              { col1: 'channels', col2: 'temp_c, vib_rms, rpm', col3: 'lag-1 corr ≥ 0.85' },
              { col1: 'anomalies', col2: '3.0% fault_burst', col3: '45–180s window' },
            ]
          : modality === 'image'
          ? [
              { col1: 'resolution', col2: '512×512 PNG', col3: '1:1 aspect ratio' },
              { col1: 'lighting', col2: 'diffused_daylight', col3: 'soft ambient shadow' },
              { col1: 'backdrop', col2: 'warm_neutral', col3: 'centered subject' },
            ]
          : [
              { col1: 'record_id', col2: 'uuid', col3: 'Unique key' },
              { col1: 'cohort_age', col2: 'int32', col3: 'Normal(μ=48.5, σ=14.2)' },
              { col1: 'category_code', col2: 'categorical', col3: 'Weighted(12 classes)' },
              { col1: 'metric_value', col2: 'float32', col3: 'LogNormal(μ=120, σ=18)' },
            ],
      editableSpec:
        modality === 'image'
          ? [
              { key: 'images', value: parsedTarget.toLocaleString(), editable: true },
              { key: 'seed', value: '42', editable: true },
              { key: 'backdrop', value: 'warm_neutral', editable: true },
            ]
          : modality === 'time-series'
          ? [
              { key: 'timesteps', value: parsedTarget.toLocaleString(), editable: true },
              { key: 'seed', value: '42', editable: true },
              { key: 'anomaly_rate', value: '0.03', editable: true },
            ]
          : [
              { key: 'rows', value: parsedTarget.toLocaleString(), editable: true },
              { key: 'seed', value: '42', editable: true },
              { key: 'correlation', value: 'on', editable: true },
              { key: 'constraint', value: 'metric_value > 0', editable: true },
            ],
      quickActions:
        modality === 'image'
          ? ['Vary lighting', 'Add occlusion', 'More angles', 'Check FID']
          : modality === 'time-series'
          ? ['Shift seasonality', 'More anomalies', 'Extend horizon', 'Check DTW']
          : ['Add noise', 'More rows', 'Rebalance classes', 'Check privacy'],
      messages: [
        {
          id: `u-${Date.now()}`,
          role: 'user',
          text: promptText,
          timestamp: nowTimeString(),
          attachment,
        },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: `I have configured a ${modality} synthesis pipeline for ${parsedTarget.toLocaleString()} ${unitLabel}${attachment ? ` seeded from ${attachment}` : ''}. Batch sampling is underway and you can adjust any distribution parameter inline.`,
          timestamp: nowTimeString(),
        },
      ],
      logs: [
        { time: nowLogTime(), message: `Validated ${modality} spec & constraints` },
        { time: nowLogTime(), message: `Sampling batch 1/4 (${Math.round(parsedTarget * 0.18).toLocaleString()} ${unitLabel})...`, active: true },
      ],
      correlation: true,
      constraints: modality === 'image' ? ['aspect_ratio == 1:1'] : ['non_null == true'],
      backdrop: modality === 'image' ? 'warm_neutral' : undefined,
      anomalyRate: modality === 'time-series' ? 0.03 : undefined,
      batchCurrent: 1,
      batchTotal: 4,
      inSidebarRecent: true,
      qualitySummary: `Live evaluation for ${title} (${parsedTarget.toLocaleString()} ${unitLabel}, seed 42).`,
      distributionTitle: 'Primary feature vs. reference',
      distributionBins: [
        { label: 'Q1', realPct: 16, synthPct: 15.6 },
        { label: 'Q2', realPct: 26, synthPct: 26.8 },
        { label: 'Q3', realPct: 28, synthPct: 27.1 },
        { label: 'Q4', realPct: 19, synthPct: 19.4 },
        { label: 'Tail', realPct: 11, synthPct: 11.1 },
      ],
      privacyChecks: [
        { label: 'Distance to closest record', value: '0.192 (Pass)', status: 'Pass' },
        { label: 'NN adversarial accuracy', value: '0.50 (Pass)', status: 'Pass' },
        { label: 'Exact match rate', value: '0.00% (Pass)', status: 'Pass' },
        { label: 'Attribute disclosure risk', value: '1.0% (Low)', status: 'Low' },
      ],
      columnFidelity: [
        { column: modality === 'image' ? 'lighting_temp' : modality === 'time-series' ? 'temp_c' : 'cohort_age', metric: 'KS Complement', score: 94.2, drift: 0.014, status: 'Pass' },
        { column: modality === 'image' ? 'object_center' : modality === 'time-series' ? 'vib_rms' : 'metric_value', metric: 'TVD Complement', score: 92.8, drift: 0.018, status: 'Pass' },
      ],
      sampleImages: modality === 'image' ? PRODUCT_IMAGES : undefined,
      fileSizes: { parquet: '8.4 MB', csv: '21.6 MB', jsonl: '29.2 MB' },
    };

    const ev: HistoryEvent = {
      id: `ev-${Date.now()}`,
      dayGroup: 'Today — Dec 19',
      time: nowTimeString(),
      type: 'generation',
      title: `Generation run started · ${title}`,
      runLabel: newRun.runLabel,
      runId: newRun.id,
      statusPill: '18% active',
      statusTone: 'terracotta',
      dotColor: 'terracotta',
      description: promptText,
      tags: [modality === 'time-series' ? 'Time-series' : modality === 'image' ? 'Image' : 'Tabular', newRun.volumeLabel, 'by Maya Lin'],
      actionLabel: 'View progress →',
      targetView: 'progress',
    };

    setState((prev) => ({
      ...prev,
      runs: [newRun, ...prev.runs],
      activeRunId: newRun.id,
      activeView: 'workspace',
      isNewDraft: false,
      history: [ev, ...prev.history],
      monthlyRowsUsed: modality === 'image' ? prev.monthlyRowsUsed : prev.monthlyRowsUsed + parsedTarget,
      imageCreditsUsed: modality === 'image' ? prev.imageCreditsUsed + Math.min(200, Math.round(parsedTarget / 10)) : prev.imageCreditsUsed,
    }));
    setLiveRunIds((ids) => [...ids, newRun.id]);
    showToast(`Started ${title}`);
  };

  const handleSubmitPrompt = (text: string, modality: Modality, attachment?: string) => {
    if (state.isNewDraft) {
      handleCreateRunFromPrompt(text, modality, attachment);
      return;
    }

    const replyMap: string[] = [];
    const lower = text.toLowerCase();

    let nextTarget = activeRun.targetCount;
    let nextAnomaly = activeRun.anomalyRate;
    let nextSeed = activeRun.seed;

    if (lower.includes('noise')) {
      replyMap.push('Added calibrated differential privacy noise (σ = 0.04) to numeric marginals.');
    }
    if (lower.includes('more rows') || lower.includes('double')) {
      nextTarget = activeRun.targetCount * 2;
      replyMap.push(`Scaled target volume to ${nextTarget.toLocaleString()} ${activeRun.unitLabel}.`);
    }
    if (lower.includes('anomal')) {
      nextAnomaly = Math.min(0.15, Number(((activeRun.anomalyRate ?? 0.03) + 0.02).toFixed(2)));
      replyMap.push(`Increased anomaly burst rate to ${(nextAnomaly * 100).toFixed(0)}%.`);
    }
    if (lower.includes('seed')) {
      const m = text.match(/seed\s*=?\s*(\d+)/i);
      if (m) {
        nextSeed = Number(m[1]);
        replyMap.push(`Updated deterministic seed to ${nextSeed}.`);
      }
    }
    if (replyMap.length === 0) {
      replyMap.push(
        `Applied your refinement to ${activeRun.name}${attachment ? ` using ${attachment}` : ''}. Spec parameters and privacy thresholds are synced.`
      );
    }

    setState((prev) => ({
      ...prev,
      runs: prev.runs.map((r) => {
        if (r.id !== activeRun.id) return r;
        const updatedSpec = r.editableSpec.map((item) => {
          if (item.key === 'rows' || item.key === 'timesteps' || item.key === 'images') {
            return { ...item, value: nextTarget.toLocaleString() };
          }
          if (item.key === 'seed') return { ...item, value: String(nextSeed) };
          if (item.key === 'anomaly_rate' && nextAnomaly !== undefined) {
            return { ...item, value: String(nextAnomaly) };
          }
          return item;
        });
        return {
          ...r,
          targetCount: nextTarget,
          volumeLabel: `${nextTarget.toLocaleString()} ${r.unitLabel}`,
          seed: nextSeed,
          anomalyRate: nextAnomaly,
          editableSpec: updatedSpec,
          messages: [
            ...r.messages,
            {
              id: `u-${Date.now()}`,
              role: 'user',
              text,
              timestamp: nowTimeString(),
              attachment,
            },
            {
              id: `a-${Date.now() + 1}`,
              role: 'assistant',
              text: replyMap.join(' '),
              timestamp: nowTimeString(),
            },
          ],
        };
      }),
    }));
  };

  const handleQuickAction = (action: string) => {
    if (action === 'Check privacy' || action === 'Check DTW' || action === 'Check FID') {
      navigate('quality');
      return;
    }
    handleSubmitPrompt(action, activeRun.modality);
    showToast(`Applied: ${action}`);
  };

  const handleApproveSchema = () => {
    setState((prev) => {
      const ev: HistoryEvent = {
        id: `ev-${Date.now()}`,
        dayGroup: 'Today — Dec 19',
        time: nowTimeString(),
        type: 'schema',
        title: `Schema approved & run started · ${activeRun.name}`,
        runLabel: activeRun.runLabel,
        runId: activeRun.id,
        dotColor: 'chart-slate',
        description: `Approved ${activeRun.schemaRows.length}-field specification and started active batch synthesis.`,
        tags: [activeRun.modality, `seed ${activeRun.seed}`],
        actionLabel: 'View progress →',
        targetView: 'progress',
      };
      return {
        ...prev,
        runs: prev.runs.map((r) =>
          r.id === activeRun.id
            ? {
                ...r,
                status: 'active',
                progress: r.progress >= 100 ? 12 : r.progress,
                currentCount:
                  r.progress >= 100 ? Math.round(r.targetCount * 0.12) : r.currentCount,
                elapsedSec: r.progress >= 100 ? 2 : r.elapsedSec,
                logs: [
                  ...r.logs,
                  {
                    time: nowLogTime(),
                    message: 'Schema approved — continuing batch sampling...',
                    active: true,
                  },
                ],
              }
            : r
        ),
        history: [ev, ...prev.history],
      };
    });
    setLiveRunIds((ids) => (ids.includes(activeRun.id) ? ids : [...ids, activeRun.id]));
    showToast(`Running ${activeRun.name}`);
  };

  const handleSaveSchemaRows = (rows: SchemaRow[]) => {
    setState((prev) => ({
      ...prev,
      runs: prev.runs.map((r) => (r.id === activeRun.id ? { ...r, schemaRows: rows } : r)),
    }));
    showToast('Schema changes saved');
  };

  const handleUpdateSpecItem = (key: string, value: string) => {
    setState((prev) => ({
      ...prev,
      runs: prev.runs.map((r) => {
        if (r.id !== activeRun.id) return r;
        const nextSpec = r.editableSpec.map((item) =>
          item.key === key ? { ...item, value } : item
        );
        const numeric = Number(value.replace(/,/g, ''));
        return {
          ...r,
          editableSpec: nextSpec,
          targetCount:
            (key === 'rows' || key === 'timesteps' || key === 'images') && !Number.isNaN(numeric) && numeric > 0
              ? numeric
              : r.targetCount,
          volumeLabel:
            (key === 'rows' || key === 'timesteps' || key === 'images') && !Number.isNaN(numeric) && numeric > 0
              ? `${numeric.toLocaleString()} ${r.unitLabel}`
              : r.volumeLabel,
          seed: key === 'seed' && !Number.isNaN(numeric) ? numeric : r.seed,
          correlation: key === 'correlation' ? value.toLowerCase() === 'on' || value.toLowerCase() === 'true' : r.correlation,
          anomalyRate: key === 'anomaly_rate' && !Number.isNaN(numeric) ? numeric : r.anomalyRate,
          backdrop: key === 'backdrop' ? value : r.backdrop,
          constraints: key === 'constraint' ? [value] : r.constraints,
        };
      }),
    }));
    showToast(`Updated ${key} to ${value}`);
  };

  const handleCreateProject = (
    name: string,
    modality: Modality,
    description: string,
    badgeText: string
  ) => {
    const newProj: StudioProject = {
      id: `proj-${Date.now()}`,
      name,
      modality,
      activeRunId:
        state.runs.find((r) => r.modality === modality)?.id ?? state.runs[0].id,
      latestRunLabel: 'Ready for first generation',
      description,
      runsCount: 0,
      fidelity: 94,
      privacy: 98,
      badgeText,
      updatedLabel: 'Updated now',
      dotColor:
        modality === 'time-series'
          ? 'chart-teal'
          : modality === 'image'
          ? 'chart-slate'
          : 'terracotta',
      actionLabel: 'Open workspace →',
      targetView: 'workspace',
    };
    setState((prev) => ({
      ...prev,
      projects: [newProj, ...prev.projects],
    }));
    showToast(`Created project ${name}`);
  };

  const handleUseTemplate = (tpl: TemplateItem) => {
    handleCreateRunFromPrompt(tpl.prompt, tpl.modality);
    showToast(`Initialized workspace from ${tpl.title}`);
  };

  const handleTogglePause = () => {
    setState((prev) => ({
      ...prev,
      runs: prev.runs.map((r) => {
        if (r.id !== activeRun.id) return r;
        const nextStatus = r.status === 'paused' ? 'active' : 'paused';
        if (nextStatus === 'active') {
          setLiveRunIds((ids) => (ids.includes(r.id) ? ids : [...ids, r.id]));
        }
        return {
          ...r,
          status: nextStatus,
          logs: [
            ...r.logs,
            {
              time: nowLogTime(),
              message: nextStatus === 'paused' ? 'Run paused by user' : 'Run resumed by user',
              active: nextStatus === 'active',
            },
          ],
        };
      }),
    }));
  };

  const handleCancelRun = () => {
    setLiveRunIds((ids) => ids.filter((id) => id !== activeRun.id));
    setState((prev) => ({
      ...prev,
      runs: prev.runs.map((r) =>
        r.id === activeRun.id
          ? {
              ...r,
              status: 'cancelled',
              logs: [
                ...r.logs,
                { time: nowLogTime(), message: 'Run cancelled by user' },
              ],
            }
          : r
      ),
    }));
    showToast(`Cancelled ${activeRun.name}`);
  };

  const handleRestartRun = () => {
    setState((prev) => ({
      ...prev,
      runs: prev.runs.map((r) =>
        r.id === activeRun.id
          ? {
              ...r,
              status: 'active',
              progress: 12,
              currentCount: Math.round(r.targetCount * 0.12),
              elapsedSec: 1,
              batchCurrent: 1,
              logs: [
                { time: nowLogTime(), message: `Restarted synthesis (seed ${r.seed})` },
                { time: nowLogTime(), message: 'Sampling batch 1...', active: true },
              ],
            }
          : r
      ),
    }));
    setLiveRunIds((ids) => (ids.includes(activeRun.id) ? ids : [...ids, activeRun.id]));
    showToast(`Re-running ${activeRun.name}`);
  };

  const handleRecordExport = (formatLabel: string) => {
    const ev: HistoryEvent = {
      id: `ev-${Date.now()}`,
      dayGroup: 'Today — Dec 19',
      time: nowTimeString(),
      type: 'export',
      title: `Dataset exported to ${formatLabel} · ${activeRun.name}`,
      runLabel: activeRun.runLabel,
      runId: activeRun.id,
      dotColor: 'chart-teal',
      description: `Downloaded ${activeRun.name} export package (${formatLabel}) from Export & API Code.`,
      tags: [activeRun.modality, formatLabel],
      actionLabel: 'Export config →',
      targetView: 'export',
    };
    setState((prev) => ({
      ...prev,
      history: [ev, ...prev.history],
    }));
  };

  const handleCreateApiKey = (name: string) => {
    const suffix = Math.random().toString(16).slice(2, 6);
    setState((prev) => ({
      ...prev,
      apiKeys: [
        {
          id: `key-${Date.now()}`,
          name,
          masked: `sk_synth_••••${suffix}`,
          fullPreview: `sk_synth_live_${suffix}`,
          status: 'Active',
          lastUsed: 'Created just now',
          createdAt: 'Dec 19, 2026',
        },
        ...prev.apiKeys,
      ],
    }));
    showToast(`Created API key ${name}`);
  };

  const handleRevokeApiKey = (id: string) => {
    setState((prev) => ({
      ...prev,
      apiKeys: prev.apiKeys.map((k) =>
        k.id === id ? { ...k, status: 'Revoked' } : k
      ),
    }));
    showToast('API key revoked');
  };

  const handleUpdatePlan = (name: string, price: string, limit: number) => {
    const base = name === 'Starter' ? 40 : name === 'Lab Scale' ? 320 : 120;
    setState((prev) => ({
      ...prev,
      planName: name,
      planPrice: price,
      monthlyRowsLimit: limit,
      cycleSpendBase: base,
    }));
    showToast(`Switched to ${name}`);
  };

  const handleUpdatePayment = (last4: string, exp: string, email: string) => {
    setState((prev) => ({
      ...prev,
      paymentLast4: last4,
      paymentExp: exp,
      billingEmail: email,
    }));
    showToast('Billing method updated');
  };

  if (state.activeView === 'landing') {
    return (
      <>
        <LandingView
          templates={SEED_TEMPLATES}
          onLaunchStudio={(view = 'workspace') => {
            navigate(view);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onLaunchModality={(modality) => {
            handleSwitchModalityRun(modality);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onLaunchTemplate={(template) => {
            handleUseTemplate(template);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onToast={showToast}
        />
        <Toast message={toastMsg} onDismiss={() => setToastMsg(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      <Sidebar
        activeView={state.activeView}
        activeRunId={state.activeRunId}
        isNewDraft={state.isNewDraft}
        runs={state.runs}
        usagePct={usagePct}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={navigate}
        onSelectRun={(id) => selectRun(id, 'workspace')}
        onNewGeneration={handleNewGeneration}
        onResetWorkspace={handleResetWorkspace}
      />

      {state.activeView === 'workspace' && (
        <WorkspaceView
          run={activeRun}
          isNewDraft={state.isNewDraft}
          inspectorTab={state.inspectorTab}
          inspectorOpen={state.inspectorOpen}
          onToggleInspector={() =>
            setState((prev) => ({ ...prev, inspectorOpen: !prev.inspectorOpen }))
          }
          onChangeInspectorTab={(tab: InspectorTab) =>
            setState((prev) => ({ ...prev, inspectorTab: tab }))
          }
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={navigate}
          onSubmitPrompt={handleSubmitPrompt}
          onQuickAction={handleQuickAction}
          onApproveSchema={handleApproveSchema}
          onSaveSchemaRows={handleSaveSchemaRows}
          onUpdateSpecItem={handleUpdateSpecItem}
          onToast={showToast}
          onSwitchModalityRun={handleSwitchModalityRun}
          onStartTour={handleStartTour}
        />
      )}

      {state.activeView === 'projects' && (
        <ProjectsView
          projects={state.projects}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenProject={(proj) => selectRun(proj.activeRunId, proj.targetView)}
          onCreateProject={handleCreateProject}
        />
      )}

      {state.activeView === 'datasets' && (
        <DatasetsView
          runs={state.runs}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectRun={(id) => selectRun(id, 'workspace')}
        />
      )}

      {state.activeView === 'history' && (
        <HistoryView
          events={state.history}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigateRun={(runId, view) => selectRun(runId, view)}
        />
      )}

      {state.activeView === 'templates' && (
        <TemplatesView
          templates={SEED_TEMPLATES}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onUseTemplate={handleUseTemplate}
        />
      )}

      {state.activeView === 'progress' && (
        <ProgressView
          run={activeRun}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={navigate}
          onTogglePause={handleTogglePause}
          onCancelRun={handleCancelRun}
          onRestartRun={handleRestartRun}
        />
      )}

      {state.activeView === 'quality' && (
        <QualityView
          run={activeRun}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={navigate}
          onToast={showToast}
        />
      )}

      {state.activeView === 'export' && (
        <ExportView
          run={activeRun}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={navigate}
          onRecordExport={handleRecordExport}
          onToast={showToast}
        />
      )}

      {state.activeView === 'api-usage' && (
        <ApiUsageView
          apiKeys={state.apiKeys}
          invoices={state.invoices}
          monthlyRowsUsed={state.monthlyRowsUsed}
          monthlyRowsLimit={state.monthlyRowsLimit}
          imageCreditsUsed={state.imageCreditsUsed}
          imageCreditsLimit={state.imageCreditsLimit}
          cycleSpendBase={state.cycleSpendBase}
          cycleSpendBurst={state.cycleSpendBurst}
          planName={state.planName}
          planPrice={state.planPrice}
          paymentLast4={state.paymentLast4}
          paymentExp={state.paymentExp}
          billingEmail={state.billingEmail}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onCreateKey={handleCreateApiKey}
          onRevokeKey={handleRevokeApiKey}
          onUpdatePlan={handleUpdatePlan}
          onUpdatePayment={handleUpdatePayment}
          onToast={showToast}
        />
      )}

      {state.activeView === 'manual' && (
        <UserManualView
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={navigate}
          onStartTour={handleStartTour}
          onLaunchInspectorTab={handleLaunchInspectorTab}
          onSwitchModalityRun={handleSwitchModalityRun}
        />
      )}

      <GuidedTourOverlay
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onNavigate={navigate}
      />

      <Toast message={toastMsg} onDismiss={() => setToastMsg(null)} />
    </div>
  );
}
