"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";

type RatioOption = { id: string; label: string; value: number };
const RATIOS: RatioOption[] = [
  { id: "16:9", label: "16:9 display", value: 16 / 9 },
  { id: "4:3", label: "4:3 display", value: 4 / 3 },
  { id: "21:9", label: "21:9 ultrawide", value: 21 / 9 },
  { id: "32:9", label: "32:9 super ultrawide", value: 32 / 9 },
  { id: "2.39:1", label: "2.39:1 cinema", value: 2.39 },
  { id: "1.85:1", label: "1.85:1 cinema", value: 1.85 },
  { id: "1.37:1", label: "1.37:1 Academy", value: 1.37 },
  { id: "custom", label: "Custom ratio", value: 0 },
];

function positive(value: string): number | null {
  const parsed = Number(value);
  return value.trim() && Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export default function ScreenCropSimulator() {
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [ratioId, setRatioId] = useState("16:9");
  const [customWidth, setCustomWidth] = useState("2.39");
  const [customHeight, setCustomHeight] = useState("1");
  const [fitMode, setFitMode] = useState<"crop" | "letterbox">("crop");
  const [previewUrl, setPreviewUrl] = useState("");

  const customWidthValue = positive(customWidth);
  const customHeightValue = positive(customHeight);
  const customRatio = customWidthValue !== null && customHeightValue !== null
    ? customWidthValue / customHeightValue
    : null;
  const targetRatio = ratioId === "custom"
    ? customRatio ?? 0
    : RATIOS.find((item) => item.id === ratioId)?.value ?? 16 / 9;
  const invalidCustomRatio = ratioId === "custom" && (!customRatio || !Number.isFinite(customRatio));
  const sourceWidth = positive(width);
  const sourceHeight = positive(height);

  const result = useMemo(() => {
    if (!sourceWidth || !sourceHeight || !Number.isFinite(targetRatio) || targetRatio <= 0) return null;
    const sourceRatio = sourceWidth / sourceHeight;
    if (fitMode === "crop") {
      const cropWidth = sourceRatio > targetRatio ? sourceHeight * targetRatio : sourceWidth;
      const cropHeight = sourceRatio > targetRatio ? sourceHeight : sourceWidth / targetRatio;
      return {
        sourceRatio,
        outputWidth: cropWidth,
        outputHeight: cropHeight,
        croppedPercent: (1 - (cropWidth * cropHeight) / (sourceWidth * sourceHeight)) * 100,
        letterboxedPercent: 0,
      };
    }
    const frameWidth = Math.max(sourceWidth, sourceHeight * targetRatio);
    const frameHeight = Math.max(sourceHeight, sourceWidth / targetRatio);
    return {
      sourceRatio,
      outputWidth: frameWidth,
      outputHeight: frameHeight,
      croppedPercent: 0,
      letterboxedPercent: (1 - (sourceWidth * sourceHeight) / (frameWidth * frameHeight)) * 100,
    };
  }, [sourceWidth, sourceHeight, targetRatio, fitMode]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const chooseImage = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    setPreviewUrl(URL.createObjectURL(file));
  };

  return (
    <section className="tool-panel" aria-label="Screen size and cinema crop simulator">
      <div className="tool-controls">
        <div className="tool-field"><label htmlFor="crop-width">Source width (pixels)</label><input id="crop-width" type="number" min="1" step="1" value={width} onChange={(event) => setWidth(event.target.value)} inputMode="numeric" /></div>
        <div className="tool-field"><label htmlFor="crop-height">Source height (pixels)</label><input id="crop-height" type="number" min="1" step="1" value={height} onChange={(event) => setHeight(event.target.value)} inputMode="numeric" /></div>
        <div className="tool-field"><label htmlFor="crop-ratio">Target aspect ratio</label><select id="crop-ratio" value={ratioId} onChange={(event) => setRatioId(event.target.value)}>{RATIOS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></div>
        {ratioId === "custom" && <>
          <div className="tool-field"><label htmlFor="crop-custom-width">Custom ratio width</label><input id="crop-custom-width" type="number" min="0.01" step="any" value={customWidth} onChange={(event) => setCustomWidth(event.target.value)} /></div>
          <div className="tool-field"><label htmlFor="crop-custom-height">Custom ratio height</label><input id="crop-custom-height" type="number" min="0.01" step="any" value={customHeight} onChange={(event) => setCustomHeight(event.target.value)} /></div>
        </>}
        <div className="tool-field"><label htmlFor="crop-fit">Preview behavior</label><select id="crop-fit" value={fitMode} onChange={(event) => setFitMode(event.target.value as typeof fitMode)}><option value="crop">Crop to fill</option><option value="letterbox">Fit with letterboxing</option></select></div>
        <div className="tool-field tool-field-wide"><label htmlFor="crop-image">Optional local preview image</label><input id="crop-image" type="file" accept="image/*" onChange={(event) => chooseImage(event.target.files?.[0])} /></div>
      </div>
      <p className="tool-note">Dimensions are calculated from the values you enter. Ratios are common display and cinema formats, not a claim about any specific screen or film. The preview uses the image&apos;s intrinsic aspect ratio; for matching calculations, use its actual pixel dimensions.</p>
      {invalidCustomRatio && <p className="tool-error" role="alert">Enter finite positive values for both sides of the custom ratio.</p>}
      {result && (
        <div className="tool-results" aria-live="polite">
          <div className="tool-result-row"><span>Source ratio</span><strong>{result.sourceRatio.toFixed(4)}:1</strong></div>
          <div className="tool-result-row"><span>Target ratio</span><strong>{targetRatio.toFixed(4)}:1</strong></div>
          <div className="tool-result-row tool-result-total"><span>{fitMode === "crop" ? "Center-crop output" : "Letterboxed canvas"}</span><strong>{Math.round(result.outputWidth)} × {Math.round(result.outputHeight)} px</strong></div>
          {fitMode === "crop"
            ? <div className="tool-result-row"><span>Source area cropped</span><strong>{result.croppedPercent.toFixed(1)}%</strong></div>
            : <div className="tool-result-row"><span>Canvas occupied by image</span><strong>{(100 - result.letterboxedPercent).toFixed(1)}%</strong></div>}
        </div>
      )}
      {!invalidCustomRatio && (
        <div className="crop-preview-wrap">
          <div className="crop-preview-frame" style={{ aspectRatio: `${targetRatio || 16 / 9}` }} aria-label={`Preview frame at ${targetRatio.toFixed(3)} to 1`}>
            {previewUrl ? <img src={previewUrl} alt="Local crop preview" style={{ objectFit: fitMode === "crop" ? "cover" : "contain" }} /> : <span>Choose an image to preview the crop</span>}
          </div>
        </div>
      )}
      <p className="tool-note">The preview image stays on this device. No image is uploaded or modified by the simulator.</p>
    </section>
  );
}
