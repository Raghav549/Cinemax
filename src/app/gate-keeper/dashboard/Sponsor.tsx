import { useEffect, useState } from "react";
export default function Sponsor() {
  const [data, set] = useState<{
    enabled: boolean;
    device: string;
    cap: number;
    cooldown: number;
    clicks: string;
  }>();
  const [status, message] = useState("Loading…");
  useEffect(() => {
    fetch("/api/sponsor?stats")
      .then((r) => r.json())
      .then((d) => {
        set(d);
        message("");
      })
      .catch(() => message("Settings unavailable. Check database migration."));
  }, []);
  return (
    <details style={{ padding: 20 }}>
      <summary>Sponsored offers · Home</summary>
      {data && (
        <form
          style={{ display: "grid", gap: 12, maxWidth: 400, paddingTop: 16 }}
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            message("Saving…");
            const r = await fetch("/api/sponsor", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                enabled: f.has("enabled"),
                device: f.get("device"),
                cap: Number(f.get("cap")),
                cooldown: Number(f.get("cooldown")),
              }),
            }).catch(() => null);
            message(r?.ok ? "Saved" : "Unable to save");
          }}
        >
          <label>
            <input
              name="enabled"
              type="checkbox"
              defaultChecked={data.enabled}
            />{" "}
            Enable homepage popup
          </label>
          <label>
            Screen{" "}
            <select name="device" defaultValue={data.device}>
              <option>all</option>
              <option>mobile</option>
              <option>desktop</option>
            </select>
          </label>
          <label>
            Views per tab session{" "}
            <input
              type="number"
              min="1"
              max="2"
              name="cap"
              required
              defaultValue={data.cap}
            />
          </label>
          <label>
            Cooldown (minutes){" "}
            <input
              type="number"
              min="1"
              max="1440"
              required
              name="cooldown"
              defaultValue={data.cooldown}
            />
          </label>
          Reported clicks (unverified): {data.clicks}
          <button type="submit">Save settings</button>
        </form>
      )}
      <output>{status}</output>
    </details>
  );
}
