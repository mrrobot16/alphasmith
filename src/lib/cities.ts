import { cities, moreCities } from "./site";

export type City = {
  slug: string;
  /** Name used in the page text, e.g. "Vancouver". */
  name: string;
  /** Name as it appears in the home page list of cities, e.g. "Vancouver metro area". */
  label: string;
  /** State used in titles and on the map. Almost everything is Oregon. */
  state: "OR" | "WA";
  /** ZIP codes served. Verify against your real service area. */
  zips: string[];
  /** Nearby areas shown at the bottom of the page. Cities with a live page become links. */
  nearby: string[];
  /** True when this city has its own indexed /locations/[city] hub page (false for Portland, which lives at /, and coverage-only towns). */
  hasCityHub: boolean;
  /** True when this city has indexed /locations/[city]/service/[service] pages. */
  hasServicePages: boolean;
  /** Real neighborhoods and commercial corridors served in this city. */
  neighborhoods?: string[];
  /** Unique city-specific hero intro copy. */
  localIntro?: string;
  /** Unique city-specific local team & coverage copy. */
  localNote?: string;
};

export const citySlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/\s+/g, "-");

type CityRecord = Pick<City, "zips" | "nearby" | "neighborhoods" | "localIntro" | "localNote">;

const data: Record<string, CityRecord> = {
  Portland: {
    zips: ["97201", "97202", "97203", "97204", "97205", "97206", "97209", "97210", "97211", "97212", "97213", "97214", "97215", "97217", "97218", "97219", "97220", "97221", "97225", "97227", "97229", "97230", "97232", "97233", "97236", "97239"],
    nearby: ["Wilsonville", "Lake Oswego", "West Linn", "Beaverton", "Tigard", "Tualatin", "Hillsboro", "Oregon City", "Happy Valley"],
  },
  Wilsonville: {
    zips: ["97070"],
    nearby: ["Tualatin", "West Linn", "Oregon City", "Lake Oswego", "Tigard", "Portland"],
    neighborhoods: ["Charbonneau", "Villebois", "Frog Pond", "Town Center", "Canyon Creek", "Boones Ferry corridor"],
    localIntro:
      "Need a locksmith, garage door repair, or automatic gate service in Wilsonville? Our mobile technicians serve homes, HOAs, and commercial properties on both sides of I-5.",
    localNote:
      "From residential lockouts, rekeys, and broken garage door springs in Villebois, Frog Pond, and Charbonneau to commercial overhead doors, gates, and access control along Parkway Ave and Boeckman Rd, you talk directly to the licensed team doing the work.",
  },
  "Lake Oswego": {
    zips: ["97034", "97035"],
    nearby: ["West Linn", "Tigard", "Tualatin", "Portland", "Beaverton", "Oregon City"],
    neighborhoods: ["First Addition", "Lake Grove", "Mountain Park", "Westlake", "Palisades", "Kruse Way"],
    localIntro:
      "Residential and commercial locksmith, garage door, and driveway gate service across Lake Oswego—from Lake Grove and First Addition to Kruse Way offices.",
    localNote:
      "We service residential lock rekeys, smart locks, heavy custom garage doors, and automatic driveway gates throughout Lake Oswego neighborhoods, as well as commercial storefront hardware and keyless access control for Kruse Way and Lake Grove businesses.",
  },
  "West Linn": {
    zips: ["97068"],
    nearby: ["Lake Oswego", "Oregon City", "Tualatin", "Wilsonville", "Portland", "Happy Valley"],
    neighborhoods: ["Willamette", "Hidden Springs", "Robinwood", "Bolton", "Tanner Basin", "Parker Crest"],
    localIntro:
      "Fast mobile locksmith, garage door spring repair, and automatic gate service in West Linn—covering hillside neighborhoods, Willamette, and Hwy 43.",
    localNote:
      "Whether a garage door spring snaps before work in Hidden Springs, a driveway gate stalls off Rosemont Rd, or you need locks rekeyed near Willamette Falls Dr, our licensed technicians bring the parts and give you a written quote before starting.",
  },
  Beaverton: {
    zips: ["97003", "97005", "97006", "97007", "97008", "97078"],
    nearby: ["Portland", "Hillsboro", "Tigard", "Tualatin", "Lake Oswego", "Wilsonville"],
    neighborhoods: ["Central Beaverton", "Cedar Hills", "Cedar Mill", "Murrayhill", "Progress Ridge", "Sexton Mountain"],
    localIntro:
      "Mobile locksmith, garage door repair, fencing, and access control throughout Beaverton—from Cedar Hills and Murrayhill to commercial corridors along Hwy 217 and US-26.",
    localNote:
      "We help Beaverton homeowners with emergency lockouts, rekeys, broken garage door springs, and backyard fencing, and support multi-family buildings and business parks with commercial door hardware, keycard entry, and automatic gate repairs.",
  },
  Tigard: {
    zips: ["97223", "97224"],
    nearby: ["Beaverton", "Tualatin", "Lake Oswego", "Portland", "West Linn", "Wilsonville"],
    neighborhoods: ["Bull Mountain", "Downtown Tigard", "Metzger", "Summerfield", "Tigard Triangle", "Greenburg"],
    localIntro:
      "Licensed locksmith, garage door, and automatic gate service in Tigard—serving Bull Mountain, Tigard Triangle, and properties along Hwy 99W and I-5.",
    localNote:
      "Our mobile team handles home and auto lockouts, lock changes, residential garage door and opener repairs across Bull Mountain and Metzger, plus commercial storefront locks, rolling doors, and access control around Washington Square and Hwy 99W.",
  },
  Tualatin: {
    zips: ["97062"],
    nearby: ["Tigard", "Wilsonville", "Lake Oswego", "West Linn", "Beaverton", "Oregon City"],
    neighborhoods: ["Ibach", "Fox Hill", "Byrom", "Nyberg", "Riverpark", "Tualatin Industrial Park"],
    localIntro:
      "Locksmith, residential garage door, commercial overhead door, and gate service in Tualatin—serving neighborhoods and industrial parks near I-5 and I-205.",
    localNote:
      "In Tualatin we handle both residential calls—broken torsion springs, rekeys, and perimeter fencing in Ibach and Fox Hill—and commercial work including warehouse overhead doors, security fencing, automatic gates, and badge access systems.",
  },
  Hillsboro: {
    zips: ["97123", "97124"],
    nearby: ["Beaverton", "Portland", "Tigard", "Tualatin", "Lake Oswego"],
    neighborhoods: ["Orenco Station", "Tanasbourne", "Reed's Crossing", "AmberGlen", "Downtown Hillsboro", "Brookwood"],
    localIntro:
      "Mobile locksmith, garage door repair, fencing, and commercial access control across Hillsboro—from Orenco Station and Tanasbourne to Downtown Hillsboro.",
    localNote:
      "We serve Hillsboro homeowners in Reed's Crossing, Orenco, and Brookwood with lock rekeys, car keys, garage door springs, and fence repairs, as well as offices, apartments, and industrial facilities along US-26 and Cornell Rd.",
  },
  "Oregon City": {
    zips: ["97045"],
    nearby: ["West Linn", "Happy Valley", "Wilsonville", "Lake Oswego", "Tualatin", "Portland"],
    neighborhoods: ["McLoughlin", "Barclay Hills", "Gaffney Lane", "Park Place", "Caufield", "Downtown Main St"],
    localIntro:
      "Licensed locksmith, garage door, fence, and automatic gate service in Oregon City—serving historic homes, hillside properties, and businesses along Hwy 99E and I-205.",
    localNote:
      "From older door locks and deadbolts in McLoughlin to garage door spring replacements, driveway gate repairs, and residential fencing in Barclay Hills and Gaffney Lane, our team quotes the full job in writing before work begins.",
  },
  "Happy Valley": {
    zips: ["97086"],
    nearby: ["Oregon City", "Portland", "West Linn", "Lake Oswego", "Tigard"],
    neighborhoods: ["Mt. Scott", "Scouters Mountain", "Rock Creek", "Sunnyside", "Pleasant Valley", "Happy Valley Crossroads"],
    localIntro:
      "Residential and commercial locksmith, garage door, and fencing service in Happy Valley—covering Mt. Scott, Scouters Mountain, Rock Creek, and the Sunnyside corridor.",
    localNote:
      "We help Happy Valley homeowners with multi-car garage door and opener repairs, broken springs, smart-lock and rekey upgrades after moving in, and wood or metal fencing, plus commercial lock and access control service near Sunnyside Rd.",
  },
  Milwaukie: { zips: ["97222", "97267"], nearby: ["Portland", "Happy Valley", "Lake Oswego", "Oregon City"] },
  Gresham: { zips: ["97030", "97080"], nearby: ["Portland", "Happy Valley"] },
  Aloha: { zips: ["97003", "97006", "97007", "97078"], nearby: ["Beaverton", "Hillsboro", "Tigard", "Portland"] },
  Aurora: { zips: ["97002"], nearby: ["Wilsonville", "Oregon City"] },
  Beavercreek: { zips: ["97004"], nearby: ["Oregon City", "Happy Valley", "West Linn"] },
  Estacada: { zips: ["97023"], nearby: ["Happy Valley", "Oregon City"] },
  "Forest Grove": { zips: ["97116"], nearby: ["Hillsboro", "Beaverton"] },
  "Government Camp": { zips: ["97028"], nearby: ["Portland"] },
  "Hood Village": { zips: ["97067"], nearby: ["Portland"] },
  Keizer: { zips: ["97303", "97307"], nearby: ["Wilsonville"] },
  McMinnville: { zips: ["97128"], nearby: ["Tigard", "Hillsboro"] },
  Molalla: { zips: ["97038"], nearby: ["Oregon City", "Wilsonville"] },
  Newberg: { zips: ["97132"], nearby: ["Wilsonville", "Tigard", "Tualatin"] },
  Rhododendron: { zips: ["97049"], nearby: ["Portland"] },
  Salem: { zips: ["97301", "97302", "97303", "97304", "97305", "97306", "97317"], nearby: ["Wilsonville"] },
  Sandy: { zips: ["97055"], nearby: ["Happy Valley", "Portland"] },
  Scappoose: { zips: ["97056"], nearby: ["Portland", "Hillsboro"] },
  Sherwood: { zips: ["97140"], nearby: ["Tualatin", "Tigard", "Wilsonville", "Beaverton"] },
  Silverton: { zips: ["97381"], nearby: ["Oregon City", "Wilsonville"] },
  "St. Helens": { zips: ["97051"], nearby: ["Portland"] },
  Troutdale: { zips: ["97060"], nearby: ["Portland", "Happy Valley"] },
  "Vancouver metro area": { zips: ["98660", "98661", "98662", "98663", "98664", "98665", "98682", "98683", "98684", "98685"], nearby: ["Portland"] },
  Woodburn: { zips: ["97071"], nearby: ["Wilsonville", "Oregon City"] },
};

