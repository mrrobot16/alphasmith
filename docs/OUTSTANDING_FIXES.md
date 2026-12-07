# Outstanding Fixes

Checked against the live site and the code on December 7, 2026. The first two come before the ads start.

## Before the ads start

### 1. Use the www address everywhere

The site redirects to `https://www.alphalocksmithngarage.com`, but the canonical links, sitemap, `robots.txt` and structured data still use the address without `www`.

- [ ] In Vercel, set `NEXT_PUBLIC_SITE_URL=https://www.alphalocksmithngarage.com` for Production.
- [ ] Change the fallback address in [`src/lib/seo.ts`](../src/lib/seo.ts) and the example in the [README](../README.md) to match.
- [ ] Redeploy. The value is baked in at build time.
- [ ] Submit `https://www.alphalocksmithngarage.com/sitemap.xml` in Google Search Console.

**Done when** this prints the `www` address:

```bash
curl -s https://www.alphalocksmithngarage.com/ | grep -o '<link rel="canonical"[^>]*'
```

### 2. Connect Google Ads conversion tracking

GA4 is live. The Google Ads code is built ([`src/components/Analytics.tsx`](../src/components/Analytics.tsx)), but its IDs aren't set on the live site.

- [ ] Check whether the Ads account already imports `phone_click` or `generate_lead` from GA4. If it does, count only one source as a primary conversion, so leads aren't counted twice.
- [ ] In Google Ads, create two conversions: phone tap and quote request.
- [ ] In Vercel, set these and redeploy:
  - `NEXT_PUBLIC_GOOGLE_ADS_ID`
  - `NEXT_PUBLIC_ADS_CALL_CONVERSION`
  - `NEXT_PUBLIC_ADS_LEAD_CONVERSION`
- [ ] Set up Google's call tracking too. A phone tap isn't an answered call.

**Done when** a test phone tap and a test quote request both show up in Google Tag Assistant as Ads conversions.

## After that

### 3. Put the quote form on service and city pages

The form is only on the homepage, so every lead is saved as coming from "Homepage".

- [ ] Add `QuoteForm` to [`ServicePage.tsx`](../src/components/ServicePage.tsx) and [`CityPage.tsx`](../src/components/CityPage.tsx).
- [ ] Point the "Quote" buttons in [`Shared.tsx`](../src/components/Shared.tsx) and [`SiteHeader.tsx`](../src/components/SiteHeader.tsx) at the form on the current page. They go to `/#quote` now.
- [ ] Save the Google Ads click ID (`gclid`) with each lead.

**Done when** a test lead from a service page shows that page's name in the lead email.

### 4. Fix the service click event

Service pages moved under `/locations/`, so clicks on them are recorded as `city_click`, and visits to them are labeled as city pages.

- [ ] Update `classify` and `pageType` in [`Analytics.tsx`](../src/components/Analytics.tsx) to recognize `/locations/<city>/service/<service>`.

**Done when** clicking a service card sends `service_click` (set `NEXT_PUBLIC_ANALYTICS_DEBUG=true` to see events in the console).

### 5. Complete the business structured data

In [`src/lib/seo.ts`](../src/lib/seo.ts):

- [ ] List all the cities with pages. It has 11 of 33.
- [ ] Add the Google Business Profile link, the contractor license and the locksmith certification.
- [ ] Add the street address, if it's public.

## Waiting on the client

- [ ] **Lockout and car key pages:** publish once approved, following the steps in [`src/lib/drafts.ts`](../src/lib/drafts.ts). Photos and the other planned pages are tracked in [`PLANNED_PAGES_COPY.md`](PLANNED_PAGES_COPY.md).
- [ ] **Price ranges:** add them to the cost FAQs in [`src/lib/services.ts`](../src/lib/services.ts).
- [ ] **Local photos and reviews:** add them to the main city pages. Until then, use general headings in place of "What [city] customers say" and "Recent jobs near you" in [`CityPage.tsx`](../src/components/CityPage.tsx).
