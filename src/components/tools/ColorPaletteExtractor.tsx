"use client";

import { useRef, useState } from "react";

type Swatch = { hex: string; rgb: string; share: number };

function rgbToHex(r: number, g: number, b: number): string {
  const part = (n: number) => n.toString(16).padStart(2, "0");
  return `#${part(r)}${part(g)}${part(b)}`.toUpperCase();
}

function extractPalette(imageData: ImageData, count: number): Swatch[] {
  const data = imageData.data;
  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();
  const step = 4;
  for (let i = 0; i < data.length; i += step * 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 128) continue;
    // Quantize to 5 bits per channel to cluster near-identical colours.
    const key = `${r >> 3},${g >> 3},${b >> 3}`;
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.r += r;
      bucket.g += g;
      bucket.b += b;
      bucket.n += 1;
    } else {
      buckets.set(key, { r, g, b, n: 1 });
    }
  }
  const total = [...buckets.values()].reduce((sum, bucket) => sum + bucket.n, 0) || 1;
  const sorted = [...buckets.values()].sort((a, b) => b.n - a.n);
  return sorted.slice(0, count).map((bucket) => {
    const r = Math.round(bucket.r / bucket.n);
    const g = Math.round(bucket.g / bucket.n);
    const b = Math.round(bucket.b / bucket.n);
    return {
      hex: rgbToHex(r, g, b),
      rgb: `rgb(${r}, ${g}, ${b})`,
      share: (bucket.n / total) * 100,
    };
  });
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

export default function ColorPaletteExtractor() {
  const [swatches, setSwatches] = useState<Swatch[]>([]);
  const [preview, setPreview] = useState("");
  const [count, setCount] = useState(6);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const processCanvas = (canvas: HTMLCanvasElement, label: string) => {
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      setError("Canvas is not available in this browser.");
      return;
    }
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const palette = extractPalette(imageData, count);
    if (!palette.length) {
      setError("No colours could be extracted from that image.");
      return;
    }
    setSwatches(palette);
    setPreview(canvas.toDataURL("image/png"));
    setStatus(`Extracted ${palette.length} dominant colours from ${label}.`);
  };

  const onFile = (file: File | undefined) => {
    setError("");
    setStatus("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (PNG, JPEG, WebP, GIF…).");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError("Image is larger than 20 MB. Please choose a smaller image.");
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const maxSide = 160;
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      processCanvas(canvas, file.name);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      setError("That file could not be read as an image.");
    };
    image.src = url;
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      setError("Load a video first, then capture a frame.");
      return;
    }
    const maxSide = 160;
    const scale = Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    processCanvas(canvas, "video frame");
  };

  const onVideoFile = (file: File | undefined) => {
    setError("");
    if (!file || !videoRef.current) return;
    if (!file.type.startsWith("video/")) {
      setError("Please choose a video file (MP4, WebM…).");
      return;
    }
    videoRef.current.src = URL.createObjectURL(file);
  };

  const copyPalette = async (kind: "hex" | "rgb" | "css") => {
    const text =
      kind === "css"
        ? `:root {\n${swatches.map((swatch, index) => `  --color-${index + 1}: ${swatch.hex};`).join("\n")}\n}`
        : swatches.map((swatch) => (kind === "hex" ? swatch.hex : swatch.rgb)).join(", ");
    try {
      await navigator.clipboard.writeText(text);
      setStatus(`Copied ${kind.toUpperCase()} palette to clipboard.`);
    } catch {
      setError("Clipboard access was denied by the browser.");
    }
  };

  const exportPalette = () => {
    const lines = [
      "CineMax Color Palette",
      "",
      ...swatches.map((swatch, index) => `${index + 1}. ${swatch.hex} · ${swatch.rgb} · ${swatch.share.toFixed(1)}%`),
      "",
      "CSS:",
      `:root {`,
      ...swatches.map((swatch, index) => `  --color-${index + 1}: ${swatch.hex};`),
      `}`,
    ];
    download("palette.txt", lines.join("\n"));
  };

  return (
    <section className="tool-panel" aria-label="Color Palette Extractor">
      <div className="tool-controls">
        <div className="tool-field">
          <label htmlFor="palette-image">Image file</label>
          <input
            ref={fileRef}
            id="palette-image"
            type="file"
            accept="image/*"
            onChange={(event) => onFile(event.target.files?.[0])}
          />
        </div>
        <div className="tool-field">
          <label htmlFor="palette-count">Colours to extract</label>
          <input
            id="palette-count"
            type="number"
            min="2"
            max="12"
            value={count}
            onChange={(event) => setCount(Math.min(12, Math.max(2, Number(event.target.value) || 6)))}
          />
        </div>
      </div>

      <div className="tool-controls">
        <div className="tool-field">
          <label htmlFor="palette-video">Or extract from a video frame</label>
          <input id="palette-video" type="file" accept="video/*" onChange={(event) => onVideoFile(event.target.files?.[0])} />
        </div>
        <video ref={videoRef} className="tool-video" controls playsInline muted />
        <button type="button" className="tool-button" onClick={captureFrame}>
          Capture frame
        </button>
      </div>

      {error && <p className="tool-error" role="alert">{error}</p>}
      {status && <p className="tool-status" role="status">{status}</p>}

      {swatches.length > 0 && (
        <>
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Downscaled preview used for extraction" className="tool-preview-image" />
          )}
          <div className="palette-grid" aria-label="Extracted colours">
            {swatches.map((swatch) => (
              <div key={swatch.hex} className="palette-swatch">
                <span className="palette-chip" style={{ background: swatch.hex }} aria-hidden="true" />
                <span className="palette-hex">{swatch.hex}</span>
                <span className="palette-rgb">{swatch.rgb}</span>
                <span className="palette-share">{swatch.share.toFixed(1)}%</span>
              </div>
            ))}
          </div>
          <div className="tool-controls">
            <button type="button" className="tool-button" onClick={() => void copyPalette("hex")}>Copy HEX</button>
            <button type="button" className="tool-button" onClick={() => void copyPalette("rgb")}>Copy RGB</button>
            <button type="button" className="tool-button" onClick={() => void copyPalette("css")}>Copy CSS</button>
            <button type="button" className="tool-button tool-button-primary" onClick={exportPalette}>Download palette (.txt)</button>
          </div>
        </>
      )}
    </section>
  );
}
