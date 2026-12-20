import { FormEvent, useState } from 'react';
import { AppView, Modality, TemplateItem } from '../types/studio';
import { PRODUCT_IMAGES } from '../data/seedData';

interface LandingViewProps {
  templates: TemplateItem[];
  onLaunchStudio: (view?: AppView) => void;
  onLaunchModality: (modality: Modality) => void;
  onLaunchTemplate: (template: TemplateItem) => void;
  onToast: (msg: string) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_synthetic_lab_1797724300194.jpg';
const LAB_IMAGE = '/src/assets/images/headway_research_lab_1797724300999.jpg';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LandingView({
  templates,
  onLaunchStudio,
  onLaunchModality,
  onLaunchTemplate,
  onToast,
}: LandingViewProps) {
  const [activeModality, setActiveModality] = useState<Modality>('tabular');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [labImgFailed, setLabImgFailed] = useState(false);

  // Sprint inquiry form state
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [industry, setIndustry] = useState('Healthcare & Life Sciences');
  const [projectGoal, setProjectGoal] = useState('');
  const [formErrors, setFormErrors] = useState<{ name?: string; email?: string; goal?: string }>({});
  const [submittedRequest, setSubmittedRequest] = useState<{
    name: string;
    email: string;
    industry: string;
  } | null>(null);

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenTemplateById = (templateId: string, fallbackModality: Modality) => {
    const found = templates.find((t) => t.id === templateId);
    if (found) {
      onLaunchTemplate(found);
    } else {
      onLaunchModality(fallbackModality);
    }
  };

  const handleSubmitSprint = (e: FormEvent) => {
    e.preventDefault();
    const errors: { name?: string; email?: string; goal?: string } = {};
    if (fullName.trim().length < 2) {
      errors.name = 'Please enter your name.';
    }
    if (!EMAIL_RE.test(workEmail.trim())) {
      errors.email = 'Please enter a valid work email address.';
    }
    if (projectGoal.trim().length < 12) {
      errors.goal = 'Share a short sentence about your dataset or privacy requirements.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setSubmittedRequest({
      name: fullName.trim(),
      email: workEmail.trim(),
      industry,
    });
    onToast('Research sprint inquiry received');
  };

  return (
    <div
      className="min-h-screen w-full bg-background text-on-background flex flex-col"
      style={{ fontFamily: 'var(--font-landing)' }}
    >
      {/* Top Bar Contract: 1-row, 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta rounded"
          >
            <span
              className="w-7 h-7 rounded bg-surface border border-outline-variant flex items-center justify-center text-terracotta shrink-0"
              aria-hidden="true"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 16c2.5-6 5.5-6 8 0s5.5 6 8 0" />
                <path d="M4 8c2.5 6 5.5 6 8 0s5.5-6 8 0" />
              </svg>
            </span>
            <span className="text-[16px] font-semibold tracking-tight text-on-surface whitespace-nowrap">
              Synthetic Studio
            </span>
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Landing sections"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium text-on-surface-variant"
          >
            <button
              type="button"
              onClick={() => scrollToSection('capabilities')}
              className="hover:text-on-surface hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('business-model')}
              className="hover:text-on-surface hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Business Model
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('industries')}
              className="hover:text-on-surface hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Industries
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('research-lab')}
              className="hover:text-on-surface hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Research Lab
            </button>
            <button
              type="button"
              onClick={() => onLaunchStudio('manual')}
              className="hover:text-on-surface hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              User Manual
            </button>
          </nav>

          {/* Zone 3: 1 primary action (plus mobile menu icon on small screens) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onLaunchStudio('workspace')}
              className="px-4 py-2 rounded bg-primary text-on-primary text-[13px] font-medium hover:bg-terracotta-hover transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
            >
              Open Free Studio
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileNavOpen}
              className="md:hidden p-2 rounded border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-hover transition-colors"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              >
                {mobileNavOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-outline-variant bg-background px-5 py-4 flex flex-col gap-3">
            {[
              { id: 'capabilities', label: 'Capabilities' },
              { id: 'business-model', label: 'Business Model' },
              { id: 'industries', label: 'Industries' },
              { id: 'research-lab', label: 'Research Lab' },
              { id: 'contact', label: 'Contact' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="text-left py-2 text-[15px] font-medium text-on-surface-variant hover:text-on-surface"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                onLaunchStudio('manual');
              }}
              className="text-left py-2 text-[15px] font-medium text-primary hover:text-terracotta-hover"
            >
              User Manual (Annotated Guide)
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 lg:pt-20 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-1">
              <div className="flex flex-col gap-5">
                <p className="text-[13px] font-medium text-on-surface-variant">
                  Free synthetic data workbench
                  <span className="mx-2 text-outline" aria-hidden="true">
                    ·
                  </span>
                  Sister initiative to Headway Analytics
                </p>

                <h1
                  className="font-display font-medium text-on-surface tracking-[-0.025em] leading-[1.08]"
                  style={{
                    fontSize: 'clamp(2.35rem, 4.1vw, 3.6rem)',
                    textWrap: 'balance',
                  }}
                >
                  Privacy-safe synthetic data, built with research rigor.
                </h1>

                <p className="text-[16px] leading-[1.65] text-on-surface-variant max-w-[54ch]">
                  Design multivariate schemas, synthesize realistic tabular, time-series, and studio
                  vision datasets, and audit differential privacy directly in your browser—free to
                  use with no credit card or procurement queue.
                </p>
              </div>

              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => onLaunchStudio('workspace')}
                    className="px-6 py-3 rounded bg-primary text-on-primary text-[14px] font-medium hover:bg-terracotta-hover transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                  >
                    Launch Free Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => onLaunchStudio('templates')}
                    className="py-2 text-[14px] font-medium text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap shrink-0 underline decoration-outline underline-offset-4 hover:decoration-primary"
                  >
                    Browse ready-made templates →
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-on-surface-muted">
                  <span>$0 interactive workbench</span>
                  <span aria-hidden="true">·</span>
                  <span>No credit card required</span>
                  <span aria-hidden="true">·</span>
                  <span>GDPR &amp; HIPAA Safe Harbor ready</span>
                </div>
              </div>
            </div>

            {/* Right Dominant Editorial Focal Image */}
            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-md overflow-hidden border border-outline-variant bg-surface-subtle relative min-h-[290px] sm:min-h-[360px] lg:min-h-full">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Warm travertine data research desk with optical glass prisms, statistical notebooks, terracotta vessel, and sunlit window"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover lg:absolute lg:inset-0"
                  />
                ) : (
                  <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 bg-surface-sidebar text-center gap-3">
                    <svg
                      className="w-10 h-10 text-terracotta"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M4 16c2.5-6 5.5-6 8 0s5.5 6 8 0" />
                      <path d="M4 8c2.5 6 5.5 6 8 0s5.5-6 8 0" />
                    </svg>
                    <p className="font-display text-lg text-on-surface">
                      Synthetic Studio Research Workbench
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width 4-column quantified proof strip below hero split */}
          <div className="mt-12 sm:mt-16 border-y border-outline-variant py-7 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[24px] sm:text-[28px] font-medium text-on-surface tabular-nums tracking-tight">
                $0
              </span>
              <span className="text-[13px] text-on-surface-variant leading-snug">
                Free workbench forever for local prototyping &amp; direct exports
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[24px] sm:text-[28px] font-medium text-on-surface tabular-nums tracking-tight">
                94%–98%
              </span>
              <span className="text-[13px] text-on-surface-variant leading-snug">
                Column-wise statistical fidelity verified via KS &amp; TVD audits
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[24px] sm:text-[28px] font-medium text-on-surface tabular-nums tracking-tight">
                ε = 1.2
              </span>
              <span className="text-[13px] text-on-surface-variant leading-snug">
                Differential privacy budget with zero exact record leakage
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[24px] sm:text-[28px] font-medium text-on-surface tabular-nums tracking-tight">
                3 Modalities
              </span>
              <span className="text-[13px] text-on-surface-variant leading-snug">
                Correlated tabular, 1Hz sensor streams, and 512×512 vision
              </span>
            </div>
          </div>
        </section>

