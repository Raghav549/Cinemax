"use client";

import { useMemo, useState } from "react";

type DiffPart = { kind: "same" | "added" | "removed"; text: string };
type Comparison = { left: string; right: string };
type Result = { parts: DiffPart[]; matched: number; leftWords: number; rightWords: number; similarity: number; sharedParagraphs: string[] };

function tokenize(value: string): string[] {
  return value.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) ?? [];
}

function wordCount(tokens: string[]): number {
  return tokens.filter((token) => /[\p{L}\p{N}_]/u.test(token)).length;
}

function append(parts: DiffPart[], kind: DiffPart["kind"], text: string) {
  if (!text) return;
  const last = parts[parts.length - 1];
  if (last?.kind === kind) last.text += text;
  else parts.push({ kind, text });
}

function compare(left: string, right: string): Result | { error: string } {
  const a = tokenize(left);
  const b = tokenize(right);
  const cells = (a.length + 1) * (b.length + 1);
  if (cells > 2_000_000) return { error: "These texts are too large for the local word diff. Shorten them to keep processing responsive." };

  const width = b.length + 1;
  const table = new Uint32Array(cells);
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      const index = i * width + j;
      table[index] = a[i] === b[j]
        ? 1 + table[(i + 1) * width + j + 1]
        : Math.max(table[(i + 1) * width + j], table[index + 1]);
    }
  }

  const parts: DiffPart[] = [];
  let i = 0;
  let j = 0;
  let matched = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      append(parts, "same", a[i]);
      if (/[\p{L}\p{N}_]/u.test(a[i])) matched += 1;
      i += 1;
      j += 1;
    } else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) {
      append(parts, "removed", a[i]);
      i += 1;
    } else {
      append(parts, "added", b[j]);
      j += 1;
    }
  }
  while (i < a.length) append(parts, "removed", a[i++]);
  while (j < b.length) append(parts, "added", b[j++]);

  const leftWords = wordCount(a);
  const rightWords = wordCount(b);
  const denom = Math.max(leftWords, rightWords);
  const leftParagraphs = left.split(/\n\s*\n/u).map((item) => item.trim()).filter(Boolean);
  const rightParagraphs = right.split(/\n\s*\n/u).map((item) => item.trim()).filter(Boolean);
  const rightSet = new Set(rightParagraphs);
  const sharedParagraphs = [...new Set(leftParagraphs.filter((item) => rightSet.has(item)))];

  return {
    parts,
    matched,
    leftWords,
    rightWords,
    similarity: denom ? (matched / denom) * 100 : 100,
    sharedParagraphs,
  };
}

function downloadReport(result: Result) {
  const lines = [
    "Text comparison report",
    `Normalized matched-token ratio: ${result.similarity.toFixed(1)}%`,
    `Text A word-like tokens: ${result.leftWords}`,
    `Text B word-like tokens: ${result.rightWords}`,
    `Exact shared paragraphs: ${result.sharedParagraphs.length}`,
    "",
    ...result.parts.map((part) => `${part.kind === "added" ? "+ " : part.kind === "removed" ? "- " : "  "}${part.text}`),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "text-comparison.txt";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function TextDiffDetector() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const result = useMemo(() => comparison ? compare(comparison.left, comparison.right) : null, [comparison]);

  return (
    <section className="tool-panel" aria-label="Text difference and duplicate detector">
      <div className="tool-controls tool-diff-inputs">
        <label className="tool-field tool-field-stack" htmlFor="diff-left">
          <span>Text A</span>
          <textarea id="diff-left" className="tool-textarea" rows={9} value={left} onChange={(event) => setLeft(event.target.value)} placeholder="Paste the original text" />
        </label>
        <label className="tool-field tool-field-stack" htmlFor="diff-right">
          <span>Text B</span>
          <textarea id="diff-right" className="tool-textarea" rows={9} value={right} onChange={(event) => setRight(event.target.value)} placeholder="Paste the revised text" />
        </label>
      </div>
      <p className="tool-note">Comparison runs locally. Similarity is the matched word-like token count divided by the larger input count; it is not a plagiarism or authorship judgment.</p>
      <div className="tool-actions">
        <button className="tool-button tool-button-primary" type="button" onClick={() => setComparison({ left, right })}>Compare texts</button>
        {result && !("error" in result) && <button className="tool-button" type="button" onClick={() => downloadReport(result)}>Download report</button>}
      </div>
      {result && ("error" in result ? (
        <p className="tool-error" role="alert">{result.error}</p>
      ) : (
        <>
          <div className="tool-results" aria-live="polite">
            <div className="tool-result-row tool-result-total"><span>Matched-token ratio</span><strong>{result.similarity.toFixed(1)}%</strong></div>
            <div className="tool-result-row"><span>Text A word-like tokens</span><strong>{result.leftWords}</strong></div>
            <div className="tool-result-row"><span>Text B word-like tokens</span><strong>{result.rightWords}</strong></div>
            <div className="tool-result-row"><span>Exact shared paragraphs</span><strong>{result.sharedParagraphs.length}</strong></div>
          </div>
          <div className="tool-diff-output" aria-label="Word-level difference">
            {result.parts.map((part, index) => part.kind === "same"
              ? <span key={index}>{part.text}</span>
              : <mark key={index} className={`diff-${part.kind}`}>{part.text}</mark>)}
          </div>
          {result.sharedParagraphs.length > 0 && (
            <div className="tool-list">
              <h3>Exact paragraph matches</h3>
              {result.sharedParagraphs.map((paragraph, index) => <p className="tool-list-row" key={`${index}-${paragraph}`}>{paragraph}</p>)}
            </div>
          )}
        </>
      ))}
    </section>
  );
}
