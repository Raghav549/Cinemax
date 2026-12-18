#!/usr/bin/env node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import dns from "node:dns/promises";

const base = new URL(process.env.AUDIT_BASE_URL || "https://cinemaxtv.space");
const expectedHost = "cinemaxtv.space";
const localSw = await readFile(new URL("../public/sw.js", import.meta.url));
const expectedSwHash = createHash("sha256").update(localSw).digest("hex");
const report = { target: base.origin, startedAt: new Date().toISOString(), checks: [], failures: [] };

function record(name, result, detail = "") {
  report.checks.push({ name, result, detail });
  console.log(`${result ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!result) report.failures.push(name);
}

async function request(url, method = "GET", options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    return await fetch(url, {
      method,
      redirect: options.redirect || "manual",
      headers: options.headers || { "user-agent": "CineMax-SEO-Audit/1.0 (+https://cinemaxtv.space)" },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function follow(url, max = 8) {
  const chain = [];
  let current = new URL(url);
  for (let i = 0; i < max; i++) {
    const res = await request(current, "GET");
    chain.push({ url: current.href, status: res.status, location: res.headers.get("location") });
    if (![301, 302, 303, 307, 308].includes(res.status)) return { chain, response: res };
    const location = res.headers.get("location");
    if (!location) return { chain, response: res };
    current = new URL(location, current);
  }
  return { chain, response: null };
}

try {
  const [a, aaaa, cname] = await Promise.allSettled([
    dns.resolve4("cinemaxtv.space"), dns.resolve6("cinemaxtv.space"), dns.resolveCname("www.cinemaxtv.space"),
  ]);
  record("DNS A record lookup", a.status === "fulfilled", a.status === "fulfilled" ? a.value.join(", ") : a.reason.code || a.reason.message);
  record("DNS AAAA record lookup", aaaa.status === "fulfilled" || aaaa.reason?.code === "ENODATA", aaaa.status === "fulfilled" ? aaaa.value.join(", ") : aaaa.reason?.code || "no AAAA record");
  record("WWW CNAME lookup", cname.status === "fulfilled" || cname.reason?.code === "ENODATA", cname.status === "fulfilled" ? cname.value.join(", ") : cname.reason?.code || "no CNAME record");
} catch (error) {
  record("DNS lookups", false, error.message);
}

const hostCases = [
  "http://cinemaxtv.space/seo-audit-probe?keep=1",
  "https://cinemaxtv.space/seo-audit-probe?keep=1",
  "http://www.cinemaxtv.space/seo-audit-probe?keep=1",
  "https://www.cinemaxtv.space/seo-audit-probe?keep=1",
];
for (const url of hostCases) {
  try {
    const result = await follow(url);
    const final = result.chain.at(-1);
    const chainText = result.chain.map((hop) => `${hop.status} ${hop.url}`).join(" → ");
    const redirectRequired = new URL(url).hostname !== expectedHost || new URL(url).protocol !== "https:";
    const redirectedCanonical = final?.url.startsWith(`https://${expectedHost}/seo-audit-probe?keep=1`);
    record(`Canonical redirect ${url}`, Boolean(final) && (!redirectRequired || redirectedCanonical), chainText);
    if (new URL(url).hostname === expectedHost && new URL(url).protocol === "https:") {
      record("Canonical probe is a normal page response", final?.status === 404 || final?.status === 200, `final ${final?.status ?? "no response"}`);
    }
  } catch (error) {
    record(`Canonical redirect ${url}`, false, error.message);
  }
}

let swResponse;
try {
  swResponse = await request(new URL("/sw.js", base));
  const bytes = Buffer.from(await swResponse.arrayBuffer());
  const liveHash = createHash("sha256").update(bytes).digest("hex");
  record("/sw.js anonymous GET 200", swResponse.status === 200, `${swResponse.status} ${swResponse.headers.get("content-type")}`);
  record("/sw.js JavaScript MIME", /(?:javascript|ecmascript)/i.test(swResponse.headers.get("content-type") || ""), swResponse.headers.get("content-type") || "missing content-type");
  record("/sw.js exact original SHA-256", liveHash === expectedSwHash, `repo=${expectedSwHash} live=${liveHash}`);
  record("/sw.js body is the supplied Monetag service worker", bytes.equals(localSw), `${bytes.byteLength} bytes`);
} catch (error) {
  record("/sw.js anonymous GET", false, error.message);
}
try {
  const res = await request(new URL("/sw.js", base), "HEAD");
  record("/sw.js anonymous HEAD 200", res.status === 200, `${res.status} ${res.headers.get("content-type")}`);
} catch (error) {
  record("/sw.js anonymous HEAD", false, error.message);
}

