import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { site, homeReviews } from "@/lib/site";
import { cityServicePath, getServiceBySlug, type ServicePageConfig } from "@/lib/services";
import { cityHref, getCityByName, type City } from "@/lib/cities";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { TrustBar, Hero, Faq } from "./Shared";
import { Hours } from "./Hours";
import { ReviewsCarousel } from "./ReviewsCarousel";
import { JsonLd } from "./JsonLd";
import { StepsList } from "./StepsList";
import { CheckIcon, PhoneIcon, WarnIcon } from "./Icons";

/** Renders **bold** segments inside a plain string. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <span key={i}>{part}</span>))}
    </>
  );
}

export function ServicePage({
  c,
  city,
  linkFor = cityServicePath,
}: {
  c: ServicePageConfig;
  city: City;
  /** Where a service links to in a given city; undefined shows it as plain text. Draft pages pass their own. */
  linkFor?: (citySlug: string, serviceSlug: string) => string | undefined;
}) {
  const pagePath = cityServicePath(city.slug, c.slug);
  const parent = c.parent ? getServiceBySlug(c.parent) : undefined;
  const crumbs = [
    { name: "Home", path: "/" },
    ...(city.hasCityHub ? [{ name: city.name, path: `/locations/${city.slug}` }] : []),
    ...(parent ? [{ name: parent.crumbs.label, path: cityServicePath(city.slug, parent.slug) }] : []),
  ];
  // Nearby focus cities: link to the matching service page if that city has one, otherwise its city hub.
  const areas = city.nearby.map((a) => {
    const other = getCityByName(a);
    const href = other?.hasServicePages ? linkFor(other.slug, c.slug) : cityHref(a);
    return { label: a, href };
  });
  return (
    <>
      <JsonLd data={serviceJsonLd({ name: c.schema.name, description: c.schema.description, path: pagePath, area: `${city.name}, ${city.state}` })} />
      <JsonLd data={breadcrumbJsonLd([...crumbs, { name: c.crumbs.label, path: pagePath }])} />
      <nav aria-label="Breadcrumb" className="border-b border-line text-small text-muted">
        <ol className="wrap flex flex-wrap gap-2 py-3">
          {crumbs.map((cr) => (
            <Fragment key={cr.path}>
              <li><Link href={cr.path} className="hover:text-ink">{cr.name}</Link></li>
              <li aria-hidden>·</li>
            </Fragment>
          ))}
          <li className="text-ink" aria-current="page">{c.crumbs.label}</li>
        </ol>
      </nav>

      <Hero badge={c.hero.badge && <Hours open={c.hero.badge} closed={c.hero.badgeAfterHours} />} title={c.hero.title} accent={c.hero.accent}
        asideWide
        asideHiddenOnPhones
        form={
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line lg:aspect-[5/4]">
            <Image
              src={c.hero.image.src}
              alt={c.hero.image.alt}
              fill
              priority
              sizes="(min-width:1024px) 520px, 100vw"
              className="object-cover"
            />
          </div>
        }
      >
        <p className="mt-6 max-w-[36rem] text-body leading-relaxed text-muted">{c.hero.lead}</p>
        {c.hero.checks && (
          <ul className="mt-5 space-y-2 text-body">
            {c.hero.checks.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CheckIcon className="text-orange" /> {t}
              </li>
            ))}
          </ul>
        )}
        <a href={site.phoneHref} className="btn mt-7 px-6 py-3.5 text-sub">
          <PhoneIcon /> Call {site.phone}
        </a>
      </Hero>

      <TrustBar />

      {c.warning && (
      <div data-section="warning_band" className="bg-orange text-black">
        <div className="wrap flex flex-col items-start gap-3 py-4 md:flex-row md:items-center md:justify-between md:gap-6">
          <p className="flex min-w-0 flex-1 items-center gap-3 text-body">
            <WarnIcon className="shrink-0" />
            <span>
              <b>{c.warning.bold}</b> {c.warning.text}
            </span>
          </p>
          <a href={site.phoneHref} className="btn shrink-0 whitespace-nowrap !bg-black px-4 py-2 text-body !text-white">Call now</a>
        </div>
      </div>
      )}

      <section data-section="signs_and_info" className={`wrap grid gap-6 py-8 sm:py-14 ${c.signs ? "md:grid-cols-2 md:gap-10" : ""}`}>
        {c.signs && (
          <div>
            <h2 className="h-section">{c.signs.title}</h2>
            <ul className="mt-5 space-y-3 text-body">
              {c.signs.items.map((s) => (
                <li key={s} className="flex items-center gap-2"><CheckIcon className="text-orange" /> {s}</li>
              ))}
            </ul>
          </div>
        )}
        <div className={c.signs ? "" : "max-w-[44rem]"}>
          <h2 className="h-section">{c.info.title}</h2>
          <p className="mt-4 text-body leading-relaxed"><Rich text={c.info.body} /></p>
          {c.moreInfo?.map((m) => (
            <div key={m.title} className="mt-8">
              <h2 className="h-section">{m.title}</h2>
              <p className="mt-4 text-body leading-relaxed"><Rich text={m.body} /></p>
            </div>
          ))}
        </div>
      </section>

      {c.gallery && c.gallery.length > 0 && (
        <section data-section="gallery" className="wrap pb-8 sm:pb-14">
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {c.gallery.map((g) => (
              <li key={g.src}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line">
                  <Image src={g.src} alt={g.alt} fill sizes="(min-width:1024px) 360px, 50vw" className="object-cover" />
                </div>
                {g.caption && <p className="mt-2 text-small text-muted">{g.caption}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {c.steps && (
        <section data-section="how_it_works" className="bg-bg-alt py-8 sm:py-14">
          <div className="wrap">
            <h2 className="h-section">{c.steps.title}</h2>
            {c.steps.intro && <p className="mt-4 max-w-[44rem] text-body leading-relaxed text-muted">{c.steps.intro}</p>}
            <StepsList items={c.steps.items} />
          </div>
        </section>
      )}

      {c.brands && (
        <section data-section="brands" className="py-8 sm:py-14">
          <div className="wrap">
            <h2 className="h-section">{c.brands.title}</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {c.brands.items.map((b) => (<li key={b} className="chip !rounded-md">{b}</li>))}
            </ul>
          </div>
        </section>
      )}

      <section id="reviews" data-section="reviews" className="bg-bg-alt py-8 sm:py-14">
        <div className="wrap">
          <ReviewsCarousel items={homeReviews} />
        </div>
      </section>

      {c.faqs && c.faqs.length > 0 && (
        <section id="faq" data-section="faq" className="py-8 sm:py-14">
          <div className="wrap">
            <h2 className="h-section">Frequently asked questions</h2>
            <div className="mt-6"><Faq items={c.faqs} /></div>
          </div>
        </section>
      )}

      <section data-section="areas_and_related" className={`py-8 sm:py-14 ${c.faqs?.length ? "bg-bg-alt" : ""}`}>
        <div className="wrap">
          {c.near && (
            <>
              <h2 className="h-section">{c.near.title}</h2>
              <p className="mt-3 text-small text-muted">{c.near.intro}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {areas.map((a) => (
                  <li key={a.label}>
                    {a.href ? <Link href={a.href} className="chip">{a.label}</Link> : <span className="chip">{a.label}</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
          {c.near ? <h3 className="mt-10 text-sub">Related services</h3> : <h2 className="h-section">Related services</h2>}
          <ul className="mt-4 flex flex-wrap gap-2">
            {c.related.map((r) => {
              const href = r.slug ? linkFor(city.slug, r.slug) : undefined;
              return (
                <li key={r.label}>
                  {href ? <Link href={href} className="chip">{r.label}</Link> : <span className="chip">{r.label}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
}
