import { saveCallClick } from "@/lib/call-clicks";
import { cleanAttribution } from "@/lib/attribution";

// Best-effort per-IP limit (in memory, so it resets on cold starts). Keeps a script from filling the collection.
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 20;
}

const str = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/[\u0000-\u001f]/g, "").trim().slice(0, max) : "";

/** Records one call-button tap. Sent by CallClickTracker with navigator.sendBeacon. Always answers 204. */
export async function POST(req: Request) {
  const user_agent = req.headers.get("user-agent") ?? "";
  if (/bot|crawl|spider|headless/i.test(user_agent)) return new Response(null, { status: 204 });

  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (rateLimited(ip)) return new Response(null, { status: 204 });

  let body: Record<string, unknown> = {};
  try {
    body = JSON.parse(await req.text());
  } catch {
    return new Response(null, { status: 400 });
  }

  const page = str(body.page, 200);
  if (!page.startsWith("/")) return new Response(null, { status: 400 });

  // Keep only the referring site's host, not its full URL.
  let referrer = "";
  try {
    referrer = body.referrer ? new URL(str(body.referrer, 500)).host : "";
  } catch {}

  const source = cleanAttribution(body.source);

  try {
    await saveCallClick({
      page,
      section: str(body.section, 50) || "page",
      label: str(body.label, 80),
      device: /Mobi|Android|iPhone|iPad/i.test(user_agent) ? "mobile" : "desktop",
      referrer,
      // Left out when unknown: the MongoDB driver would store undefined as null.
      ...(source ? { source } : {}),
    });
  } catch (error) {
    console.error("[call-clicks] Could not save call click to MongoDB", error);
  }
  return new Response(null, { status: 204 });
}