let homeHtml = "";
for (const [path, label] of [["/", "homepage"], ["/robots.txt", "robots.txt"], ["/sitemap.xml", "sitemap.xml"]]) {
  try {
    const res = await request(new URL(path, base));
    const body = await res.text();
    record(`${label} returns 200`, res.status === 200, `${res.status} ${res.headers.get("content-type")}`);
    if (path === "/") {
      homeHtml = body;
      record("homepage has server-rendered primary content", /<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(body) && /Discover entertainment/i.test(body), `${body.length} HTML characters`);
      record("homepage has canonical metadata", /<link[^>]+rel="canonical"[^>]+href="https:\/\/cinemaxtv\.space\//i.test(body), "canonical link inspection");
      record("homepage has no robots noindex", !/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(body) && !/x-robots-tag/i.test(res.headers.get("x-robots-tag") || ""), "meta and response header");
    } else if (path === "/robots.txt") {
      record("robots declares canonical sitemap", body.includes("Sitemap: https://cinemaxtv.space/sitemap.xml"), "Sitemap directive");
      record("robots allows public directory routes", !/^Disallow:\s*\/(?:category|ai-tools|ai-models|news|articles|tools|rankings)/im.test(body), "public route disallow scan");
      record("robots allows public rendering APIs", !/^Disallow:\s*\/api\/(?:movies|slides|categories)/im.test(body), "public JSON resources remain available to renderers");
      record("robots excludes private admin APIs", /^Disallow:\s*\/api\/admin\//im.test(body), "sensitive route exclusion");
    } else {
      record("sitemap is XML sitemap index or urlset", /<\s*(?:sitemapindex|urlset)\b/.test(body), "root XML element");
      record("sitemap contains canonical homepage", body.includes("https://cinemaxtv.space/") || body.includes("https://cinemaxtv.space/sitemaps/pages.xml"), "homepage must be included by the index or a child sitemap");
      const children = [...body.matchAll(/<loc>(https:\/\/cinemaxtv\.space[^<]+)<\/loc>/g)].map((m) => m[1]);
      report.sitemapChildren = children;
      record("sitemap has at least one child or URL", children.length > 0, `${children.length} loc element(s)`);
      for (const child of children) {
        if (new URL(child).pathname === "/") continue;
        try {
          const childRes = await request(child);
          const childBody = await childRes.text();
          const validXml = /<\s*(?:urlset|sitemapindex)\b/.test(childBody);
          record(`sitemap child ${new URL(child).pathname}`, childRes.status === 200 && validXml, `${childRes.status} ${childRes.headers.get("content-type")}; ${[...childBody.matchAll(/<loc>/g)].length} loc`);
        } catch (error) {
          record(`sitemap child ${new URL(child).pathname}`, false, error.message);
        }
      }
    }
  } catch (error) {
    record(`${label} request`, false, error.message);
  }
}

if (process.argv.includes("--audit-pages") && report.sitemapChildren?.length) {
  const sitemapUrls = [];
  const queue = [...report.sitemapChildren];
  while (queue.length) {
    const sitemapUrl = queue.shift();
    try {
      const response = await request(sitemapUrl);
      if (!response.ok) continue;
      const text = await response.text();
      for (const [, loc] of text.matchAll(/<loc>(https:\/\/cinemaxtv\.space[^<]+)<\/loc>/g)) {
        if (/^https:\/\/cinemaxtv\.space\/(?:sitemaps|maps)\//.test(loc)) queue.push(loc);
        else sitemapUrls.push(loc);
      }
    } catch { /* The main summary retains the failing sitemap outcome. */ }
  }
  report.urlCount = sitemapUrls.length;
  const unique = [...new Set(sitemapUrls)];
  report.duplicateSitemapUrlCount = sitemapUrls.length - unique.length;
  let broken = 0;
  for (const url of unique) {
    try {
      const res = await request(url, "GET", { redirect: "follow" });
      if (!res.ok) broken += 1;
    } catch { broken += 1; }
  }
  record("sitemap URLs resolve", broken === 0, `${unique.length} unique URLs checked; ${broken} non-2xx/errors`);
}

report.completedAt = new Date().toISOString();
report.summary = { checks: report.checks.length, passed: report.checks.filter((x) => x.result).length, failed: report.failures.length };
console.log(JSON.stringify(report, null, 2));
if (report.failures.length) process.exitCode = 1;
