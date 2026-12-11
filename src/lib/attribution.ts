/**
 * Where a visitor came from: Google Ads click IDs and UTM tags from the URL they landed on.
 * Kept in the browser so a call tap or quote request later in the visit (or on a return visit)
 * can be credited to the ad that brought them, and later uploaded to Google Ads as a booked job.
 */
export type Attribution = {
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  /** Path the visitor landed on from the ad or tagged link. */
  landingPage?: string;
  /** When they landed (ISO). Google Ads takes offline conversions up to 90 days after the click. */
  landedAt?: string;
};

const KEYS = ["gclid", "gbraid", "wbraid", "utmSource", "utmMedium", "utmCampaign", "utmTerm", "landingPage", "landedAt"] as const;
const PARAMS: Partial<Record<(typeof KEYS)[number], string>> = {
  gclid: "gclid",
  gbraid: "gbraid",
  wbraid: "wbraid",
  utmSource: "utm_source",
  utmMedium: "utm_medium",
  utmCampaign: "utm_campaign",
  utmTerm: "utm_term",
};
const CLICK_IDS = new Set(["gclid", "gbraid", "wbraid"]);

const STORAGE_KEY = "alpha_source";
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

/**
 * Keeps only known fields as short plain strings. Click IDs may hold only letters, digits, "-" and "_".
 * Used on the server for anything the browser sends. Returns undefined when nothing is left.
 */
export function cleanAttribution(raw: unknown): Attribution | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const out: Attribution = {};
  for (const key of KEYS) {
    const value = (raw as Record<string, unknown>)[key];
    if (typeof value !== "string") continue;
    const s = value.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 300);
    if (!s || (CLICK_IDS.has(key) && !/^[\w-]+$/.test(s))) continue;
    out[key] = s;
  }
  return Object.keys(out).length ? out : undefined;
}

/** True when the visit came from a Google Ads click. */
export function isGoogleAds(a?: Attribution | null) {
  if (!a) return false;
  return Boolean(
    a.gclid || a.gbraid || a.wbraid || (a.utmSource?.toLowerCase() === "google" && /^(cpc|ppc|paid)/i.test(a.utmMedium ?? "")),
  );
}

/** Short plain-English source for the owner, e.g. "Google Ads · gates · gate repair", or "" when unknown. */
export function attributionLabel(a?: Attribution | null) {
  if (!a) return "";
  const source = isGoogleAds(a) ? "Google Ads" : [a.utmSource, a.utmMedium].filter(Boolean).join(" / ");
  return [source, a.utmCampaign, a.utmTerm].filter(Boolean).join(" · ");
}

/**
 * Browser only. Saves the source when the current URL carries click IDs or UTM tags (the newest ad
 * click wins), then returns what is saved, or {} when the visitor didn't come from a tagged link
 * in the last 90 days. Safe to call on every page.
 */
export function currentAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  const q = new URLSearchParams(window.location.search);
  const incoming: Record<string, string> = {};
  for (const [key, param] of Object.entries(PARAMS)) {
    const value = q.get(param);
    if (value) incoming[key] = value;
  }

  try {
    if (Object.keys(incoming).length) {
      const fresh = cleanAttribution({ ...incoming, landingPage: window.location.pathname, landedAt: new Date().toISOString() });
      if (fresh) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
    }
    const saved = cleanAttribution(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"));
    if (!saved) return {};
    if (!saved.landedAt || Date.now() - Date.parse(saved.landedAt) > MAX_AGE_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return {};
    }
    return saved;
  } catch {
    // Storage blocked (private mode, strict settings): still credit this page view.
    return cleanAttribution(incoming) ?? {};
  }
}
