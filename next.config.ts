import type { NextConfig } from "next";

const VALID_SERVICES =
  "locksmith|garage-doors|garage-door-spring-repair|automatic-gates|access-control|fencing";

// The 9 focus suburbs have city hubs at /locations/[city]; their cloned /service/* URLs redirect to the canonical service pages.
const FOCUS_SUBURB_SLUGS = [
  "wilsonville",
  "lake-oswego",
  "west-linn",
  "beaverton",
  "tigard",
  "tualatin",
  "hillsboro",
  "oregon-city",
  "happy-valley",
];

// Pruned outer-town slugs (previously generated, now coverage-only chips on the homepage).
const PRUNED_OUTER_CITY_SLUGS = [
  "milwaukie",
  "gresham",
  "aloha",
  "aurora",
  "beavercreek",
  "estacada",
  "forest-grove",
  "government-camp",
  "hood-village",
  "keizer",
  "mcminnville",
  "molalla",
  "newberg",
  "rhododendron",
  "salem",
  "sandy",
  "scappoose",
  "sherwood",
  "silverton",
  "st-helens",
  "troutdale",
  "vancouver",
  "woodburn",
];

// Old addresses. The first version of this site had one page per service; services now live under /locations/portland/service/.
const nextConfig: NextConfig = {
  async redirects() {
    const to = (slug: string) => `/locations/portland/service/${slug}`;
    const prunedServiceCities = [...FOCUS_SUBURB_SLUGS, ...PRUNED_OUTER_CITY_SLUGS];
    return [
      { source: "/locksmith-services", destination: to("locksmith"), permanent: true },
      { source: "/garage-door-services", destination: to("garage-doors"), permanent: true },
      { source: "/garage-door-services/spring-repair", destination: to("garage-door-spring-repair"), permanent: true },
      { source: "/automatic-gate-services", destination: to("automatic-gates"), permanent: true },
      { source: "/fence-services", destination: to("fencing"), permanent: true },
      { source: "/access-control-services", destination: to("access-control"), permanent: true },
      // The client's old website. Its Google Ads sitelinks still point at these pages.
      { source: "/contact-us", destination: "/#quote", permanent: true },
      { source: "/about-us", destination: "/#about", permanent: true },
      // Consolidated Portland hub: `/` is the canonical Portland page.
      { source: "/locations/portland", destination: "/", permanent: true },
      // Pruned cloned city-service pages -> canonical service pages.
      ...prunedServiceCities.map((city) => ({
        source: `/locations/${city}/service/:service(${VALID_SERVICES})`,
        destination: "/locations/portland/service/:service",
        permanent: true,
      })),
      // Pruned outer-town city hubs -> homepage.
      ...PRUNED_OUTER_CITY_SLUGS.map((city) => ({
        source: `/locations/${city}`,
        destination: "/",
        permanent: true,
      })),
    ];
  },
  devIndicators: false,
};

export default nextConfig;
