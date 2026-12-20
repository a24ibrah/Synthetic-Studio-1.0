import { useState } from 'react';
import { ApiKeyItem, InvoiceItem } from '../types/studio';
import { USAGE_14_DAYS } from '../data/seedData';

interface ApiUsageViewProps {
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
  onOpenMobileMenu: () => void;
  onCreateKey: (name: string) => void;
  onRevokeKey: (id: string) => void;
  onUpdatePlan: (name: string, price: string, limit: number) => void;
  onUpdatePayment: (last4: string, exp: string, email: string) => void;
  onToast: (message: string) => void;
}

export function ApiUsageView({
  apiKeys,
  invoices,
  monthlyRowsUsed,
  monthlyRowsLimit,
  imageCreditsUsed,
  imageCreditsLimit,
  cycleSpendBase,
  cycleSpendBurst,
  planName,
  planPrice,
  paymentLast4,
  paymentExp,
  billingEmail,
  onOpenMobileMenu,
  onCreateKey,
  onRevokeKey,
  onUpdatePlan,
  onUpdatePayment,
  onToast,
}: ApiUsageViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [createKeyOpen, setCreateKeyOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [planOpen, setPlanOpen] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);
  const [draftLast4, setDraftLast4] = useState(paymentLast4);
  const [draftExp, setDraftExp] = useState(paymentExp);
  const [draftEmail, setDraftEmail] = useState(billingEmail);

  const rowsPct = Math.min(100, Math.round((monthlyRowsUsed / monthlyRowsLimit) * 100));
  const imagesPct = Math.min(100, Math.round((imageCreditsUsed / imageCreditsLimit) * 100));
  const totalSpend = cycleSpendBase + cycleSpendBurst;

  const handleCopy = async (item: ApiKeyItem) => {
    try {
      await navigator.clipboard.writeText(item.fullPreview);
    } catch {
      // Fallback
    }
    setCopiedId(item.id);
    onToast(`Copied key ${item.name}`);
    setTimeout(() => setCopiedId(null), 1400);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    onCreateKey(newKeyName.trim().toLowerCase().replace(/\s+/g, '-'));
    setNewKeyName('');
    setCreateKeyOpen(false);
  };

  const handleCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePayment(draftLast4.slice(-4) || '4242', draftExp || '08/28', draftEmail || billingEmail);
    setCardOpen(false);
  };

  const hoveredDay = hoveredIdx !== null ? USAGE_14_DAYS[hoveredIdx] : null;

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
          <h1 className="font-headline text-headline-sm text-on-surface">API and usage</h1>
          <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant whitespace-nowrap shrink-0">
            {planName}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-body text-label-sm text-on-surface-variant px-3 py-1.5 rounded bg-surface border border-outline-variant tabular-nums whitespace-nowrap">
            Cycle: Dec 1 – Dec 31
          </span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className="mx-auto w-full max-w-5xl flex flex-col gap-6">
          <p className="font-display text-display-body text-on-background max-w-prose text-pretty">
            Monitor monthly synthesis quota, compute utilization, and manage API keys for automated dataset pipelines.
          </p>

          {/* 3-Column Quota Summary Cards */}
          <section aria-label="Monthly quota summary" className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-surface border border-outline-variant rounded-md p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-label-sm text-on-surface-variant">
                  Monthly row quota
                </span>
                <span className="font-mono text-mono-xs text-on-surface px-2 py-0.5 rounded bg-terracotta-soft tabular-nums whitespace-nowrap shrink-0">
                  {rowsPct}% used
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {(monthlyRowsUsed / 1_000_000).toFixed(1)}M
                </span>
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  / {(monthlyRowsLimit / 1_000_000).toFixed(1)}M rows
                </span>
              </div>
              <div
                className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden"
                role="progressbar"
                aria-valuenow={rowsPct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-full bg-terracotta rounded-full" style={{ width: `${rowsPct}%` }} />
              </div>
              <span className="font-caption text-caption text-on-surface-variant">
                Resets in 12 days · Tabular &amp; time-series
              </span>
            </div>

            <div className="bg-surface border border-outline-variant rounded-md p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-label-sm text-on-surface-variant">
                  Image synthesis credits
                </span>
                <span className="font-mono text-mono-xs text-on-surface-variant px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant tabular-nums whitespace-nowrap shrink-0">
                  {imagesPct}% used
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {imageCreditsUsed.toLocaleString()}
                </span>
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  / {imageCreditsLimit.toLocaleString()} renders
                </span>
              </div>
              <div
                className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden"
                role="progressbar"
                aria-valuenow={imagesPct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-full bg-chart-teal rounded-full" style={{ width: `${imagesPct}%` }} />
              </div>
              <span className="font-caption text-caption text-on-surface-variant">
                {Math.max(0, imageCreditsLimit - imageCreditsUsed).toLocaleString()} renders remaining this cycle
              </span>
            </div>

            <div className="bg-surface border border-outline-variant rounded-md p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-label-sm text-on-surface-variant">
                  Current cycle spend
                </span>
                <span className="font-mono text-mono-xs text-success px-2 py-0.5 rounded bg-surface-subtle border border-outline-variant whitespace-nowrap shrink-0">
                  Auto-pay on
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  ${totalSpend.toFixed(2)}
                </span>
                <span className="font-body text-body-md text-on-surface-variant">USD</span>
              </div>
              <div className="text-caption font-caption text-on-surface-variant pt-1">
                ${cycleSpendBase.toFixed(2)} base plan + ${cycleSpendBurst.toFixed(2)} GPU burst compute
              </div>
              <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                Projected month-end: ${(totalSpend + 61).toFixed(2)}
              </span>
            </div>
          </section>

          {/* Daily Synthesis Volume Chart */}
          <section className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Daily synthesis volume
                </h2>
                <span className="font-caption text-caption text-on-surface-variant">
                  {hoveredDay
                    ? `${hoveredDay.dateLabel}: ${hoveredDay.tabularSeries}k rows · ${hoveredDay.images} image renders`
                    : 'Rows and image renders generated over the last 14 days'}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-label-sm font-body text-on-surface-variant">
                  <span className="w-2.5 h-2.5 rounded-sm bg-chart-teal inline-block" aria-hidden="true" />
                  Tabular &amp; Time-series
                </span>
                <span className="flex items-center gap-1.5 text-label-sm font-body text-on-surface-variant">
                  <span className="w-2.5 h-2.5 rounded-sm bg-chart-slate inline-block" aria-hidden="true" />
                  Image renders
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 820 180"
                className="w-full h-44"
                role="img"
                aria-label="Bar chart of daily synthesis volume from December 6 to December 19"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <line x1="40" y1="20" x2="800" y2="20" stroke="#E6E3DC" strokeWidth="1" />
                <line x1="40" y1="60" x2="800" y2="60" stroke="#E6E3DC" strokeWidth="1" />
                <line x1="40" y1="100" x2="800" y2="100" stroke="#E6E3DC" strokeWidth="1" />
                <line x1="40" y1="140" x2="800" y2="140" stroke="#D5D1C8" strokeWidth="1" />

                <text x="32" y="24" textAnchor="end" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="11">400k</text>
                <text x="32" y="64" textAnchor="end" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="11">250k</text>
                <text x="32" y="104" textAnchor="end" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="11">100k</text>
                <text x="32" y="144" textAnchor="end" fill="#66635B" fontFamily="JetBrains Mono, monospace" fontSize="11">0</text>

                <g transform="translate(56,0)">
                  {USAGE_14_DAYS.map((d, idx) => {
                    const x = idx * 54;
                    const tabH = Math.round((d.tabularSeries / 440) * 120);
                    const imgH = Math.round((d.images / 440) * 120);
                    const active = hoveredIdx === idx;
                    return (
                      <g
                        key={d.dateLabel}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={x - 6}
                          y="16"
                          width="40"
                          height="128"
                          fill={active ? '#F5F3EE' : 'transparent'}
                          rx="4"
                        />
                        <rect
                          x={x}
                          y={140 - tabH}
                          width="16"
                          height={tabH}
                          rx="2"
                          fill={d.isToday ? '#C96442' : '#2E7D7B'}
                        />
                        <rect
                          x={x + 18}
                          y={140 - imgH}
                          width="10"
                          height={imgH}
                          rx="2"
                          fill="#5B6B79"
                        />
                        {d.shortLabel && (
                          <text
                            x={x + 14}
                            y="160"
                            textAnchor="middle"
                            fill="#66635B"
                            fontFamily="JetBrains Mono, monospace"
                            fontSize="11"
                          >
                            {d.shortLabel}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>
          </section>

          {/* Bottom 2-Column Grid: API Keys & Billing Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-headline text-headline-sm text-on-surface">API keys</h2>
                  <span className="font-caption text-caption text-on-surface-variant">
                    Authenticate SDK and CI synthesis jobs
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCreateKeyOpen(true)}
                  className="px-3 py-1.5 rounded bg-surface-subtle hover:bg-surface-hover text-on-surface border border-outline-variant text-label-sm font-body transition-colors whitespace-nowrap shrink-0"
                >
                  + Create key
                </button>
              </div>

              <div className="divide-y divide-outline-variant border-t border-outline-variant">
                {apiKeys.map((k) => (
                  <div key={k.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-body text-label-md text-on-surface truncate">
                          {k.name}
                        </span>
                        <span
                          className={`font-caption text-caption px-2 py-0.5 rounded-full bg-surface-subtle border border-outline-variant whitespace-nowrap shrink-0 ${
                            k.status === 'Active' ? 'text-success' : 'text-error'
                          }`}
                        >
                          {k.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-mono-xs font-mono text-on-surface-variant">
                        <span>{k.masked}</span>
                        <span>·</span>
                        <span>{k.lastUsed}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {k.status === 'Active' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCopy(k)}
                            className="px-2.5 py-1 rounded bg-surface hover:bg-surface-hover border border-outline-variant text-label-sm font-body text-on-surface-variant hover:text-on-surface transition-colors whitespace-nowrap shrink-0"
                          >
                            {copiedId === k.id ? 'Copied' : 'Copy'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onRevokeKey(k.id)}
                            className="px-2.5 py-1 rounded bg-surface hover:bg-surface-hover border border-outline-variant text-label-sm font-body text-error transition-colors whitespace-nowrap shrink-0"
                          >
                            Revoke
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    Plan &amp; billing
                  </h2>
                  <span className="font-caption text-caption text-on-surface-variant">
                    {planName} · {planPrice}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPlanOpen(true)}
                  className="px-3 py-1.5 rounded bg-primary hover:bg-terracotta-hover text-on-primary text-label-sm font-body transition-colors whitespace-nowrap shrink-0"
                >
                  Manage plan
                </button>
              </div>

              <div className="p-3.5 rounded bg-surface-subtle border border-outline-variant flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-label-md text-on-surface">
                    Visa ending in {paymentLast4}
                  </span>
                  <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                    Expires {paymentExp} · {billingEmail}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDraftLast4(paymentLast4);
                    setDraftExp(paymentExp);
                    setDraftEmail(billingEmail);
                    setCardOpen(true);
                  }}
                  className="text-label-sm font-body text-on-surface-variant hover:text-on-surface hover:underline whitespace-nowrap shrink-0"
                >
                  Update
                </button>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <span className="font-body text-label-sm text-on-surface-variant">
                  Recent invoices
                </span>
                <div className="divide-y divide-outline-variant border-t border-outline-variant">
                  {invoices.map((inv) => (
                    <div key={inv.id} className="py-2.5 flex items-center justify-between gap-3">
                      <span className="font-body text-body-md text-on-surface">{inv.period}</span>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-mono-xs text-on-surface tabular-nums">
                          {inv.amount}
                        </span>
                        <span className="font-caption text-caption text-success px-2 py-0.5 rounded-full bg-surface-subtle border border-outline-variant">
                          {inv.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Create API Key Modal */}
      {createKeyOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-background/40 flex items-center justify-center p-4"
          onClick={() => setCreateKeyOpen(false)}
        >
          <form
            onSubmit={handleCreateSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-outline-variant rounded-md max-w-md w-full p-6 flex flex-col gap-4"
          >
            <h2 className="font-headline text-headline-md text-on-surface">Create API key</h2>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="key-name" className="font-body text-label-sm text-on-surface">
                Key label
              </label>
              <input
                id="key-name"
                required
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="e.g. staging-eval-pipeline"
                className="px-3 py-2 rounded border border-outline-variant bg-surface text-body-md text-on-surface focus:outline-none focus:border-terracotta"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateKeyOpen(false)}
                className="px-3.5 py-1.5 rounded bg-surface border border-outline-variant text-label-md text-on-surface hover:bg-surface-subtle"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-terracotta-hover text-label-md"
              >
                Create key
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Manage Plan Modal */}
      {planOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-background/40 flex items-center justify-center p-4"
          onClick={() => setPlanOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-outline-variant rounded-md max-w-lg w-full p-6 flex flex-col gap-4"
          >
            <h2 className="font-headline text-headline-md text-on-surface">Select plan</h2>
            <div className="flex flex-col gap-2.5">
              {[
                { name: 'Starter', price: '$40 / month', limit: 1_000_000, note: '1M rows · 500 image renders' },
                { name: 'Research Pro', price: '$120 / month', limit: 5_000_000, note: '5M rows · 2,500 image renders' },
                { name: 'Lab Scale', price: '$320 / month', limit: 20_000_000, note: '20M rows · 10,000 image renders' },
              ].map((tier) => {
                const active = planName === tier.name;
                return (
                  <button
                    key={tier.name}
                    type="button"
                    onClick={() => {
                      onUpdatePlan(tier.name, tier.price, tier.limit);
                      setPlanOpen(false);
                    }}
                    className={`w-full text-left p-4 rounded border flex items-center justify-between transition-colors ${
                      active
                        ? 'border-terracotta bg-terracotta-soft/40'
                        : 'border-outline-variant hover:bg-surface-subtle'
                    }`}
                  >
                    <div>
                      <p className="font-headline text-headline-sm text-on-surface">{tier.name}</p>
                      <p className="font-caption text-caption text-on-surface-variant">{tier.note}</p>
                    </div>
                    <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                      {tier.price}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPlanOpen(false)}
                className="px-3.5 py-1.5 rounded bg-surface border border-outline-variant text-label-md text-on-surface hover:bg-surface-subtle"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Payment Method Modal */}
      {cardOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-background/40 flex items-center justify-center p-4"
          onClick={() => setCardOpen(false)}
        >
          <form
            onSubmit={handleCardSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-outline-variant rounded-md max-w-md w-full p-6 flex flex-col gap-4"
          >
            <h2 className="font-headline text-headline-md text-on-surface">
              Update billing method
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="card-last4" className="font-body text-label-sm text-on-surface">
                  Card last 4 digits
                </label>
                <input
                  id="card-last4"
                  maxLength={4}
                  value={draftLast4}
                  onChange={(e) => setDraftLast4(e.target.value.replace(/\D/g, ''))}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface font-mono text-mono-sm text-on-surface focus:outline-none focus:border-terracotta"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="card-exp" className="font-body text-label-sm text-on-surface">
                  Expiry (MM/YY)
                </label>
                <input
                  id="card-exp"
                  value={draftExp}
                  onChange={(e) => setDraftExp(e.target.value)}
                  className="px-3 py-2 rounded border border-outline-variant bg-surface font-mono text-mono-sm text-on-surface focus:outline-none focus:border-terracotta"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="billing-email" className="font-body text-label-sm text-on-surface">
                Billing email
              </label>
              <input
                id="billing-email"
                type="email"
                value={draftEmail}
                onChange={(e) => setDraftEmail(e.target.value)}
                className="px-3 py-2 rounded border border-outline-variant bg-surface text-body-md text-on-surface focus:outline-none focus:border-terracotta"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCardOpen(false)}
                className="px-3.5 py-1.5 rounded bg-surface border border-outline-variant text-label-md text-on-surface hover:bg-surface-subtle"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-terracotta-hover text-label-md"
              >
                Save billing
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
