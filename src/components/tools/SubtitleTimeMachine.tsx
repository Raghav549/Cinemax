"use client";

import { useMemo, useRef, useState } from "react";

type Cue = { start: number; end: number; text: string };

function parseTime(value: string): number {
  const match = value.trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2})[.,](\d{1,3})$/);
  if (!match) return NaN;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  const millis = Number(match[4].padEnd(3, "0"));
  return ((hours * 60 + minutes) * 60 + seconds) * 1000 + millis;
}

function formatSrt(ms: number): string {
  const clamped = Math.max(0, Math.round(ms));
  const hours = Math.floor(clamped / 3_600_000);
  const minutes = Math.floor((clamped % 3_600_000) / 60_000);
  const seconds = Math.floor((clamped % 60_000) / 1000);
  const millis = clamped % 1000;
  const pad = (n: number, len = 2) => String(n).padStart(len, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)},${pad(millis, 3)}`;
}

function formatVtt(ms: number): string {
  return formatSrt(ms).replace(",", ".");
}

function parseSrt(content: string): Cue[] {
  const blocks = content.replace(/\r\n/g, "\n").split(/\n\s*\n/);
  const cues: Cue[] = [];
  for (const block of blocks) {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    const timingIndex = lines.findIndex((line) => line.includes("-->"));
    if (timingIndex === -1) continue;
    const [startRaw, endRaw] = lines[timingIndex].split("-->").map((part) => part.trim());
    const start = parseTime(startRaw);
    const end = parseTime(endRaw);
    if (!Number.isFinite(start) || !Number.isFinite(end)) continue;
    cues.push({ start, end, text: lines.slice(timingIndex + 1).join("\n") });
  }
  return cues.sort((a, b) => a.start - b.start);
}

function parseVtt(content: string): Cue[] {
  const withoutHeader = content.replace(/^WEBVTT[^\n]*\n/, "");
  return parseSrt(withoutHeader);
}

function serialize(cues: Cue[], format: "srt" | "vtt"): string {
  const fmt = format === "vtt" ? formatVtt : formatSrt;
  const body = cues
    .map((cue, index) => `${index + 1}\n${fmt(cue.start)} --> ${fmt(cue.end)}\n${cue.text}`)
    .join("\n\n");
  return format === "vtt" ? `WEBVTT\n\n${body}\n` : `${body}\n`;
}

function repairOverlaps(cues: Cue[], minDuration: number): Cue[] {
  const sorted = [...cues].sort((a, b) => a.start - b.start);
  for (let i = 0; i < sorted.length; i++) {
    const cue = sorted[i];
    if (cue.end - cue.start < minDuration) cue.end = cue.start + minDuration;
    const next = sorted[i + 1];
    if (next && cue.end > next.start) cue.end = next.start;
    if (cue.end <= cue.start) cue.end = cue.start + minDuration;
  }
  return sorted;
}

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

const SAMPLE = `1
00:00:01,000 --> 00:00:04,000
Welcome to CineMax.

2
00:00:04,500 --> 00:00:08,000
This sample subtitle file is out of sync.

