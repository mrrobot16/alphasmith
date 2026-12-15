"use client";

import { useEffect } from "react";
import { site } from "@/lib/site";

/** The Google forwarding number for this visitor, set by the Google Ads phone snippet's callback (see Analytics.tsx). */
type ForwardingNumber = { display: string; dial: string };
declare global {
  interface Window {
    __alphaCallNumber?: ForwardingNumber;
  }
}

export const FORWARDING_NUMBER_EVENT = "alpha:call-number";

const OWN_DIGITS = site.phoneHref.replace(/\D/g, "").slice(-10);
const LABELS = ["aria-label", "data-track-label"];

/** Puts the forwarding number in place of the business number in text, tel: links and their labels under root. */
function swap(root: Node, n: ForwardingNumber) {
  if (root.nodeType === Node.TEXT_NODE) {
    if (root.nodeValue?.includes(site.phone) && !root.parentElement?.closest("script, style")) {
      root.nodeValue = root.nodeValue.replaceAll(site.phone, n.display);
    }
    return;
  }
  if (!(root instanceof Element)) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) swap(t, n);

  const dial = `tel:${n.dial.replace(/[^\d+]/g, "")}`;
  const elements = [root, ...root.querySelectorAll("*")];
  for (const el of elements) {
    if (el instanceof HTMLAnchorElement) {
      const href = el.getAttribute("href") ?? "";
      if (href.startsWith("tel:") && href.replace(/\D/g, "").endsWith(OWN_DIGITS)) el.setAttribute("href", dial);
    }
    for (const attr of LABELS) {
      const value = el.getAttribute(attr);
      if (value?.includes(site.phone)) el.setAttribute(attr, value.replaceAll(site.phone, n.display));
    }
  }
}

/**
 * For visitors who came from a Google Ads click, Google hands the page a forwarding number that rings the
 * same phone, so it can tell which ads led to real calls (and how long they lasted). This shows that number
 * everywhere the business number appears, including on later pages and in content React adds afterwards.
 * Everyone else keeps seeing the normal number. Mounted only when NEXT_PUBLIC_ADS_PHONE_CONVERSION is set.
 */
export function CallTrackingNumber() {
  useEffect(() => {
    let observer: MutationObserver | undefined;

    const start = () => {
      const n = window.__alphaCallNumber;
      if (!n?.display || !n.dial || observer) return;
      swap(document.body, n);
      // Our own edits trigger records too; they no longer hold the business number, so they're no-ops.
      observer = new MutationObserver((records) => {
        for (const r of records) {
          if (r.type === "characterData") swap(r.target, n);
          else r.addedNodes.forEach((node) => swap(node, n));
        }
      });
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    };

    start(); // the callback may have run before this component mounted
    window.addEventListener(FORWARDING_NUMBER_EVENT, start);
    return () => {
      window.removeEventListener(FORWARDING_NUMBER_EVENT, start);
      observer?.disconnect();
    };
  }, []);

  return null;
}
