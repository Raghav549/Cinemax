"use client";

import { useMemo, useState } from "react";

type Title = { id: number; title: string; runtime: number };

type Scheduled = Title & { start: string; end: string; day: number };

function parseClock(value: string): number {
  const match = value.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return 0;
  return Number(match[1]) * 60 + Number(match[2]);
}

function formatClock(totalMinutes: number): string {
  const day = Math.floor(totalMinutes / 1440);
  const within = totalMinutes % 1440;
  const hours = Math.floor(within / 60);
  const minutes = within % 60;
  const time = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  return day > 0 ? `${time} (day ${day + 1})` : time;
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

let nextId = 1;

export default function MarathonPlanner() {
  const [titles, setTitles] = useState<Title[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newRuntime, setNewRuntime] = useState(120);
  const [startTime, setStartTime] = useState("18:00");
  const [breakMinutes, setBreakMinutes] = useState(10);
  const [availableHours, setAvailableHours] = useState(6);
  const [error, setError] = useState("");

  const addTitle = () => {
    setError("");
    const title = newTitle.trim();
    if (!title) {
      setError("Enter a title first.");
      return;
    }
    if (!Number.isFinite(newRuntime) || newRuntime < 1 || newRuntime > 1440) {
      setError("Runtime must be between 1 and 1440 minutes.");
      return;
    }
    setTitles((previous) => [...previous, { id: nextId++, title, runtime: Math.round(newRuntime) }]);
    setNewTitle("");
  };

  const removeTitle = (id: number) => setTitles((previous) => previous.filter((item) => item.id !== id));

  const move = (id: number, direction: -1 | 1) => {
    setTitles((previous) => {
      const index = previous.findIndex((item) => item.id === id);
      const target = index + direction;
      if (index === -1 || target < 0 || target >= previous.length) return previous;
      const copy = [...previous];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const schedule = useMemo<Scheduled[]>(() => {
    const start = parseClock(startTime);
    const windowMinutes = Math.max(0, availableHours) * 60;
    const result: Scheduled[] = [];
    let cursor = start;
    let day = 0;
    let dayElapsed = 0;
    for (const title of titles) {
      // If the title would not fit in today's remaining window, move to the
      // next day at the same start time.
      if (dayElapsed + title.runtime > windowMinutes && dayElapsed > 0) {
        day += 1;
        cursor = start + day * 1440;
        dayElapsed = 0;
      }
      const titleStart = cursor;
      const titleEnd = cursor + title.runtime;
      result.push({ ...title, start: formatClock(titleStart), end: formatClock(titleEnd), day });
      cursor = titleEnd + breakMinutes;
      dayElapsed += title.runtime + breakMinutes;
    }
    return result;
  }, [titles, startTime, breakMinutes, availableHours]);

  const totalRuntime = titles.reduce((sum, item) => sum + item.runtime, 0);
  const totalBreaks = Math.max(0, titles.length - 1) * breakMinutes;
  const finish = schedule[schedule.length - 1];

  const exportPlan = () => {
    const lines = [
      "CineMax Movie Marathon Plan",
      `Start: ${startTime} · Breaks: ${breakMinutes} min · Available: ${availableHours}h/day`,
      "",
      ...schedule.map((item, index) => `${index + 1}. ${item.title} — ${item.start} to ${item.end} (${formatDuration(item.runtime)})`),
      "",
      `Total runtime: ${formatDuration(totalRuntime)} · Breaks: ${formatDuration(totalBreaks)}`,
      finish ? `Finish: ${finish.end}` : "",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "marathon-plan.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="tool-panel" aria-label="Movie Marathon Planner">
      <div className="tool-controls">
        <div className="tool-field tool-field-wide">
          <label htmlFor="marathon-title">Movie title</label>
          <input
            id="marathon-title"
            type="text"
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            placeholder="e.g. Spirited Away"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addTitle();
              }
            }}
          />
        </div>
        <div className="tool-field">
          <label htmlFor="marathon-runtime">Runtime (minutes)</label>
          <input
            id="marathon-runtime"
            type="number"
            min="1"
            max="1440"
            value={newRuntime}
            onChange={(event) => setNewRuntime(Number(event.target.value) || 0)}
          />
        </div>
        <button type="button" className="tool-button tool-button-primary" onClick={addTitle}>
          Add title
        </button>
      </div>

      {error && <p className="tool-error" role="alert">{error}</p>}

      {titles.length > 0 && (
        <ol className="tool-list">
          {titles.map((title, index) => (
            <li key={title.id} className="tool-list-row">
              <span className="tool-list-main">
                <strong>{index + 1}. {title.title}</strong>
                <span>{formatDuration(title.runtime)}</span>
              </span>
              <span className="tool-list-actions">
                <button type="button" onClick={() => move(title.id, -1)} aria-label={`Move ${title.title} up`} disabled={index === 0}>↑</button>
                <button type="button" onClick={() => move(title.id, 1)} aria-label={`Move ${title.title} down`} disabled={index === titles.length - 1}>↓</button>
                <button type="button" onClick={() => removeTitle(title.id)} aria-label={`Remove ${title.title}`}>Remove</button>
              </span>
            </li>
          ))}
        </ol>
      )}

      <div className="tool-controls">
        <div className="tool-field">
          <label htmlFor="marathon-start">Start time</label>
          <input id="marathon-start" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
        </div>
        <div className="tool-field">
          <label htmlFor="marathon-break">Break between movies (minutes)</label>
          <input id="marathon-break" type="number" min="0" max="240" value={breakMinutes} onChange={(event) => setBreakMinutes(Math.max(0, Number(event.target.value) || 0))} />
        </div>
        <div className="tool-field">
          <label htmlFor="marathon-hours">Available viewing hours per day</label>
          <input id="marathon-hours" type="number" min="1" max="24" step="0.5" value={availableHours} onChange={(event) => setAvailableHours(Math.max(1, Number(event.target.value) || 1))} />
        </div>
      </div>

      {schedule.length > 0 && (
        <>
          <p className="tool-summary">
            {schedule.length} {schedule.length === 1 ? "movie" : "movies"} · {formatDuration(totalRuntime)} of film ·{" "}
            {formatDuration(totalBreaks)} of breaks · finish {finish?.end}
          </p>
          <div className="tool-preview" aria-label="Marathon schedule">
            {schedule.map((item, index) => (
              <div key={item.id} className="tool-preview-row">
                <span className="tool-preview-time">{item.start} → {item.end}</span>
                <span>{index + 1}. {item.title} {item.day > 0 ? `(day ${item.day + 1})` : ""}</span>
              </div>
            ))}
          </div>
          <div className="tool-controls">
            <button type="button" className="tool-button tool-button-primary" onClick={exportPlan}>
              Download plan (.txt)
            </button>
            <button type="button" className="tool-button tool-button-secondary" onClick={() => setTitles([])}>
              Clear all
            </button>
          </div>
        </>
      )}
    </section>
  );
}
