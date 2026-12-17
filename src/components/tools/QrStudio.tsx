"use client";

import { useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

type Mode = "url" | "text" | "wifi" | "contact";

function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1").replace(/\r?\n/g, "\\n");
}

function escapeVCard(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([;,])/g, "\\$1");
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function QrStudio() {
  const [mode, setMode] = useState<Mode>("url");
  const [content, setContent] = useState("");
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [security, setSecurity] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [hidden, setHidden] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [error, setError] = useState("");
  const qrRef = useRef<HTMLDivElement>(null);

  const payload = useMemo(() => {
    if (mode === "url" || mode === "text") return content.trim();
    if (mode === "wifi") {
      if (!ssid.trim()) return "";
      return `WIFI:T:${security};S:${escapeWifi(ssid)};P:${security === "nopass" ? "" : escapeWifi(password)};H:${hidden ? "true" : "false"};;`;
    }
    const name = [lastName, firstName].map(escapeVCard).join(";");
    const formattedName = [firstName, lastName].filter(Boolean).map(escapeVCard).join(" ");
    if (!formattedName && !phone.trim() && !email.trim()) return "";
    return [
      "BEGIN:VCARD",
      "VERSION:3.0",
      name !== ";" ? `N:${name}` : "",
      formattedName ? `FN:${formattedName}` : "",
      organization.trim() ? `ORG:${escapeVCard(organization.trim())}` : "",
      phone.trim() ? `TEL;TYPE=CELL:${escapeVCard(phone.trim())}` : "",
      email.trim() ? `EMAIL:${escapeVCard(email.trim())}` : "",
      "END:VCARD",
    ].filter(Boolean).join("\n");
  }, [mode, content, ssid, password, security, hidden, firstName, lastName, phone, email, organization]);

  const byteLength = new TextEncoder().encode(payload).length;
  const canRender = Boolean(payload) && byteLength <= 1900;

  const svgText = () => {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return null;
    return new XMLSerializer().serializeToString(svg);
  };

  const downloadSvg = () => {
    const source = svgText();
    if (!source) return;
    saveBlob(new Blob([source], { type: "image/svg+xml;charset=utf-8" }), "cinemax-qr.svg");
  };

  const downloadPng = async () => {
    const source = svgText();
    if (!source) return;
    setError("");
    const url = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 768;
      canvas.height = 768;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is not available in this browser.");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => result ? resolve(result) : reject(new Error("PNG export failed.")), "image/png");
      });
      saveBlob(blob, "cinemax-qr.png");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "PNG export failed in this browser.");
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
  };

  return (
    <section className="tool-panel" aria-label="Offline QR code studio">
      <div className="tool-field">
        <label htmlFor="qr-mode">QR content type</label>
        <select id="qr-mode" value={mode} onChange={(event) => switchMode(event.target.value as Mode)}>
          <option value="url">URL</option>
          <option value="text">Plain text</option>
          <option value="wifi">Wi-Fi network</option>
          <option value="contact">Contact card (vCard)</option>
        </select>
      </div>
      {(mode === "url" || mode === "text") && (
        <label className="tool-field tool-field-stack" htmlFor="qr-content">
          <span>{mode === "url" ? "URL" : "Text"}</span>
          <textarea id="qr-content" className="tool-textarea" rows={4} value={content} onChange={(event) => setContent(event.target.value)} placeholder={mode === "url" ? "https://example.com" : "Enter the text to encode"} />
        </label>
      )}
      {mode === "wifi" && (
        <div className="tool-controls">
          <div className="tool-field"><label htmlFor="qr-ssid">Network name (SSID)</label><input id="qr-ssid" value={ssid} onChange={(event) => setSsid(event.target.value)} /></div>
          <div className="tool-field"><label htmlFor="qr-security">Security</label><select id="qr-security" value={security} onChange={(event) => setSecurity(event.target.value as typeof security)}><option value="WPA">WPA / WPA2</option><option value="WEP">WEP</option><option value="nopass">Open network</option></select></div>
          {security !== "nopass" && <div className="tool-field"><label htmlFor="qr-password">Password</label><input id="qr-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="off" /></div>}
          <label className="tool-checkbox"><input type="checkbox" checked={hidden} onChange={(event) => setHidden(event.target.checked)} /> Hidden network</label>
        </div>
      )}
      {mode === "contact" && (
        <div className="tool-controls">
          <div className="tool-field"><label htmlFor="qr-first">First name</label><input id="qr-first" value={firstName} onChange={(event) => setFirstName(event.target.value)} /></div>
          <div className="tool-field"><label htmlFor="qr-last">Last name</label><input id="qr-last" value={lastName} onChange={(event) => setLastName(event.target.value)} /></div>
          <div className="tool-field"><label htmlFor="qr-phone">Phone</label><input id="qr-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} /></div>
          <div className="tool-field"><label htmlFor="qr-email">Email</label><input id="qr-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></div>
          <div className="tool-field"><label htmlFor="qr-org">Organization</label><input id="qr-org" value={organization} onChange={(event) => setOrganization(event.target.value)} /></div>
        </div>
      )}
      <p className="tool-note">QR encoding and export run locally in your browser. Wi-Fi or contact details are encoded into the downloaded code; no data is uploaded.</p>
      {payload && byteLength > 1900 && <p className="tool-error" role="alert">This content is too large for the local QR encoder limit. Reduce it to 1,900 UTF-8 bytes or fewer.</p>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {canRender && (
        <div className="qr-output">
          <div className="qr-code" ref={qrRef}>
            <QRCodeSVG value={payload} size={256} level="M" marginSize={4} bgColor="#ffffff" fgColor="#101018" />
          </div>
          <div className="tool-actions">
            <button className="tool-button tool-button-primary" type="button" onClick={downloadPng}>Download PNG</button>
            <button className="tool-button" type="button" onClick={downloadSvg}>Download SVG</button>
          </div>
        </div>
      )}
    </section>
  );
}
