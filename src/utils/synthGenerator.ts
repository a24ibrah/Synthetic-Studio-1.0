import { GenerationRun } from '../types/studio';

function createRng(seed: number) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ICD_CODES = ['I10', 'E11.9', 'J45.9', 'R51', 'K21.9', 'M54.5', 'F41.1', 'N39.0', 'I25.10'];
const PAYMENTS = ['card', 'card', 'card', 'wallet', 'bank_transfer'];
const CLAIM_TYPES = ['auto', 'auto', 'home', 'liability'];

export function generateSampleRows(
  run: GenerationRun,
  count = 4,
  offset = 0
): Record<string, string | number>[] {
  const rng = createRng(run.seed + offset * 37);

  if (run.id === 'patient-records-v3' || run.slug.includes('patient') || run.slug.includes('clinical')) {
    return Array.from({ length: count }, (_, i) => {
      const idx = offset + i;
      const age = Math.min(92, Math.max(18, Math.round(54 + (rng() + rng() - 1) * 32)));
      const icd = ICD_CODES[Math.floor(rng() * ICD_CODES.length)];
      const bp = (108 + (age - 20) * 0.45 + rng() * 18).toFixed(1);
      const year = 2021 + Math.floor(rng() * 5);
      const month = 1 + Math.floor(rng() * 12);
      const day = 1 + Math.floor(rng() * 23);
      const stay = 1 + Math.floor(rng() * 7);
      const start = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const end = `${year}-${String(month).padStart(2, '0')}-${String(day + stay).padStart(2, '0')}`;
      // Seed exact initial Stitch rows for offset 30997
      if (offset === 30997 && i < 4) {
        const preset = [
          { patient_age: 67, primary_icd10: 'I10', systolic_bp: 138.4, start_date: '2024-03-14', end_date: '2024-03-18' },
          { patient_age: 41, primary_icd10: 'J45.9', systolic_bp: 116.2, start_date: '2023-11-02', end_date: '2023-11-05' },
          { patient_age: 74, primary_icd10: 'E11.9', systolic_bp: 142.0, start_date: '2025-01-21', end_date: '2025-01-27' },
          { patient_age: 29, primary_icd10: 'R51', systolic_bp: 112.8, start_date: '2022-08-09', end_date: '2022-08-11' },
        ];
        return preset[idx - offset];
      }
      return {
        patient_age: age,
        primary_icd10: icd,
        systolic_bp: Number(bp),
        start_date: start,
        end_date: end,
      };
    });
  }

  if (run.modality === 'time-series') {
    return Array.from({ length: count }, (_, i) => {
      const t = offset + i;
      const isFault = rng() < (run.anomalyRate ?? 0.03);
      return {
        step: t,
        node_id: `node_${String(1 + (t % 48)).padStart(2, '0')}`,
        temp_c: Number((52.4 + Math.sin(t * 0.14) * 6.2 + (isFault ? 14.5 : 0) + rng() * 1.4).toFixed(2)),
        vib_rms: Number((0.42 + (isFault ? 1.18 : 0.08 * rng())).toFixed(3)),
        label: isFault ? 'bearing_fault' : 'nominal',
      };
    });
  }

  if (run.modality === 'image') {
    const imgs = run.sampleImages ?? [];
    return Array.from({ length: count }, (_, i) => {
      const item = imgs[i % Math.max(imgs.length, 1)];
      return {
        image_id: `img_${String(offset + i + 1).padStart(5, '0')}.png`,
        category: item?.category ?? 'Studio Object',
        resolution: '512x512',
        backdrop: run.backdrop ?? 'warm_neutral',
        clip_score: item?.clipScore ?? '0.91',
      };
    });
  }

  if (run.id === 'retail-checkout-baskets') {
    return Array.from({ length: count }, (_, i) => ({
      basket_id: `bsk_${String(offset + i + 1001)}`,
      sku_count: 1 + Math.floor(rng() * 9),
      subtotal_usd: Number((12 + rng() * 165).toFixed(2)),
      payment_method: PAYMENTS[Math.floor(rng() * PAYMENTS.length)],
      is_fraud: rng() < 0.018 ? 'true' : 'false',
    }));
  }

  if (run.id === 'claims-fraud-benchmark') {
    return Array.from({ length: count }, (_, i) => ({
      claim_id: `clm_${String(offset + i + 4001)}`,
      claim_amount: Number((280 + rng() * 6400).toFixed(2)),
      policy_tenure_mo: 3 + Math.floor(rng() * 96),
      claim_type: CLAIM_TYPES[Math.floor(rng() * CLAIM_TYPES.length)],
      fraud_label: rng() < 0.02 ? 'true' : 'false',
    }));
  }

  // Generic schema rows fallback
  return Array.from({ length: count }, (_, i) => {
    const row: Record<string, string | number> = {};
    run.schemaRows.forEach((s) => {
      row[s.col1] = s.col2.includes('int')
        ? Math.floor(10 + rng() * 90)
        : s.col2.includes('float')
        ? Number((rng() * 100).toFixed(2))
        : `${s.col1}_${offset + i + 1}`;
    });
    return row;
  });
}

