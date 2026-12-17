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
 * Public-safe ad configuration. Only fields a visitor's browser needs are
 * exposed; nothing about the admin surface or analytics internals leaks.
 */
export async function getPublicAdConfig(): Promise<PublicAdConfig> {
  try {
    const rows = await withDb((db) => db.select().from(adSettings).limit(1));
    const row = rows[0];
    if (!row) return DEFAULT_AD_CONFIG;
    return {
      enabled: row.enabled ?? true,
      directLinkUrl: row.directLinkUrl || DEFAULT_AD_CONFIG.directLinkUrl,
      popupTitle: row.popupTitle || DEFAULT_AD_CONFIG.popupTitle,
      popupMessage: row.popupMessage || DEFAULT_AD_CONFIG.popupMessage,
      popupCtaLabel: row.popupCtaLabel || DEFAULT_AD_CONFIG.popupCtaLabel,
      maxPerSession: row.maxPerSession ?? 2,
      cooldownMinutes: row.cooldownMinutes ?? 30,
      showOnMobile: row.showOnMobile ?? true,
      showOnDesktop: row.showOnDesktop ?? true,
      delaySeconds: row.delaySeconds ?? 8,
    };
  } catch {
    return DEFAULT_AD_CONFIG;
  }
}
