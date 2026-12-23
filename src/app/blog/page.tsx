import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { blogPath, formatBlogDate, getAllPosts } from "@/lib/blog";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { PhoneIcon } from "@/components/Icons";

export const metadata: Metadata = pageMeta({
  title: "Blog | Locksmith & Garage Door Guides for Portland",
  description:
    "Practical guides on locks, rekeying, garage door springs, automatic gates, fencing, and access control from licensed Portland technicians.",
  path: "/blog",
});

export default function BlogIndexPage() {
  const posts = getAllPosts();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ])}
      />

      <nav aria-label="Breadcrumb" className="border-b border-line text-small text-muted">
        <ol className="wrap flex gap-2 py-3">
          <li>
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
          </li>
          <li aria-hidden>·</li>
          <li className="text-ink" aria-current="page">
            Blog
          </li>
        </ol>
      </nav>

      <section data-section="blog_index" className="wrap py-10 lg:py-16">
        <header className="max-w-[44rem]">
          <p className="eyebrow">Alpha Locksmith &amp; Garage</p>
          <h1 className="mt-3 text-[clamp(2.5rem,5.4vw,4.25rem)] font-extrabold">
            Guides &amp; <span className="text-orange">Resources</span>
          </h1>
          <p className="mt-5 text-lead font-semibold leading-snug text-muted">
            Plain-English advice on locks, garage doors, automatic gates, fencing, and access control for Portland
            homeowners and businesses.
          </p>
        </header>

        {posts.length === 0 ? (
          <div className="card mt-10 max-w-[44rem] p-6 sm:p-8">
            <h2 className="h-section">Articles coming soon</h2>
            <p className="mt-3 text-body leading-relaxed text-muted">
              We&apos;re preparing practical guides on lockouts, garage door spring safety, gate maintenance, and
              commercial access control. Need a licensed technician in the meantime?
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={site.phoneHref} className="btn px-6 py-3 text-title">
                <PhoneIcon className="size-5" /> Call {site.phone}
              </a>
              <Link href="/locations/portland/service/locksmith" className="chip px-5 py-3 text-body">
                Explore services →
              </Link>
            </div>
          </div>
        ) : (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <li key={post.slug}>
                <article className="card flex h-full flex-col overflow-hidden transition-colors hover:border-orange">
                  {post.image && post.imageAlt && (
                    <Link href={blogPath(post.slug)} className="relative block aspect-[16/9] border-b border-line bg-surface-2">
                      <Image
                        src={post.image}
                        alt={post.imageAlt}
                        fill
                        sizes="(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </Link>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <p className="eyebrow">{post.category}</p>
                    <h2 className="mt-2 text-sub">
                      <Link href={blogPath(post.slug)} className="hover:text-orange">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-3 flex-1 text-body leading-relaxed text-muted">{post.description}</p>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-small text-muted">
                      <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
                      <span>{post.readingTimeMinutes} min read</span>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