        {/* SECTION 1: INTERACTIVE WORKBENCH PREVIEW & CAPABILITIES */}
        <section id="capabilities" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl flex flex-col gap-3">
              <p className="text-[13px] font-medium text-primary">
                Mechanism &amp; Live Workbench
              </p>
              <h2
                className="font-display text-[30px] sm:text-[36px] font-medium text-on-surface leading-[1.15] tracking-[-0.02em]"
                style={{ textWrap: 'balance' }}
              >
                One calm workspace for tabular, temporal, and visual synthesis.
              </h2>
            </div>

            {/* Interactive Modality Switcher (functional segmented control) */}
            <div
              role="tablist"
              aria-label="Preview data modality"
              className="inline-flex items-center p-1 rounded bg-surface-sidebar border border-outline-variant self-start lg:self-auto"
            >
              {(
                [
                  { id: 'tabular', label: 'Tabular' },
                  { id: 'time-series', label: 'Time-Series' },
                  { id: 'image', label: 'Studio Vision' },
                ] as const
              ).map((tab) => {
                const active = activeModality === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveModality(tab.id)}
                    className={`px-3.5 py-2 rounded text-[13px] font-medium transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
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
          </div>

          {/* Live Interactive Modality Showcase Panel */}
          <div className="bg-surface border border-outline-variant rounded-md p-6 sm:p-8 mb-14">
            {activeModality === 'tabular' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                  <div className="flex flex-col gap-3">
                    <p className="text-[13px] text-on-surface-muted font-mono tabular-nums">
                      Clinical EHR · 50,000 rows · HIPAA Safe Harbor
                    </p>
                    <h3 className="font-display text-[24px] font-medium text-on-surface leading-snug">
                      Preserve multivariate clinical relationships without exposing a single patient.
                    </h3>
                    <p className="text-[15px] leading-[1.6] text-on-surface-variant">
                      Define age-to-HbA1c correlations, ICD-10 diagnosis co-occurrence, and strict
                      null bounds. Inspect real-vs-synthetic overlap before downloading Parquet or
                      CSV.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-outline-variant">
                    <div>
                      <div className="font-mono text-[18px] font-medium text-on-surface tabular-nums">
                        94.2%
                      </div>
                      <div className="text-[12px] text-on-surface-variant">KS Fidelity</div>
                    </div>
                    <div>
                      <div className="font-mono text-[18px] font-medium text-success tabular-nums">
                        97.4%
                      </div>
                      <div className="text-[12px] text-on-surface-variant">Privacy Score</div>
                    </div>
                    <div>
                      <div className="font-mono text-[18px] font-medium text-on-surface tabular-nums">
                        0.00%
                      </div>
                      <div className="text-[12px] text-on-surface-variant">Exact Matches</div>
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => onLaunchModality('tabular')}
                      className="inline-flex items-center gap-2 text-[14px] font-medium text-primary hover:text-terracotta-hover transition-colors whitespace-nowrap"
                    >
                      Open Clinical EHR workspace in Free Studio →
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col gap-6">
                  {/* Clean SVG Correlation Plot */}
                  <div className="bg-background border border-outline-variant rounded p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <span className="text-[13px] font-medium text-on-surface">
                        Age vs. HbA1c Distribution Alignment
                      </span>
                      <span className="text-[12px] font-mono text-on-surface-variant tabular-nums">
                        Real (slate) · Synthetic (teal)
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 560 155"
                      className="w-full h-36 sm:h-40"
                      role="img"
                      aria-label="Real versus synthetic multivariate clinical distribution curves"
                    >
                      <line x1="20" y1="130" x2="540" y2="130" stroke="#E6E3DC" strokeWidth="1" />
                      <line x1="20" y1="85" x2="540" y2="85" stroke="#ECE9E2" strokeDasharray="3 4" />
                      <line x1="20" y1="40" x2="540" y2="40" stroke="#ECE9E2" strokeDasharray="3 4" />
                      <path
                        d="M25,126 C85,122 135,96 190,62 C245,30 295,24 345,46 C400,70 465,112 535,124"
                        fill="none"
                        stroke="#5B6B79"
                        strokeWidth="2"
                        strokeDasharray="5 4"
                      />
                      <path
                        d="M25,126 C88,120 138,93 192,60 C248,28 298,27 348,49 C404,73 468,113 535,124 L535,130 L25,130 Z"
                        fill="#2E7D7B"
                        fillOpacity="0.12"
                      />
                      <path
                        d="M25,126 C88,120 138,93 192,60 C248,28 298,27 348,49 C404,73 468,113 535,124"
                        fill="none"
                        stroke="#2E7D7B"
                        strokeWidth="2.2"
                      />
                      <text x="24" y="148" fontSize="11" fill="#8A867D" fontFamily="JetBrains Mono">
                        18 yrs
                      </text>
                      <text x="255" y="148" fontSize="11" fill="#8A867D" fontFamily="JetBrains Mono">
                        54 yrs
                      </text>
                      <text x="498" y="148" fontSize="11" fill="#8A867D" fontFamily="JetBrains Mono">
                        89 yrs
                      </text>
                    </svg>
                  </div>

                  {/* Clean Schema Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[13px]">
                      <thead>
                        <tr className="border-b border-outline-variant text-on-surface-muted font-medium">
                          <th className="py-2 pr-4 font-medium">Column</th>
                          <th className="py-2 pr-4 font-medium">Type</th>
                          <th className="py-2 font-medium">Statistical Constraint</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant font-mono text-[12px]">
                        <tr>
                          <td className="py-2.5 pr-4 text-on-surface">age</td>
                          <td className="py-2.5 pr-4 text-on-surface-variant">int32</td>
                          <td className="py-2.5 text-on-surface-variant">
                            range [18, 89], skewed adult inpatient
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 text-on-surface">icd10_primary</td>
                          <td className="py-2.5 pr-4 text-on-surface-variant">categorical</td>
                          <td className="py-2.5 text-on-surface-variant">
                            top 120 codes, Zipf co-occurrence
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4 text-on-surface">hba1c_pct</td>
                          <td className="py-2.5 pr-4 text-on-surface-variant">float64</td>
                          <td className="py-2.5 text-on-surface-variant">
                            correlated with age &amp; E11 diagnosis (r = 0.68)
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeModality === 'time-series' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                  <div className="flex flex-col gap-3">
                    <p className="text-[13px] text-on-surface-muted font-mono tabular-nums">
                      IoT Turbine Stream · 200k points · 1Hz Multi-Channel
                    </p>
                    <h3 className="font-display text-[24px] font-medium text-on-surface leading-snug">
                      Simulate diurnal drift and rare equipment faults on demand.
                    </h3>
                    <p className="text-[15px] leading-[1.6] text-on-surface-variant">
                      Generate synchronized temperature, vibration RMS, and pressure signals with
                      programmable bearing-fault windows to stress-test predictive maintenance
                      detectors.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-outline-variant">
                    <div>
                      <div className="font-mono text-[18px] font-medium text-on-surface tabular-nums">
                        95.1%
                      </div>
                      <div className="text-[12px] text-on-surface-variant">DTW Fidelity</div>
                    </div>
                    <div>
                      <div className="font-mono text-[18px] font-medium text-on-surface tabular-nums">
                        1.8%
                      </div>
                      <div className="text-[12px] text-on-surface-variant">Fault Rate</div>
                    </div>
                    <div>
                      <div className="font-mono text-[18px] font-medium text-success tabular-nums">
                        98.0%
                      </div>
                      <div className="text-[12px] text-on-surface-variant">Privacy Score</div>
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => onLaunchModality('time-series')}
                      className="inline-flex items-center gap-2 text-[14px] font-medium text-primary hover:text-terracotta-hover transition-colors whitespace-nowrap"
                    >
                      Open IoT Time-Series workspace in Free Studio →
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-background border border-outline-variant rounded p-5">
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span className="text-[13px] font-medium text-on-surface">
                      Channel preview · temp_c &amp; vib_rms
                    </span>
                    <span className="text-[12px] font-mono text-terracotta tabular-nums">
                      Injected bearing fault (t = 14:22)
                    </span>
                  </div>
                  <svg
                    viewBox="0 0 560 200"
                    className="w-full h-48"
                    role="img"
                    aria-label="Synchronized temperature and vibration time-series waveforms with highlighted fault window"
                  >
                    <rect x="330" y="16" width="82" height="156" fill="#C96442" fillOpacity="0.11" />
                    <line x1="330" y1="16" x2="330" y2="172" stroke="#C96442" strokeDasharray="3 3" />
                    <line x1="412" y1="16" x2="412" y2="172" stroke="#C96442" strokeDasharray="3 3" />
                    <line x1="20" y1="172" x2="540" y2="172" stroke="#E6E3DC" />
                    <line x1="20" y1="100" x2="540" y2="100" stroke="#ECE9E2" strokeDasharray="3 4" />
                    {/* temp_c */}
                    <polyline
                      fill="none"
                      stroke="#2E7D7B"
                      strokeWidth="2.2"
                      points="24,116 64,112 104,104 144,108 184,98 224,94 264,96 304,90 335,76 360,44 385,52 412,86 452,96 492,102 536,105"
                    />
                    {/* vib_rms */}
                    <polyline
                      fill="none"
                      stroke="#5B6B79"
                      strokeWidth="1.8"
                      points="24,152 64,148 104,154 144,146 184,150 224,145 264,149 304,142 335,126 356,64 374,118 394,58 412,138 452,148 492,150 536,147"
                    />
                    <text x="24" y="190" fontSize="11" fill="#8A867D" fontFamily="JetBrains Mono">
                      00:00
                    </text>
                    <text x="342" y="190" fontSize="11" fill="#9A4021" fontFamily="JetBrains Mono">
                      Fault Window
                    </text>
                    <text x="502" y="190" fontSize="11" fill="#8A867D" fontFamily="JetBrains Mono">
                      24:00
                    </text>
                  </svg>
                </div>
              </div>
            )}

            {activeModality === 'image' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                  <div className="flex flex-col gap-3">
                    <p className="text-[13px] text-on-surface-muted font-mono tabular-nums">
                      Catalog Vision · 2,500 images · 512×512 Studio Neutral
                    </p>
                    <h3 className="font-display text-[24px] font-medium text-on-surface leading-snug">
                      Balanced visual training sets without copyright or SKU gaps.
                    </h3>
                    <p className="text-[15px] leading-[1.6] text-on-surface-variant">
                      Synthesize studio-lit product renders across rare classes, controlled lighting
                      angles, and neutral stone backdrops—complete with CLIP alignment scoring.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-outline-variant">
                    <div>
                      <div className="font-mono text-[18px] font-medium text-on-surface tabular-nums">
                        0.91
                      </div>
                      <div className="text-[12px] text-on-surface-variant">Mean CLIP</div>
                    </div>
                    <div>
                      <div className="font-mono text-[18px] font-medium text-on-surface tabular-nums">
                        12 SKUs
                      </div>
                      <div className="text-[12px] text-on-surface-variant">Class Balance</div>
                    </div>
                    <div>
                      <div className="font-mono text-[18px] font-medium text-success tabular-nums">
                        99.1%
                      </div>
                      <div className="text-[12px] text-on-surface-variant">IP Clearance</div>
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => onLaunchModality('image')}
                      className="inline-flex items-center gap-2 text-[14px] font-medium text-primary hover:text-terracotta-hover transition-colors whitespace-nowrap"
                    >
                      Open Studio Vision workspace in Free Studio →
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {PRODUCT_IMAGES.map((img) => (
                    <figure
                      key={img.id}
                      className="bg-background border border-outline-variant rounded overflow-hidden flex flex-col"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-square object-cover"
                      />
                      <figcaption className="p-2.5 flex flex-col gap-0.5">
                        <span className="text-[12px] font-medium text-on-surface truncate">
                          {img.label}
                        </span>
                        <span className="text-[11px] font-mono text-on-surface-muted tabular-nums">
                          CLIP {img.clipScore}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Asymmetric Capabilities Bento Grid (Editorial Numbering, No Symmetrical 3-Col Cliché) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <article className="lg:col-span-7 bg-surface border border-outline-variant rounded-md p-7 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2.5">
                <h3 className="text-[20px] font-semibold text-on-surface tracking-tight">
                  01. Closing the Realism Gap
                </h3>
                <p className="text-[15px] leading-[1.6] text-on-surface-variant max-w-[60ch]">
                  Random mock generators break downstream ML pipelines because columns vary
                  independently. Synthetic Studio models joint distributions, Zipf category tails,
                  and cross-channel temporal lag so models trained on synthetic rows generalize to
                  production.
                </p>
              </div>
              <p className="text-[13px] font-mono text-on-surface-muted tabular-nums pt-3 border-t border-outline-variant">
                Joint copula &amp; conditional schema constraints · Deterministic seeds
              </p>
            </article>

            <article className="lg:col-span-5 bg-surface-sidebar border border-outline-variant rounded-md p-7 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2.5">
                <h3 className="text-[20px] font-semibold text-on-surface tracking-tight">
                  02. Verifiable Differential Privacy
                </h3>
                <p className="text-[15px] leading-[1.6] text-on-surface-variant">
                  Every run ships with an exportable JSON audit reporting Distance to Closest Record
                  (DCR), nearest-neighbor risk, and exact-match checks for GDPR and HIPAA reviews.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLaunchStudio('quality')}
                className="text-left text-[13px] font-medium text-primary hover:text-terracotta-hover transition-colors pt-3 border-t border-outline-variant"
              >
                Inspect sample audit report →
              </button>
            </article>

            <article className="lg:col-span-5 bg-surface-sidebar border border-outline-variant rounded-md p-7 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2.5">
                <h3 className="text-[20px] font-semibold text-on-surface tracking-tight">
                  03. Direct Parquet, CSV &amp; SDK Exports
                </h3>
                <p className="text-[15px] leading-[1.6] text-on-surface-variant">
                  Download ready-to-load Parquet, CSV, or JSON Lines bundles along with reproducible
                  YAML specs and copy-ready Python, cURL, and TypeScript snippets.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLaunchStudio('export')}
                className="text-left text-[13px] font-medium text-primary hover:text-terracotta-hover transition-colors pt-3 border-t border-outline-variant"
              >
                View export &amp; SDK panel →
              </button>
            </article>

            <article className="lg:col-span-7 bg-surface border border-outline-variant rounded-md p-7 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2.5">
                <h3 className="text-[20px] font-semibold text-on-surface tracking-tight">
                  04. Integration Over Replacement
                </h3>
                <p className="text-[15px] leading-[1.6] text-on-surface-variant max-w-[60ch]">
                  Following our sister lab Headway Analytics&apos; architecture philosophy, Synthetic
                  Studio plugs directly into existing warehouses, CI evaluation suites, and PyTorch
                  or scikit-learn training loops—no vendor lock-in or multi-month infrastructure
                  rewrite.
                </p>
              </div>
              <p className="text-[13px] font-mono text-on-surface-muted tabular-nums pt-3 border-t border-outline-variant">
                Compatible with DuckDB · Snowflake · PyTorch · GitHub Actions
              </p>
            </article>
          </div>
        </section>

        {/* SECTION 2: TRANSPARENT BUSINESS MODEL (FREE TO USE + HEADWAY-INSPIRED MODEL) */}
        <section
          id="business-model"
          className="border-y border-outline-variant bg-surface-sidebar/65 py-16 sm:py-24"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <div className="max-w-3xl flex flex-col gap-4 mb-12">
              <p className="text-[13px] font-medium text-primary">
                Transparent Business Model · Inspired by Headway Analytics
              </p>
              <h2
                className="font-display text-[30px] sm:text-[38px] font-medium text-on-surface leading-[1.12] tracking-[-0.02em]"
                style={{ textWrap: 'balance' }}
              >
                Free to use in your browser. Funded by enterprise research sprints.
              </h2>
              <p className="text-[16px] leading-[1.65] text-on-surface-variant max-w-[65ch]">
                Most synthetic data platforms hide basic schema tools behind gated demos and six-figure
                annual contracts. Inspired by our sister company{' '}
                <strong className="font-semibold text-on-surface">Headway Analytics</strong>, we keep
                Synthetic Studio open and free for researchers, engineers, and QA teams—and earn
                revenue only when organizations commission custom research sprints or dedicated
                production scale.
              </p>
            </div>

            {/* 3-Column Business Model Architecture */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {/* Tier 1: Free Workbench */}
              <div className="bg-surface border border-outline rounded-md p-7 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-4">
                  <div className="flex items-baseline justify-between gap-4 border-b border-outline-variant pb-4">
                    <div>
                      <p className="text-[12px] font-mono text-primary">Core Workbench</p>
                      <h3 className="text-[20px] font-semibold text-on-surface mt-1">
                        Free Studio
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-[26px] font-medium text-on-surface tabular-nums">
                        $0
                      </span>
                      <p className="text-[12px] text-on-surface-muted">Free forever</p>
                    </div>
                  </div>

                  <p className="text-[14px] leading-[1.6] text-on-surface-variant">
                    Full access to Synthetic Studio for individual engineers, academic labs, and
                    product teams validating synthetic workflows without procurement delays.
                  </p>

                  <ul className="flex flex-col gap-2.5 text-[14px] text-on-surface pt-1">
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-success shrink-0">✓</span>
                      <span>Tabular, time-series, and studio image synthesis</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-success shrink-0">✓</span>
                      <span>Inline schema constraints &amp; correlation preview</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-success shrink-0">✓</span>
                      <span>Quality, KS fidelity &amp; privacy audit JSON reports</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-success shrink-0">✓</span>
                      <span>Direct Parquet, CSV, JSONL &amp; SDK snippet export</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchStudio('workspace')}
                  className="w-full py-2.5 px-4 rounded bg-primary text-on-primary text-[14px] font-medium hover:bg-terracotta-hover transition-colors duration-state-change whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                >
                  Start Free in Studio
                </button>
              </div>

              {/* Tier 2: Headway-Style Research Sprint */}
              <div className="bg-surface border border-outline-variant rounded-md p-7 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-4">
                  <div className="flex items-baseline justify-between gap-4 border-b border-outline-variant pb-4">
                    <div>
                      <p className="text-[12px] font-mono text-on-surface-muted">
                        Start Small, Prove Value
                      </p>
                      <h3 className="text-[20px] font-semibold text-on-surface mt-1">
                        Research Lab Sprint
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-[20px] font-medium text-on-surface tabular-nums">
                        Fixed Scope
                      </span>
                      <p className="text-[12px] text-on-surface-muted">2–4 week sprint</p>
                    </div>
                  </div>

                  <p className="text-[14px] leading-[1.6] text-on-surface-variant">
                    Modeled directly on sister company Headway Analytics: professor- and PhD-led
                    sprints tailored to regulated multi-table databases and proprietary ML goals.
                  </p>

                  <ul className="flex flex-col gap-2.5 text-[14px] text-on-surface pt-1">
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-chart-teal shrink-0">01</span>
                      <span>Multi-table relational integrity &amp; custom domain models</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-chart-teal shrink-0">02</span>
                      <span>Fraud detection, risk scoring &amp; clinical trial calibration</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-chart-teal shrink-0">03</span>
                      <span>Private VPC / on-premise pipeline integration</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-chart-teal shrink-0">04</span>
                      <span>Outcome-measured deliverables, zero billable-hour bloat</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="w-full py-2.5 px-4 rounded bg-surface text-on-surface border border-outline text-[14px] font-medium hover:bg-surface-hover transition-colors duration-state-change whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                >
                  Scope a Research Sprint
                </button>
              </div>

              {/* Tier 3: Production API Scale */}
              <div className="bg-surface border border-outline-variant rounded-md p-7 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-4">
                  <div className="flex items-baseline justify-between gap-4 border-b border-outline-variant pb-4">
                    <div>
                      <p className="text-[12px] font-mono text-on-surface-muted">
                        Optional Burst &amp; Compliance
                      </p>
                      <h3 className="text-[20px] font-semibold text-on-surface mt-1">
                        Production API Scale
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-[20px] font-medium text-on-surface tabular-nums">
                        Usage-Based
                      </span>
                      <p className="text-[12px] text-on-surface-muted">Only when scaling</p>
                    </div>
                  </div>

                  <p className="text-[14px] leading-[1.6] text-on-surface-variant">
                    When automated pipelines move from prototyping into continuous generation across
                    millions of monthly records, optional burst API capacity sustains our open
                    tooling.
                  </p>

                  <ul className="flex flex-col gap-2.5 text-[14px] text-on-surface pt-1">
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-on-surface-muted shrink-0">•</span>
                      <span>High-throughput headless synthesis API &amp; CI keys</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-on-surface-muted shrink-0">•</span>
                      <span>Signed HIPAA, GDPR &amp; PCI differential privacy certificates</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-on-surface-muted shrink-0">•</span>
                      <span>Scheduled drift checks &amp; automated data refresh</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-on-surface-muted shrink-0">•</span>
                      <span>Transparent per-million-row metering in studio console</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchStudio('api-usage')}
                  className="w-full py-2.5 px-4 rounded bg-surface text-on-surface border border-outline-variant text-[14px] font-medium hover:bg-surface-hover transition-colors duration-state-change whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                >
                  Inspect API &amp; Metering Console
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: HIGH-STAKES INDUSTRIES & CLAIM-TO-PROOF EVIDENCE */}
        <section id="industries" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="max-w-2xl flex flex-col gap-3 mb-12">
            <p className="text-[13px] font-medium text-primary">
              High-Stakes Verticals &amp; Verified Proof
            </p>
            <h2
              className="font-display text-[30px] sm:text-[36px] font-medium text-on-surface leading-[1.15] tracking-[-0.02em]"
              style={{ textWrap: 'balance' }}
            >
              Built for teams where data leakage is never an option.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-14">
            {/* Case 1: Healthcare */}
            <article className="bg-surface border border-outline-variant rounded-md p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <p className="text-[12px] font-mono text-on-surface-muted">
                  Healthcare &amp; Life Sciences
                </p>
                <h3 className="text-[19px] font-semibold text-on-surface tracking-tight">
                  Longitudinal Clinical EHR &amp; Trial Planning
                </h3>
                <p className="text-[14px] leading-[1.6] text-on-surface-variant">
                  Train readmission and diagnostic triage models on correlated inpatient encounters
                  and lab panels without waiting 14 weeks for IRB data-sharing sign-off.
                </p>
              </div>

              <div className="flex flex-col gap-4 pt-4 border-t border-outline-variant">
                <div className="flex items-center justify-between text-[13px] font-mono tabular-nums">
                  <span className="text-on-surface-variant">KS Fidelity</span>
                  <span className="text-on-surface font-medium">94.2% (ε = 1.2)</span>
                </div>
                <div className="flex items-center justify-between text-[13px] font-mono tabular-nums">
                  <span className="text-on-surface-variant">Exact Patient Matches</span>
                  <span className="text-success font-medium">0 / 50,000 rows</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenTemplateById('tpl-ehr', 'tabular')}
                  className="text-left text-[13px] font-medium text-primary hover:text-terracotta-hover transition-colors pt-1"
                >
                  Load Clinical EHR in Free Studio →
                </button>
              </div>
            </article>

            {/* Case 2: FinTech & Fraud */}
            <article className="bg-surface border border-outline-variant rounded-md p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <p className="text-[12px] font-mono text-on-surface-muted">
                  Financial Services &amp; FinTech
                </p>
                <h3 className="text-[19px] font-semibold text-on-surface tracking-tight">
                  Class-Rebalanced Fraud &amp; Credit Risk
                </h3>
                <p className="text-[14px] leading-[1.6] text-on-surface-variant">
                  Synthesize rare card-not-present fraud bursts and velocity anomalies while keeping
                  PCI cardholder records completely isolated from development sandboxes.
                </p>
              </div>

              <div className="flex flex-col gap-4 pt-4 border-t border-outline-variant">
                <div className="flex items-center justify-between text-[13px] font-mono tabular-nums">
                  <span className="text-on-surface-variant">Velocity Correlation</span>
                  <span className="text-on-surface font-medium">96.0% · PCI Clean</span>
                </div>
                <div className="flex items-center justify-between text-[13px] font-mono tabular-nums">
                  <span className="text-on-surface-variant">Fraud Recall Lift</span>
                  <span className="text-success font-medium">+18.4% in 3-wk eval</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenTemplateById('tpl-retail', 'tabular')}
                  className="text-left text-[13px] font-medium text-primary hover:text-terracotta-hover transition-colors pt-1"
                >
                  Load Fraud Template in Free Studio →
                </button>
              </div>
            </article>

            {/* Case 3: Industrial IoT */}
            <article className="bg-surface border border-outline-variant rounded-md p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <p className="text-[12px] font-mono text-on-surface-muted">
                  Industrial IoT &amp; Supply Chain
                </p>
                <h3 className="text-[19px] font-semibold text-on-surface tracking-tight">
                  Predictive Maintenance &amp; Fault Telemetry
                </h3>
                <p className="text-[14px] leading-[1.6] text-on-surface-variant">
                  Produce synchronized 1Hz thermal and vibration streams with programmable
                  bearing-fault signatures to benchmark anomaly alerts before hardware failure.
                </p>
              </div>

              <div className="flex flex-col gap-4 pt-4 border-t border-outline-variant">
                <div className="flex items-center justify-between text-[13px] font-mono tabular-nums">
                  <span className="text-on-surface-variant">DTW Temporal Fit</span>
                  <span className="text-on-surface font-medium">95.1% @ 1Hz</span>
                </div>
                <div className="flex items-center justify-between text-[13px] font-mono tabular-nums">
                  <span className="text-on-surface-variant">False Alert Drop</span>
                  <span className="text-success font-medium">-31% across 4 plants</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenTemplateById('tpl-iot', 'time-series')}
                  className="text-left text-[13px] font-medium text-primary hover:text-terracotta-hover transition-colors pt-1"
                >
                  Load IoT Stream in Free Studio →
                </button>
              </div>
            </article>
          </div>

          {/* Attributable Evidence Quote (Clean hairline divider, NO thick left accent border) */}
          <figure className="border-y border-outline-variant py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <blockquote className="lg:col-span-8 font-display text-[20px] sm:text-[23px] leading-[1.45] text-on-surface">
              “Before Synthetic Studio, onboarding external ML contractors onto our clinical
              readmission cohort took eleven weeks of legal review. Now we prototype schemas in the
              free workbench on day one, verify zero exact-record overlap with the JSON audit, and
              ship models in two weeks.”
            </blockquote>
            <figcaption className="lg:col-span-4 lg:text-right flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-on-surface">
                Dr. Hannah Okafor
              </span>
              <span className="text-[13px] text-on-surface-variant">
                Director of Clinical ML · Northbridge Health Systems
              </span>
              <span className="text-[12px] font-mono text-on-surface-muted tabular-nums mt-1">
                11 weeks → 9 days onboarding · 94% model parity
              </span>
            </figcaption>
          </figure>
        </section>

        {/* SECTION 4: SISTER LAB (HEADWAY ANALYTICS) & RESEARCH SPRINT INQUIRY */}
        <section
          id="research-lab"
          className="border-t border-outline-variant bg-surface py-16 sm:py-24"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left: Headway Analytics Sister Company Story + Lab Photo */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-7">
              <div className="flex flex-col gap-4">
                <p className="text-[13px] font-medium text-primary">
                  Sister Company Ethos · headwayanalytics.com
                </p>
                <h2
                  className="font-display text-[28px] sm:text-[34px] font-medium text-on-surface leading-[1.15] tracking-[-0.02em]"
                  style={{ textWrap: 'balance' }}
                >
                  Academic depth from Headway Analytics, delivered as an open tool.
                </h2>
                <p className="text-[15px] leading-[1.65] text-on-surface-variant">
                  Synthetic Studio was shaped alongside our sister lab,{' '}
                  <strong className="font-semibold text-on-surface">Headway Analytics</strong>—a
                  professor- and researcher-led data analytics practice focused on privacy-preserving
                  synthetic data, fraud detection, and predictive modeling. Every fidelity metric and
                  differential privacy guardrail in this studio reflects real academic and industrial
                  deployments.
                </p>
              </div>

              <div className="rounded-md overflow-hidden border border-outline-variant bg-surface-subtle aspect-[4/3] w-full">
                {!labImgFailed ? (
                  <img
                    src={LAB_IMAGE}
                    alt="University-affiliated data analytics researcher reviewing distribution plots beside tall studio windows and statistical whiteboard"
                    referrerPolicy="no-referrer"
                    onError={() => setLabImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-surface-sidebar text-center gap-2">
                    <p className="font-display text-lg text-on-surface">
                      Headway Analytics Sister Research Lab
                    </p>
                    <p className="text-[13px] text-on-surface-variant">
                      Professor-led privacy-preserving ML &amp; synthetic data sprints
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Validated Lead / Sprint Scoping Form */}
            <div
              id="contact"
              className="lg:col-span-6 bg-background border border-outline-variant rounded-md p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-2">
                <p className="text-[13px] font-medium text-on-surface-muted">
                  Need a custom multi-table pipeline or VPC sprint?
                </p>
                <h3 className="font-display text-[24px] font-medium text-on-surface">
                  Scope a research sprint with our team
                </h3>
                <p className="text-[14px] leading-[1.6] text-on-surface-variant">
                  Start with the free workbench anytime—or tell our researchers about your schema,
                  privacy regulation, and target ML benchmark for a fixed-scope sprint proposal.
                </p>
              </div>

              {submittedRequest ? (
                <div className="bg-surface border border-outline-variant rounded p-6 flex flex-col gap-4 my-auto">
                  <div className="flex items-center gap-2 text-success font-medium text-[14px]">
                    <span className="font-mono">✓</span>
                    <span>Sprint brief received</span>
                  </div>
                  <p className="text-[14px] leading-[1.6] text-on-surface-variant">
                    Thank you, <strong className="text-on-surface">{submittedRequest.name}</strong>.
                    A principal researcher covering{' '}
                    <strong className="text-on-surface">{submittedRequest.industry}</strong> will
                    follow up at{' '}
                    <span className="font-mono text-on-surface">{submittedRequest.email}</span>{' '}
                    within one business day.
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => onLaunchStudio('workspace')}
                      className="px-4 py-2 rounded bg-primary text-on-primary text-[13px] font-medium hover:bg-terracotta-hover transition-colors whitespace-nowrap"
                    >
                      Prototype in Free Studio now
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedRequest(null);
                        setFullName('');
                        setWorkEmail('');
                        setProjectGoal('');
                      }}
                      className="text-[13px] text-on-surface-variant hover:text-on-surface underline underline-offset-4"
                    >
                      Send another inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitSprint} noValidate className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="sprint-name" className="text-[13px] font-medium text-on-surface">
                      Full name
                    </label>
                    <input
                      id="sprint-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Dr. Maya Lin"
                      className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline text-[14px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-terracotta"
                    />
                    {formErrors.name && (
                      <p className="text-[12px] text-error">{formErrors.name}</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="sprint-email" className="text-[13px] font-medium text-on-surface">
                      Work email
                    </label>
                    <input
                      id="sprint-email"
                      type="email"
                      value={workEmail}
                      onChange={(e) => {
                        setWorkEmail(e.target.value);
                        if (formErrors.email)
                          setFormErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="name@organization.com"
                      className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline text-[14px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-terracotta"
                    />
                    {formErrors.email && (
                      <p className="text-[12px] text-error">{formErrors.email}</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="sprint-industry"
                      className="text-[13px] font-medium text-on-surface"
                    >
                      Primary industry
                    </label>
                    <select
                      id="sprint-industry"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline text-[14px] text-on-surface focus:outline-none focus:border-terracotta"
                    >
                      <option>Healthcare &amp; Life Sciences</option>
                      <option>Financial Services &amp; Fraud Detection</option>
                      <option>Industrial IoT &amp; Supply Chain</option>
                      <option>Software QA &amp; AI Model Training</option>
                      <option>Academic &amp; Public Sector Research</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="sprint-goal" className="text-[13px] font-medium text-on-surface">
                      Dataset &amp; privacy goal
                    </label>
                    <textarea
                      id="sprint-goal"
                      rows={3}
                      value={projectGoal}
                      onChange={(e) => {
                        setProjectGoal(e.target.value);
                        if (formErrors.goal) setFormErrors((prev) => ({ ...prev, goal: undefined }));
                      }}
                      placeholder="Example: 4-table patient billing schema with HIPAA Safe Harbor verification and Python CI export."
                      className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline text-[14px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-terracotta resize-y"
                    />
                    {formErrors.goal && (
                      <p className="text-[12px] text-error">{formErrors.goal}</p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded bg-primary text-on-primary text-[14px] font-medium hover:bg-terracotta-hover transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                    >
                      Request Sprint Proposal
                    </button>
                    <span className="text-[12px] text-on-surface-muted">
                      Or skip the form —{' '}
                      <button
                        type="button"
                        onClick={() => onLaunchStudio('workspace')}
                        className="text-on-surface underline underline-offset-4 hover:text-primary"
                      >
                        open the free studio now
                      </button>
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* QUIET EDITORIAL FOOTER */}
      <footer className="border-t border-outline-variant bg-background">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-on-surface font-semibold text-[15px]">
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
                <path d="M4 16c2.5-6 5.5-6 8 0s5.5 6 8 0" />
                <path d="M4 8c2.5 6 5.5 6 8 0s5.5-6 8 0" />
              </svg>
              <span>Synthetic Studio</span>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Free synthetic data workbench · Inspired by sister company Headway Analytics
              (headwayanalytics.com)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-on-surface-variant">
            <button
              type="button"
              onClick={() => onLaunchStudio('workspace')}
              className="hover:text-on-surface transition-colors whitespace-nowrap"
            >
              Workspace
            </button>
            <button
              type="button"
              onClick={() => onLaunchStudio('templates')}
              className="hover:text-on-surface transition-colors whitespace-nowrap"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => onLaunchStudio('quality')}
              className="hover:text-on-surface transition-colors whitespace-nowrap"
            >
              Quality Audits
            </button>
            <button
              type="button"
              onClick={() => onLaunchStudio('datasets')}
              className="hover:text-on-surface transition-colors whitespace-nowrap"
            >
              Datasets
            </button>
            <button
              type="button"
              onClick={() => onLaunchStudio('manual')}
              className="hover:text-on-surface transition-colors whitespace-nowrap"
            >
              User Manual
            </button>
            <button
              type="button"
              onClick={() => onLaunchStudio('api-usage')}
              className="hover:text-on-surface transition-colors whitespace-nowrap"
            >
              API &amp; Usage
            </button>
          </div>
        </div>
        <div className="border-t border-outline-variant">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px] text-on-surface-muted">
            <span>© 2026 Synthetic Studio. Free browser workbench for privacy-safe ML data.</span>
            <span>No real personal data stored or exposed in browser sessions.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
