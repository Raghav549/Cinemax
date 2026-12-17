"use client";

import { useMemo, useState } from "react";

type Quantization = { id: string; label: string; bytesPerWeight: number; note: string };

const QUANTIZATIONS: Quantization[] = [
  { id: "fp16", label: "FP16 / BF16", bytesPerWeight: 2, note: "Full precision" },
  { id: "fp8", label: "FP8", bytesPerWeight: 1, note: "Half the memory of FP16" },
  { id: "int8", label: "INT8", bytesPerWeight: 1, note: "8-bit integer" },
  { id: "q6", label: "Q6_K", bytesPerWeight: 0.8, note: "Near-lossless 6-bit" },
  { id: "q5", label: "Q5_K", bytesPerWeight: 0.68, note: "5-bit" },
  { id: "q4", label: "Q4_K_M", bytesPerWeight: 0.56, note: "Popular 4-bit" },
  { id: "q3", label: "Q3_K_M", bytesPerWeight: 0.42, note: "3-bit" },
  { id: "q2", label: "Q2_K", bytesPerWeight: 0.34, note: "Aggressive 2-bit" },
];

const PRESETS = [
  { label: "7B model", params: 7 },
  { label: "13B model", params: 13 },
  { label: "32B model", params: 32 },
  { label: "70B model", params: 70 },
  { label: "405B model", params: 405 },
];

function formatGb(value: number): string {
  if (value >= 1024) return `${(value / 1024).toFixed(2)} TB`;
  if (value >= 10) return `${value.toFixed(1)} GB`;
  return `${value.toFixed(2)} GB`;
}

