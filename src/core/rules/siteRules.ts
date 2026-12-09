// src/core/rules/siteRules.ts
// Names for the marketing site's pages and download platforms, and the visit-to-download rate. Pure: imports only
// the text file, so tests/portalRulesCheck.mjs can run it with plain Node.
import { t, type TextKey } from '../../text/portalText.ts';

// Every page thrifts.co.ke draws (thrifts_home: src/text/searchPages.ts). An address not listed shows as itself.
const PAGES: Record<string, TextKey> = {
  '/': 'page.home',
  '/shop': 'page.shop',
  '/search': 'page.shop',
  '/pos-system-kenya': 'page.pos',
  '/inventory-management': 'page.inventory',
  '/online-shop-kenya': 'page.onlineShop',
  '/sell-on-social-media': 'page.social',
  '/mpesa-reconciliation': 'page.mpesa',
};

export function pageLabel(path: string): string {
  const key = PAGES[path];
  return key ? t(key) : path;
}

export function platformLabel(platform: string): string {
  const key = `platform.${platform}` as TextKey;
  const text = t(key);
  return text === key ? platform : text;
}

// 12 downloads from 400 visits -> "3.0%". No visits -> null (the screen says so in words).
export function downloadRate(visits: number, downloads: number): string | null {
  if (!visits) return null;
  return `${((downloads / visits) * 100).toFixed(1)}%`;
}
