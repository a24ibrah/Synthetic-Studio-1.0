import { useEffect, useState, useCallback } from 'react';
import { AppView } from '../types/studio';

interface GuidedTourOverlayProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (view: AppView) => void;
}

interface TourStep {
  selector: string;
  title: string;
  region: string;
  description: string;
  tip: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    selector: '[data-tour="sidebar-new"]',
    title: 'Start a fresh dataset',
    region: 'Left sidebar · Top button',
    description:
      'Click "+ New generation" anytime to open a blank prompt canvas. You can pick from quick starter cards or describe a custom dataset in plain English.',
    tip: 'Your current run stays saved under Recent runs—nothing is lost.',
  },
  {
    selector: '[data-tour="sidebar-nav"]',
    title: 'Switch between studio tools',
    region: 'Left sidebar · Navigation',
    description:
      'Use Projects to organize domains, Templates to load ready-made schemas in one click, Datasets for all runs, and User manual for annotated UI diagrams.',
    tip: 'Templates is the fastest starting point if you are new to synthetic schemas.',
  },
  {
    selector: '[data-tour="workspace-schema"]',
    title: 'Inspect, edit, and approve your schema',
    region: 'Center workspace · Proposal card',
    description:
      'Every run displays its columns, types, and statistical rules right here. Click "Edit schema" to adjust ranges inline, then click "Approve & run" to synthesize rows.',
    tip: 'Click the progress bar card right below the schema to pause, resume, or inspect live batches.',
  },
  {
    selector: '[data-tour="workspace-composer"]',
    title: 'Switch modalities & refine with prompts',
    region: 'Center workspace · Bottom dock',
    description:
      'Toggle between Tabular, Time-series, and Image generation above the prompt box. Attach a CSV/JSON reference file or type changes like "tighten privacy to ε = 0.8".',
    tip: 'Switching modality tabs immediately loads a live example workspace for that data type.',
  },
  {
    selector: '[data-tour="workspace-inspector"]',
    title: 'Verify specs, live previews & exports',
    region: 'Right panel · 4-tab inspector',
    description:
      'Flip between Spec (editable YAML), Preview (interactive charts, sample rows, or image contact sheets), Quality (fidelity & privacy scores), and Export (direct downloads).',
    tip: 'Click any item inside Spec to edit it inline, or zoom distribution charts in Preview.',
  },
  {
    selector: '[data-tour="workspace-header-actions"]',
    title: 'Reopen this tour or the manual anytime',
    region: 'Top header · Right controls',
    description:
      'Use "Guide me" for this live spotlight walkthrough, "User manual" for full annotated UI blueprints, or the panel button to collapse the inspector on smaller screens.',
    tip: 'You are ready to go—try clicking a quick-refinement chip or Approve & run!',
  },
];

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function GuidedTourOverlay({ open, onClose, onNavigate }: GuidedTourOverlayProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<TargetRect | null>(null);

  const step = TOUR_STEPS[stepIndex];

  const measureTarget = useCallback(() => {
    if (!open) return;
    const el = document.querySelector(step.selector) as HTMLElement | null;
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) {
      setRect(null);
      return;
    }
    const pad = 6;
    setRect({
      top: Math.max(8, r.top - pad),
      left: Math.max(8, r.left - pad),
      width: Math.min(window.innerWidth - 16, r.width + pad * 2),
      height: Math.min(window.innerHeight - 16, r.height + pad * 2),
    });
  }, [open, step.selector]);

  useEffect(() => {
    if (!open) {
      setStepIndex(0);
      return;
    }
    const el = document.querySelector(step.selector) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    const timer = window.setTimeout(measureTarget, 120);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [open, stepIndex, step.selector, measureTarget]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  // Compute smart viewport-safe position for floating callout card
  const cardWidth = 360;
  const cardHeight = 250;
  let cardStyle: React.CSSProperties = {
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
  };

  if (rect && typeof window !== 'undefined' && window.innerWidth >= 768) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 16;

    // Prefer right of element, then left, then below, then above
    if (rect.left + rect.width + gap + cardWidth <= vw - 16) {
      cardStyle = {
        top: Math.min(vh - cardHeight - 16, Math.max(16, rect.top)),
        left: rect.left + rect.width + gap,
      };
    } else if (rect.left - gap - cardWidth >= 16) {
      cardStyle = {
        top: Math.min(vh - cardHeight - 16, Math.max(16, rect.top)),
        left: rect.left - gap - cardWidth,
      };
    } else if (rect.top + rect.height + gap + cardHeight <= vh - 16) {
      cardStyle = {
        top: rect.top + rect.height + gap,
        left: Math.min(vw - cardWidth - 16, Math.max(16, rect.left)),
      };
    } else {
      cardStyle = {
        top: Math.max(16, rect.top - gap - cardHeight),
        left: Math.min(vw - cardWidth - 16, Math.max(16, rect.left)),
      };
    }
  }

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={`Interactive UI guide step ${stepIndex + 1} of ${TOUR_STEPS.length}`}
    >
      {/* Dimmed backdrop when no visible rect (e.g. mobile hidden sidebar/inspector) */}
      {!rect && (
        <div
          className="fixed inset-0 bg-on-background/45"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Spotlight cutout ring around live target element */}
      {rect && (
        <>
          <div
            className="fixed inset-0"
            onClick={onClose}
            aria-hidden="true"
          />
          <div
            className="fixed rounded-md border-2 border-terracotta pointer-events-none transition-all duration-200"
            style={{
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
              boxShadow: '0 0 0 9999px rgba(30, 29, 26, 0.42)',
            }}
          >
            <span className="absolute -top-3.5 -left-3.5 w-7 h-7 rounded-full bg-primary text-on-primary font-mono text-[12px] font-semibold inline-flex items-center justify-center shadow-sm">
              {stepIndex + 1}
            </span>
          </div>
        </>
      )}

      {/* Floating Annotated Callout Card */}
      <div
        className="fixed z-10 w-[calc(100vw-32px)] sm:w-[360px] bg-surface border border-outline rounded-md p-5 shadow-lg flex flex-col gap-3.5"
        style={cardStyle}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[11px] text-primary tabular-nums">
              Step {stepIndex + 1} of {TOUR_STEPS.length} · {step.region}
            </span>
            <h3 className="font-headline text-[16px] font-semibold text-on-surface">
              {step.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close UI tour"
            className="p-1 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-subtle transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <p className="font-body text-[13.5px] leading-relaxed text-on-surface-variant">
          {step.description}
        </p>

        <p className="text-[12.5px] leading-relaxed text-on-surface-variant bg-surface-subtle border border-outline-variant rounded px-3 py-2">
          <strong className="font-medium text-on-surface">Tip:</strong> {step.tip}
        </p>

        {/* Step dots + Prev/Next */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant">
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-label={`Jump to step ${idx + 1}`}
                className={`w-2 h-2 rounded-full transition-colors ${
                  idx === stepIndex ? 'bg-primary' : 'bg-outline'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {stepIndex === 0 ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('manual');
                }}
                className="px-2.5 py-1.5 rounded text-label-sm text-on-surface-variant hover:text-on-surface transition-colors whitespace-nowrap"
              >
                Full manual
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="px-3 py-1.5 rounded border border-outline-variant text-label-sm text-on-surface hover:bg-surface-subtle transition-colors whitespace-nowrap"
              >
                Back
              </button>
            )}

            {stepIndex < TOUR_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
                className="px-3.5 py-1.5 rounded bg-primary text-on-primary text-label-sm hover:bg-terracotta-hover transition-colors whitespace-nowrap"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded bg-primary text-on-primary text-label-sm hover:bg-terracotta-hover transition-colors whitespace-nowrap"
              >
                Done
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
