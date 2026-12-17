import { getPool } from "@/db";
import { withDb } from "@/db/with-db";
import { adSettings } from "@/db/schema";

export type PublicAdConfig = {
  enabled: boolean;
  directLinkUrl: string;
  popupTitle: string;
  popupMessage: string;
  popupCtaLabel: string;
  maxPerSession: number;
  cooldownMinutes: number;
  showOnMobile: boolean;
  showOnDesktop: boolean;
  delaySeconds: number;
};

export const DEFAULT_AD_CONFIG: PublicAdConfig = {
  enabled: true,
  directLinkUrl: "https://uplcm.com/4/12508332",
  popupTitle: "Sponsored",
  popupMessage: "Support CineMax — visit our sponsor.",
  popupCtaLabel: "Visit sponsor",
  maxPerSession: 2,
  cooldownMinutes: 30,
  showOnMobile: true,
  showOnDesktop: true,
  delaySeconds: 8,
};

/**
 * Public-safe ad configuration. The URL is intentionally fixed to the
 * approved Monetag Direct Link; the private sponsor settings control only
 * whether and how often the popup is shown, and the device class.
 */
export async function getPublicAdConfig(): Promise<PublicAdConfig> {
  let config = DEFAULT_AD_CONFIG;

  try {
    const rows = await withDb((db) => db.select().from(adSettings).limit(1));
    const row = rows[0];
    if (row) {
      config = {
        enabled: row.enabled ?? DEFAULT_AD_CONFIG.enabled,
        directLinkUrl: DEFAULT_AD_CONFIG.directLinkUrl,
        popupTitle: row.popupTitle || DEFAULT_AD_CONFIG.popupTitle,
        popupMessage: row.popupMessage || DEFAULT_AD_CONFIG.popupMessage,
        popupCtaLabel: row.popupCtaLabel || DEFAULT_AD_CONFIG.popupCtaLabel,
        maxPerSession: Math.max(1, Math.min(2, row.maxPerSession ?? DEFAULT_AD_CONFIG.maxPerSession)),
        cooldownMinutes: Math.max(0, row.cooldownMinutes ?? DEFAULT_AD_CONFIG.cooldownMinutes),
        showOnMobile: row.showOnMobile ?? DEFAULT_AD_CONFIG.showOnMobile,
        showOnDesktop: row.showOnDesktop ?? DEFAULT_AD_CONFIG.showOnDesktop,
        delaySeconds: Math.max(0, row.delaySeconds ?? DEFAULT_AD_CONFIG.delaySeconds),
      };
    }
  } catch {
    // Database configuration is optional at build time; use safe public defaults.
  }

  // The dashboard's sponsor controls predate the ad_settings schema. Prefer
  // their enabled/device/frequency values when that table has been migrated so
  // the private controls govern the single public popup rather than a second
  // overlapping offer component.
  try {
    const { rows } = await getPool().query(
      "select enabled, device, cap, cooldown from sponsor_settings where id=1",
    );
    const sponsor = rows[0];
    if (sponsor) {
      const device = sponsor.device === "mobile" || sponsor.device === "desktop" ? sponsor.device : "all";
      const cap = Number(sponsor.cap);
      const cooldown = Number(sponsor.cooldown);
      config = {
        ...config,
        enabled: Boolean(sponsor.enabled),
        maxPerSession: Number.isFinite(cap) ? Math.max(1, Math.min(2, Math.floor(cap))) : config.maxPerSession,
        cooldownMinutes: Number.isFinite(cooldown) ? Math.max(1, Math.min(1440, Math.floor(cooldown))) : config.cooldownMinutes,
        showOnMobile: device !== "desktop",
        showOnDesktop: device !== "mobile",
      };
    }
  } catch {
    // The migration is optional in local development; the ads table remains the fallback.
  }

  return config;
}