/** Places whose page text and slug differ from the label in the cities list. */
const overrides: Record<string, { name: string; slug: string; state: "OR" | "WA" }> = {
  "Vancouver metro area": { name: "Vancouver", slug: "vancouver", state: "WA" },
};

/** Cities that get their own /locations/[city]/service/[service] pages. */
const SERVICE_PAGE_SLUGS = new Set(["portland"]);

/** Core focus cities (from site.ts `cities`). Portland's hub is `/`; the other 9 live at `/locations/[city]`. */
const FOCUS_LABELS = new Set(cities);

/** Every city in our service area (primary focus cities + coverage-only outer towns). */
export const allCities = [...cities, ...moreCities];

export const cityPages: City[] = allCities.map((label) => {
  const d = data[label];
  if (!d) throw new Error(`Add city data for "${label}" in lib/cities.ts`);
  const o = overrides[label];
  const slug = o?.slug ?? citySlug(label);
  return {
    slug,
    name: o?.name ?? label,
    label,
    state: o?.state ?? "OR",
    hasCityHub: FOCUS_LABELS.has(label) && slug !== "portland",
    hasServicePages: SERVICE_PAGE_SLUGS.has(slug),
    ...d,
  };
});

/** The 9 focus suburb hub pages built at /locations/[city] (Portland redirects to /). */
export const cityHubPages: City[] = cityPages.filter((c) => c.hasCityHub);

/** Cities that have indexed /locations/[city]/service/[service] pages (currently Portland's 6 core service pages). */
export const servicePageCities: City[] = cityPages.filter((c) => c.hasServicePages);

export const getCity = (slug: string) => cityPages.find((c) => c.slug === slug);

export const getCityByName = (name: string) => cityPages.find((x) => x.name === name || x.label === name);

/** Live URL for a city name: `/` for Portland, `/locations/[slug]` for the 9 focus suburbs, undefined for coverage-only towns. */
export const cityHref = (name: string) => {
  const c = getCityByName(name);
  if (!c) return undefined;
  if (c.slug === "portland") return "/";
  return c.hasCityHub ? `/locations/${c.slug}` : undefined;
};
