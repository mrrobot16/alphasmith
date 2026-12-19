import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { servicePages, cityServicePath } from "@/lib/services";
import { cityHubPages, servicePageCities } from "@/lib/cities";

const lastModified = new Date();

// Core 16-page SEO footprint: homepage (Portland), 6 core service pages, and 9 focus suburb hubs.
const entries: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  ...servicePageCities.flatMap((c) => servicePages.map((s) => ({ path: cityServicePath(c.slug, s.slug), priority: 0.9 }))),
  ...cityHubPages.map((c) => ({ path: `/locations/${c.slug}`, priority: 0.8 })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return entries.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: "monthly",
    priority,
  }));
}