export function buildSpecYaml(run: GenerationRun): string {
  const lines = [
    `dataset: ${run.slug}`,
    `modality: ${run.modality}`,
    `${run.unitLabel === 'images' ? 'images' : run.unitLabel === 'series' ? 'series' : run.unitLabel === 'timesteps' ? 'timesteps' : 'rows'}: ${run.targetCount}`,
    `seed: ${run.seed}`,
    `correlation: ${run.correlation}`,
    ...(run.backdrop ? [`backdrop: ${run.backdrop}`] : []),
    ...(run.anomalyRate !== undefined ? [`anomaly_rate: ${run.anomalyRate}`] : []),
    `constraints:`,
    ...(run.constraints.length > 0 ? run.constraints.map((c) => `  - ${c}`) : ['  - none']),
  ];
  return lines.join('\n');
}

export function buildAuditJson(run: GenerationRun): string {
  return JSON.stringify(
    {
      dataset: run.slug,
      run: run.runLabel,
      modality: run.modality,
      volume: run.volumeLabel,
      seed: run.seed,
      generatedAt: new Date().toISOString(),
      summary: {
        overallFidelity: `${run.fidelity}%`,
        privacyScore: `${run.privacy}%`,
        constraintValidity: `${run.constraintValidity}%`,
        ksAverage: run.ksAvgLabel,
        dcrMetric: run.dcrLabel,
      },
      privacyChecks: run.privacyChecks,
      columnFidelity: run.columnFidelity,
      distributionComparison: run.distributionBins,
    },
    null,
    2
  );
}

export function buildSdkSnippet(
  run: GenerationRun,
  lang: 'python' | 'curl' | 'typescript',
  format: 'parquet' | 'csv' | 'jsonl'
): string {
  const formattedRows = run.targetCount.toLocaleString('en-US').replace(/,/g, '_');
  const constraintsJson = JSON.stringify(run.constraints);
  const ext = format;

  if (lang === 'python') {
    return `from synthetic_studio import Client

client = Client(api_key="ss_live_••••••••")

run = client.generations.create(
    dataset="${run.slug}",
    modality="${run.modality}",
    rows=${formattedRows},
    seed=${run.seed},
    correlation=${run.correlation ? 'True' : 'False'},
    constraints=${constraintsJson},
    format="${format}",
)

run.wait_for_completion()
run.download("./${run.slug}.${ext}")`;
  }

  if (lang === 'curl') {
    return `curl -X POST https://api.syntheticstudio.ai/v1/generations \\
  -H "Authorization: Bearer ss_live_••••••••" \\
  -H "Content-Type: application/json" \\
  -d '{
    "dataset": "${run.slug}",
    "modality": "${run.modality}",
    "rows": ${run.targetCount},
    "seed": ${run.seed},
    "correlation": ${run.correlation},
    "constraints": ${constraintsJson},
    "format": "${format}"
  }'`;
  }

  return `import { SyntheticStudio } from "@synthetic-studio/sdk";

const studio = new SyntheticStudio({ apiKey: process.env.SS_API_KEY });

const run = await studio.generations.create({
  dataset: "${run.slug}",
  modality: "${run.modality}",
  rows: ${run.targetCount},
  seed: ${run.seed},
  correlation: ${run.correlation},
  constraints: ${constraintsJson},
  format: "${format}",
});`;
}

export function triggerFileDownload(filename: string, content: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportDatasetSample(
  run: GenerationRun,
  format: 'parquet' | 'csv' | 'jsonl',
  includeSpec: boolean,
  includeReport: boolean
) {
  const sampleRows = generateSampleRows(run, 100, 0);
  if (format === 'csv') {
    const headers = Object.keys(sampleRows[0] ?? {});
    const csvLines = [
      headers.join(','),
      ...sampleRows.map((row) => headers.map((h) => JSON.stringify(row[h] ?? '')).join(',')),
    ];
    triggerFileDownload(`${run.slug}_sample.csv`, csvLines.join('\n'), 'text/csv;charset=utf-8');
    return;
  }

  if (format === 'jsonl') {
    const jsonl = sampleRows.map((r) => JSON.stringify(r)).join('\n');
    triggerFileDownload(`${run.slug}_sample.jsonl`, jsonl, 'application/x-ndjson;charset=utf-8');
    return;
  }

  // Parquet manifest bundle preview (real structured JSON package for browser download)
  const manifest = {
    format: 'apache-parquet-manifest',
    dataset: run.slug,
    run: run.runLabel,
    note: 'Browser-generated export package manifest containing 50 representative synthetic rows.',
    ...(includeSpec ? { specYaml: buildSpecYaml(run) } : {}),
    ...(includeReport ? { auditReport: JSON.parse(buildAuditJson(run)) } : {}),
    sampleRows: sampleRows.slice(0, 50),
  };
  triggerFileDownload(
    `${run.slug}_parquet_bundle.json`,
    JSON.stringify(manifest, null, 2),
    'application/json;charset=utf-8'
  );
}

export function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
