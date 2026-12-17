"use client";

import { useMemo, useState } from "react";

type Mode = "estimate-size" | "target-bitrate";

function readNonNegative(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export default function VideoStorageCalculator() {
  const [mode, setMode] = useState<Mode>("estimate-size");
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [seconds, setSeconds] = useState("");
  const [videoMbps, setVideoMbps] = useState("");
  const [audioKbps, setAudioKbps] = useState("");
  const [targetGb, setTargetGb] = useState("");

  const result = useMemo(() => {
    const h = readNonNegative(hours);
    const m = readNonNegative(minutes);
    const s = readNonNegative(seconds);
    const durationSeconds = h === null || m === null || s === null ? null : h * 3600 + m * 60 + s;
    const audio = readNonNegative(audioKbps);
    const audioMbps = (audio ?? 0) / 1000;

    if (!durationSeconds || durationSeconds <= 0 || audio === null && audioKbps.trim() !== "") return null;

    if (mode === "estimate-size") {
      const video = readNonNegative(videoMbps);
      if (video === null) return null;
      const totalMbps = video + audioMbps;
      const bytes = (totalMbps * 1_000_000 * durationSeconds) / 8;
      return { totalMbps, videoMbps: video, audioKbps: audio ?? 0, decimalGb: bytes / 1_000_000_000, gib: bytes / 1_073_741_824 };
    }

    const size = readNonNegative(targetGb);
    if (size === null || size <= 0) return null;
    const totalMbps = ((size * 1_000_000_000 * 8) / durationSeconds) / 1_000_000;
    return { totalMbps, videoMbps: totalMbps - audioMbps, audioKbps: audio ?? 0, decimalGb: size, gib: (size * 1_000_000_000) / 1_073_741_824 };
  }, [hours, minutes, seconds, videoMbps, audioKbps, targetGb, mode]);

  const targetImpossible = mode === "target-bitrate" && result !== null && result.videoMbps < 0;

  return (
    <section className="tool-panel" aria-label="Video storage and bitrate calculator">
      <div className="tool-field">
        <label htmlFor="video-mode">Calculation</label>
        <select id="video-mode" value={mode} onChange={(event) => setMode(event.target.value as Mode)}>
          <option value="estimate-size">Estimate file size from bitrate</option>
          <option value="target-bitrate">Find bitrate from target file size</option>
        </select>
      </div>
      <div className="tool-controls">
        <div className="tool-field"><label htmlFor="video-hours">Hours</label><input id="video-hours" type="number" min="0" step="1" value={hours} onChange={(e) => setHours(e.target.value)} inputMode="numeric" /></div>
        <div className="tool-field"><label htmlFor="video-minutes">Minutes</label><input id="video-minutes" type="number" min="0" max="59" step="1" value={minutes} onChange={(e) => setMinutes(e.target.value)} inputMode="numeric" /></div>
        <div className="tool-field"><label htmlFor="video-seconds">Seconds</label><input id="video-seconds" type="number" min="0" max="59" step="1" value={seconds} onChange={(e) => setSeconds(e.target.value)} inputMode="numeric" /></div>
        {mode === "estimate-size" ? (
          <div className="tool-field"><label htmlFor="video-bitrate">Video bitrate (Mbps)</label><input id="video-bitrate" type="number" min="0" step="any" value={videoMbps} onChange={(e) => setVideoMbps(e.target.value)} inputMode="decimal" /></div>
        ) : (
          <div className="tool-field"><label htmlFor="video-target-size">Target file size (decimal GB)</label><input id="video-target-size" type="number" min="0.001" step="any" value={targetGb} onChange={(e) => setTargetGb(e.target.value)} inputMode="decimal" /></div>
        )}
        <div className="tool-field"><label htmlFor="video-audio">Audio bitrate (kbps, optional)</label><input id="video-audio" type="number" min="0" step="any" value={audioKbps} onChange={(e) => setAudioKbps(e.target.value)} inputMode="decimal" /></div>
      </div>
      <p className="tool-note">Estimate uses decimal GB (1 GB = 1,000,000,000 bytes) and constant average bitrate. Container overhead, variable bitrate, subtitles and filesystem allocation are not included.</p>
      {targetImpossible && <p className="tool-error" role="alert">The target size leaves no bitrate for video after the entered audio bitrate.</p>}
      {result && !targetImpossible && (
        <div className="tool-results" aria-live="polite">
          <div className="tool-result-row tool-result-total"><span>Estimated file size</span><strong>{result.decimalGb.toFixed(3)} GB</strong></div>
          <div className="tool-result-row"><span>Binary equivalent</span><strong>{result.gib.toFixed(3)} GiB</strong></div>
          <div className="tool-result-row"><span>Total average bitrate</span><strong>{result.totalMbps.toFixed(3)} Mbps</strong></div>
          {mode === "target-bitrate" && <div className="tool-result-row"><span>Available video bitrate after audio</span><strong>{result.videoMbps.toFixed(3)} Mbps</strong></div>}
        </div>
      )}
    </section>
  );
}
