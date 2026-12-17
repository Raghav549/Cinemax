"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";

type MetadataReport = { format: string; markers: string[]; note: string };

const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, start + length));

function inspectImage(bytes: Uint8Array, mime: string): MetadataReport {
  const markers = new Set<string>();
  let format = mime || "unknown image";

  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    format = "JPEG";
    let offset = 2;
    while (offset + 4 <= bytes.length && bytes[offset] === 0xff) {
      while (bytes[offset] === 0xff) offset += 1;
      const marker = bytes[offset++];
      if (marker === 0xda || marker === 0xd9) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      const length = (bytes[offset] << 8) | bytes[offset + 1];
      if (length < 2 || offset + length > bytes.length) break;
      const payloadStart = offset + 2;
      const payloadLength = length - 2;
      if (marker === 0xe1) {
        const prefix = ascii(bytes, payloadStart, Math.min(40, payloadLength));
        if (prefix.startsWith("Exif\0\0")) markers.add("EXIF");
        else if (prefix.startsWith("http://ns.adobe.com/xap/1.0/")) markers.add("XMP");
        else markers.add("APP1 metadata");
      } else if (marker === 0xed) markers.add("IPTC / Photoshop APP13");
      else if (marker === 0xfe) markers.add("JPEG comment");
      else if (marker === 0xe2 && ascii(bytes, payloadStart, Math.min(12, payloadLength)).startsWith("ICC_PROFILE")) markers.add("ICC color profile");
      offset += length;
    }
  } else if (bytes.length >= 8 && ascii(bytes, 0, 8) === "\x89PNG\r\n\x1a\n") {
    format = "PNG";
    let offset = 8;
    while (offset + 12 <= bytes.length) {
      const length = new DataView(bytes.buffer, bytes.byteOffset + offset, 4).getUint32(0, false);
      if (length > bytes.length - offset - 12) break;
      const type = ascii(bytes, offset + 4, 4);
      if (type === "eXIf") markers.add("EXIF");
      if (["tEXt", "zTXt", "iTXt"].includes(type)) markers.add("PNG text metadata");
      if (type === "iCCP") markers.add("ICC color profile");
      offset += 12 + length;
      if (type === "IEND") break;
    }
  } else if (bytes.length >= 12 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") {
    format = "WebP";
    let offset = 12;
    while (offset + 8 <= bytes.length) {
      const type = ascii(bytes, offset, 4);
      const length = new DataView(bytes.buffer, bytes.byteOffset + offset + 4, 4).getUint32(0, true);
      if (length > bytes.length - offset - 8) break;
      if (type === "EXIF") markers.add("EXIF");
      if (type === "XMP ") markers.add("XMP");
      if (type === "ICCP") markers.add("ICC color profile");
      if (type === "IPTC") markers.add("IPTC");
      offset += 8 + length + (length % 2);
    }
  }

  const found = [...markers];
  return {
    format,
    markers: found,
    note: found.length
      ? "Recognized metadata marker segments were found. Re-encoding creates a fresh image without carrying those segments forward."
      : "No common metadata markers were detected. This browser-side check is not a forensic guarantee; re-encoding still creates a fresh image file.",
  };
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function MetadataCleaner() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [report, setReport] = useState<MetadataReport | null>(null);
  const [outputFormat, setOutputFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const [quality, setQuality] = useState(0.92);
  const [cleaned, setCleaned] = useState<Blob | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const chooseFile = async (next: File | undefined) => {
    setError("");
    setReport(null);
    setCleaned(null);
    setFile(null);
    setPreviewUrl("");
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(next.type)) {
      setError("Choose a JPEG, PNG, WebP, or GIF image.");
      return;
    }
    setFile(next);
    setPreviewUrl(URL.createObjectURL(next));
    try {
      const bytes = new Uint8Array(await next.arrayBuffer());
      setReport(inspectImage(bytes, next.type));
    } catch {
      setError("This image could not be inspected in the browser.");
    }
  };

  const clean = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    setCleaned(null);
    try {
      const bitmap = await createImageBitmap(file);
      if (bitmap.width * bitmap.height > 40_000_000) {
        bitmap.close();
        setError("This image exceeds the 40-megapixel in-browser processing limit. Use a smaller copy to avoid exhausting device memory.");
        setBusy(false);
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is not available.");
      if (outputFormat === "image/jpeg") {
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(bitmap, 0, 0);
      bitmap.close();
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => result ? resolve(result) : reject(new Error("The browser could not encode this image.")),
          outputFormat,
          outputFormat === "image/jpeg" ? quality : undefined,
        );
      });
      setCleaned(blob);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Image cleaning failed in this browser.");
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (!file || !cleaned) return;
    const extension = outputFormat === "image/jpeg" ? "jpg" : "png";
    const name = file.name.replace(/\.[^.]+$/, "") || "image";
    downloadBlob(cleaned, `${name}-clean.${extension}`);
  };

  return (
    <section className="tool-panel" aria-label="Image metadata inspector and cleaner">
      <div className="tool-controls">
        <div className="tool-field tool-field-wide">
          <label htmlFor="metadata-file">Choose an image</label>
          <input id="metadata-file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => void chooseFile(event.target.files?.[0])} />
        </div>
        <div className="tool-field">
          <label htmlFor="metadata-format">Clean output format</label>
          <select id="metadata-format" value={outputFormat} onChange={(event) => { setOutputFormat(event.target.value as "image/png" | "image/jpeg"); setCleaned(null); }}>
            <option value="image/png">PNG (lossless)</option>
            <option value="image/jpeg">JPEG</option>
          </select>
        </div>
        {outputFormat === "image/jpeg" && (
          <div className="tool-field">
            <label htmlFor="metadata-quality">JPEG quality: {Math.round(quality * 100)}%</label>
            <input id="metadata-quality" type="range" min="0.5" max="1" step="0.01" value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
          </div>
        )}
      </div>
      {previewUrl && <img className="tool-preview-image" src={previewUrl} alt="Selected image preview" />}
      {report && (
        <div className="tool-results" aria-live="polite">
          <div className="tool-result-row"><span>Detected file format</span><strong>{report.format}</strong></div>
          <div className="tool-result-row"><span>File size</span><strong>{(file!.size / 1_000_000).toFixed(2)} MB</strong></div>
          <div className="tool-result-row"><span>Recognized metadata markers</span><strong>{report.markers.length ? report.markers.join(", ") : "None detected"}</strong></div>
          <p className="tool-note">{report.note}</p>
        </div>
      )}
      {error && <p className="tool-error" role="alert">{error}</p>}
      <p className="tool-note">Inspection and re-encoding happen locally in your browser. The image is not uploaded. Re-encoding may change format, file size, and image quality.</p>
      {file?.type === "image/gif" && <p className="tool-note">Animated GIFs are re-encoded as a still image; only the decoded frame is saved.</p>}
      <div className="tool-actions">
        <button className="tool-button tool-button-primary" type="button" onClick={() => void clean()} disabled={!file || busy}>{busy ? "Cleaning…" : "Re-encode and strip metadata"}</button>
        <button className="tool-button" type="button" onClick={save} disabled={!cleaned}>Download cleaned image</button>
      </div>
      {cleaned && <p className="tool-status" role="status">Cleaned image ready — {cleaned.size.toLocaleString()} bytes.</p>}
    </section>
  );
}
