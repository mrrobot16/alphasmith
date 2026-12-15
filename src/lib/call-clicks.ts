import { db } from "@/lib/mongo";
import type { Attribution } from "@/lib/attribution";

/** One tap or click on a call button (any tel: link on the public site). A tap is not an answered call. */
export type CallClick = {
  /** Page path the button was on, e.g. "/locations/portland". */
  page: string;
  /** Nearest data-section, e.g. "hero" or "sticky_call_bar". */
  section: string;
  /** The button's text or aria-label. */
  label: string;
  device: "mobile" | "desktop";
  /** Site that sent the visitor, from document.referrer, or "" for direct. */
  referrer: string;
  /** Ad click ID and UTM tags, when the visitor came from an ad or tagged link in the last 90 days. */
  source?: Attribution;
  createdAt: Date;
};

/** Saves a call click to the "call_clicks" collection. Returns false when MONGODB_URI is not set. */
export async function saveCallClick(click: Omit<CallClick, "createdAt">) {
  const col = (await db())?.collection<CallClick>("call_clicks");
  if (!col) return false;
  await col.insertOne({ ...click, createdAt: new Date() });
  return true;
}