export default function AiHardwareCalculator() {
  const [paramsB, setParamsB] = useState(7);
  const [quantizationId, setQuantizationId] = useState("q4");
  const [contextLength, setContextLength] = useState(8192);
  const [layers, setLayers] = useState(32);
  const [hiddenSize, setHiddenSize] = useState(4096);
  const [batchSize, setBatchSize] = useState(1);
  const [overheadPct, setOverheadPct] = useState(15);

  const quantization = QUANTIZATIONS.find((item) => item.id === quantizationId) ?? QUANTIZATIONS[0];

  const result = useMemo(() => {
    const params = paramsB * 1e9;
    const weightsGb = (params * quantization.bytesPerWeight) / 1e9;
    // KV cache per token: 2 (K and V) × layers × hidden × 2 bytes (FP16 cache).
    const kvPerTokenGb = (2 * layers * hiddenSize * 2) / 1e9;
    const kvCacheGb = kvPerTokenGb * contextLength * batchSize;
    const activationsGb = 0.5 * batchSize;
    const subtotal = weightsGb + kvCacheGb + activationsGb;
    const overheadGb = (subtotal * overheadPct) / 100;
    const totalGb = subtotal + overheadGb;
    const storageGb = weightsGb * 1.05; // model file + tokenizer/config slack
    return { weightsGb, kvCacheGb, activationsGb, overheadGb, totalGb, storageGb };
  }, [paramsB, quantization, contextLength, layers, hiddenSize, batchSize, overheadPct]);

  const recommendedVram = useMemo(() => {
    const tiers = [8, 12, 16, 24, 32, 48, 80, 96, 141, 192];
    return tiers.find((tier) => tier >= result.totalGb) ?? null;
  }, [result.totalGb]);

  return (
    <section className="tool-panel" aria-label="AI Model Hardware Calculator">
      <div className="tool-controls">
        <div className="tool-field">
          <label htmlFor="hw-params">Model size (billion parameters)</label>
          <input
            id="hw-params"
            type="number"
            min="0.1"
            max="2000"
            step="0.1"
            value={paramsB}
            onChange={(event) => setParamsB(Math.max(0.1, Number(event.target.value) || 0.1))}
          />
        </div>
        <div className="tool-field">
          <label htmlFor="hw-quant">Quantization</label>
          <select id="hw-quant" value={quantizationId} onChange={(event) => setQuantizationId(event.target.value)}>
            {QUANTIZATIONS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label} — {item.note}
              </option>
            ))}
          </select>
        </div>
        <div className="tool-field">
          <label htmlFor="hw-context">Context length (tokens)</label>
          <input
            id="hw-context"
            type="number"
            min="512"
            max="1048576"
            step="512"
            value={contextLength}
            onChange={(event) => setContextLength(Math.max(512, Number(event.target.value) || 512))}
          />
        </div>
      </div>

      <div className="tool-controls">
        <div className="tool-field">
          <label htmlFor="hw-layers">Layers</label>
          <input id="hw-layers" type="number" min="1" max="200" value={layers} onChange={(event) => setLayers(Math.max(1, Number(event.target.value) || 1))} />
        </div>
        <div className="tool-field">
          <label htmlFor="hw-hidden">Hidden size</label>
          <input id="hw-hidden" type="number" min="256" max="32768" step="256" value={hiddenSize} onChange={(event) => setHiddenSize(Math.max(256, Number(event.target.value) || 256))} />
        </div>
        <div className="tool-field">
          <label htmlFor="hw-batch">Batch size (concurrent sequences)</label>
          <input id="hw-batch" type="number" min="1" max="64" value={batchSize} onChange={(event) => setBatchSize(Math.max(1, Number(event.target.value) || 1))} />
        </div>
        <div className="tool-field">
          <label htmlFor="hw-overhead">Framework overhead (%)</label>
          <input id="hw-overhead" type="number" min="0" max="100" value={overheadPct} onChange={(event) => setOverheadPct(Math.min(100, Math.max(0, Number(event.target.value) || 0)))} />
        </div>
      </div>

      <div className="tool-controls" aria-label="Model size presets">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="tool-button tool-button-secondary"
            onClick={() => setParamsB(preset.params)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="tool-results" aria-label="Estimated requirements">
        <div className="tool-result-row">
          <span>Weights ({quantization.label})</span>
          <strong>{formatGb(result.weightsGb)}</strong>
        </div>
        <div className="tool-result-row">
          <span>KV cache ({contextLength.toLocaleString()} tokens × batch {batchSize})</span>
          <strong>{formatGb(result.kvCacheGb)}</strong>
        </div>
        <div className="tool-result-row">
          <span>Activations &amp; workspace</span>
          <strong>{formatGb(result.activationsGb)}</strong>
        </div>
        <div className="tool-result-row">
          <span>Framework overhead ({overheadPct}%)</span>
          <strong>{formatGb(result.overheadGb)}</strong>
        </div>
        <div className="tool-result-row tool-result-total">
          <span>Total runtime memory (VRAM / RAM)</span>
          <strong>{formatGb(result.totalGb)}</strong>
        </div>
        <div className="tool-result-row">
          <span>Storage for weights file</span>
          <strong>{formatGb(result.storageGb)}</strong>
        </div>
        <div className="tool-result-row">
          <span>Recommended VRAM tier</span>
          <strong>{recommendedVram ? `${recommendedVram} GB` : "Beyond common tiers — multi-GPU / offload"}</strong>
        </div>
      </div>

      <details className="tool-assumptions">
        <summary>Documented assumptions</summary>
        <ul>
          <li>Weight memory = parameter count × bytes per weight for the chosen quantization.</li>
          <li>KV cache assumes FP16 cache: 2 (K and V) × layers × hidden size × 2 bytes per token, scaled by context length and batch size.</li>
          <li>Activations are estimated at 0.5 GB per concurrent sequence.</li>
          <li>Framework overhead covers CUDA context, allocator fragmentation and runtime buffers.</li>
          <li>These are engineering estimates for planning, not guarantees. Real usage varies by implementation, sampler settings and sequence distribution.</li>
        </ul>
      </details>
    </section>
  );
}
