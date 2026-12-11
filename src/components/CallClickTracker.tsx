"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { currentAttribution } from "@/lib/attribution";

/**
 * Sends every tap on a tel: link to /api/call-click, which stores it in MongoDB with where the visitor came from.
 * Works without any analytics env vars. The server does nothing when MONGODB_URI is blank.
 */
export function CallClickTracker() {
  const pathname = usePathname();

  // Saves the ad click ID or UTM tags from the landing URL, so a tap on a later page still counts for the ad.
  useEffect(() => {
    currentAttribution();
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="tel:"]');
      if (!a) return;
      const label = (a.dataset.trackLabel ?? a.getAttribute("aria-label") ?? a.textContent ?? "")
        .replace(/\s+/g, " ")
        .trim();
      const body = JSON.stringify({
        page: window.location.pathname,
        section: a.closest<HTMLElement>("[data-section]")?.dataset.section ?? "page",
        label,
        referrer: document.referrer && !document.referrer.includes(window.location.host) ? document.referrer : "",
        source: currentAttribution(),
      });
      // sendBeacon survives the page handing off to the phone app; fetch keepalive is the fallback.
      const sent = navigator.sendBeacon?.("/api/call-click", new Blob([body], { type: "application/json" }));
      if (!sent) fetch("/api/call-click", { method: "POST", body, keepalive: true }).catch(() => {});
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