3
00:00:07,500 --> 00:00:11,000
This cue overlaps the previous one.
`;

export default function SubtitleTimeMachine() {
  const [cues, setCues] = useState<Cue[]>([]);
  const [fileName, setFileName] = useState("");
  const [format, setFormat] = useState<"srt" | "vtt">("srt");
  const [offsetMs, setOffsetMs] = useState(0);
  const [minDuration, setMinDuration] = useState(1000);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const overlaps = useMemo(() => {
    let count = 0;
    for (let i = 0; i < cues.length - 1; i++) {
      if (cues[i].end > cues[i + 1].start) count++;
    }
    return count;
  }, [cues]);

  const loadText = (text: string, name: string) => {
    setError("");
    setStatus("");
    const isVtt = /WEBVTT/i.test(text.slice(0, 20)) || name.toLowerCase().endsWith(".vtt");
    const parsed = isVtt ? parseVtt(text) : parseSrt(text);
    if (!parsed.length) {
      setError("No subtitle cues could be parsed from that file. Check the format (SRT or WebVTT).");
      return;
    }
    setCues(parsed);
    setFileName(name);
    setFormat(isVtt ? "vtt" : "srt");
    setStatus(`Loaded ${parsed.length} cues from ${name}.`);
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("File is larger than 5 MB. Please choose a smaller subtitle file.");
      return;
    }
    loadText(await file.text(), file.name);
  };

  const applyOffset = () => {
    if (!offsetMs) return;
    setCues((previous) =>
      previous.map((cue) => ({
        ...cue,
        start: Math.max(0, cue.start + offsetMs),
        end: Math.max(0, cue.end + offsetMs),
      }))
    );
    setStatus(`Shifted all cues by ${offsetMs} ms.`);
  };

  const applyRepair = () => {
    setCues((previous) => repairOverlaps(previous, minDuration));
    setStatus(`Repaired overlaps and enforced a ${minDuration} ms minimum duration.`);
  };

  const reset = () => {
    setCues([]);
    setFileName("");
    setOffsetMs(0);
    setError("");
    setStatus("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const exportFile = () => {
    if (!cues.length) return;
    const base = fileName.replace(/\.(srt|vtt)$/i, "") || "subtitles";
    download(`${base}-corrected.${format}`, serialize(cues, format));
    setStatus(`Downloaded ${base}-corrected.${format}.`);
  };

  return (
    <section className="tool-panel" aria-label="Subtitle Time Machine">
      <div className="tool-controls">
        <div className="tool-field">
          <label htmlFor="subtitle-file">Subtitle file (.srt or .vtt)</label>
          <input
            ref={fileRef}
            id="subtitle-file"
            type="file"
            accept=".srt,.vtt,text/plain"
            onChange={(event) => void onFile(event.target.files?.[0])}
          />
        </div>
        <button type="button" className="tool-button tool-button-secondary" onClick={() => loadText(SAMPLE, "sample.srt")}>
          Load sample
        </button>
        <button type="button" className="tool-button tool-button-secondary" onClick={reset} disabled={!cues.length}>
          Reset
        </button>
      </div>

      {error && <p className="tool-error" role="alert">{error}</p>}
      {status && <p className="tool-status" role="status">{status}</p>}

      {cues.length > 0 && (
        <>
          <div className="tool-controls">
            <div className="tool-field">
              <label htmlFor="subtitle-offset">Shift timestamps (ms, + delays / − advances)</label>
              <input
                id="subtitle-offset"
                type="number"
                step="100"
                value={offsetMs}
                onChange={(event) => setOffsetMs(Number(event.target.value) || 0)}
              />
            </div>
            <button type="button" className="tool-button" onClick={applyOffset} disabled={!offsetMs}>
              Apply shift
            </button>
            <div className="tool-field">
              <label htmlFor="subtitle-min-duration">Minimum cue duration (ms)</label>
              <input
                id="subtitle-min-duration"
                type="number"
                min="100"
                step="100"
                value={minDuration}
                onChange={(event) => setMinDuration(Math.max(100, Number(event.target.value) || 1000))}
              />
            </div>
            <button type="button" className="tool-button" onClick={applyRepair}>
              Repair overlaps
            </button>
            <div className="tool-field">
              <label htmlFor="subtitle-format">Export format</label>
              <select id="subtitle-format" value={format} onChange={(event) => setFormat(event.target.value as "srt" | "vtt")}>
                <option value="srt">SRT</option>
                <option value="vtt">WebVTT</option>
              </select>
            </div>
            <button type="button" className="tool-button tool-button-primary" onClick={exportFile}>
              Download corrected file
            </button>
          </div>

          <p className="tool-summary">
            {cues.length} cues · {overlaps} overlapping {overlaps === 1 ? "cue" : "cues"} · duration{" "}
            {formatSrt(cues[cues.length - 1].end)}
          </p>

          <div className="tool-preview" aria-label="Subtitle preview">
            {cues.slice(0, 12).map((cue, index) => (
              <div key={index} className="tool-preview-row">
                <span className="tool-preview-time">
                  {formatSrt(cue.start)} → {formatSrt(cue.end)}
                </span>
                <span>{cue.text}</span>
              </div>
            ))}
            {cues.length > 12 && <p className="tool-summary">…and {cues.length - 12} more cues.</p>}
          </div>
        </>
      )}
    </section>
  );
}
