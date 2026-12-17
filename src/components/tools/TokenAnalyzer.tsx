"use client";

import { useMemo, useState } from "react";

export default function TokenAnalyzer() {
  const [text, setText] = useState("");
  const [contextBudget, setContextBudget] = useState("");
  const [reservedOutput, setReservedOutput] = useState("");
  const [inputPrice, setInputPrice] = useState("");

  const metrics = useMemo(() => {
    const characters = [...text].length;
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/u).length : 0;
    // Transparent fallback heuristic only. It is deliberately not presented as
    // a provider tokenizer or an exact model token count.
    const estimatedTokens = trimmed ? Math.ceil(characters / 4) : 0;
    const budget = Number(contextBudget);
    const output = Math.max(0, Number(reservedOutput) || 0);
    const price = Number(inputPrice);
    const remaining = Number.isFinite(budget) && budget > 0 ? budget - estimatedTokens - output : null;
    const cost = inputPrice.trim() !== "" && Number.isFinite(price) && price >= 0
      ? (estimatedTokens * price) / 1_000_000
      : null;
    return { characters, words, estimatedTokens, budget, output, remaining, cost };
  }, [text, contextBudget, reservedOutput, inputPrice]);

  return (
    <section className="tool-panel" aria-label="Prompt token and context budget analyzer">
      <div className="tool-controls">
        <div className="tool-field">
          <label htmlFor="token-context">Context budget (tokens, optional)</label>
          <input
            id="token-context"
            type="number"
            min="1"
            step="1"
            value={contextBudget}
            onChange={(event) => setContextBudget(event.target.value)}
            inputMode="numeric"
          />
        </div>
        <div className="tool-field">
          <label htmlFor="token-output">Reserve for output (optional)</label>
          <input
            id="token-output"
            type="number"
            min="0"
            step="1"
            value={reservedOutput}
            onChange={(event) => setReservedOutput(event.target.value)}
            inputMode="numeric"
          />
        </div>
        <div className="tool-field">
          <label htmlFor="token-price">Your input price per 1M tokens (optional)</label>
          <input
            id="token-price"
            type="number"
            min="0"
            step="any"
            value={inputPrice}
            onChange={(event) => setInputPrice(event.target.value)}
            inputMode="decimal"
          />
        </div>
      </div>
      <label className="tool-field tool-field-stack" htmlFor="token-text">
        <span>Prompt text</span>
        <textarea
          id="token-text"
          className="tool-textarea"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Paste or type text to analyze. It stays in this browser."
          rows={9}
          spellCheck={false}
        />
      </label>
      <p className="tool-note">
        Estimate only: characters ÷ 4. Tokenizers split text differently, so use your provider&apos;s tokenizer for exact counts. Nothing is sent to an API.
      </p>
      <div className="tool-results" aria-live="polite">
        <div className="tool-result-row"><span>Characters</span><strong>{metrics.characters.toLocaleString()}</strong></div>
        <div className="tool-result-row"><span>Words</span><strong>{metrics.words.toLocaleString()}</strong></div>
        <div className="tool-result-row tool-result-total"><span>Estimated tokens</span><strong>~{metrics.estimatedTokens.toLocaleString()}</strong></div>
        {metrics.remaining !== null && (
          <div className="tool-result-row">
            <span>Budget remaining after reserved output</span>
            <strong>{metrics.remaining.toLocaleString()} tokens</strong>
          </div>
        )}
        {metrics.remaining !== null && metrics.remaining < 0 && (
          <p className="tool-error" role="status">The estimate exceeds the entered context budget.</p>
        )}
        {metrics.cost !== null && (
          <div className="tool-result-row"><span>Estimated input cost at your entered rate</span><strong>{metrics.cost.toFixed(6)}</strong></div>
        )}
      </div>
    </section>
  );
}
