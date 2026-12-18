import Image from "next/image";
import Link from "next/link";
import { blogDraftPath, blogPath, formatBlogDate, type BlogPost } from "@/lib/blog";
import { breadcrumbJsonLd } from "@/lib/seo";
import { cityServicePath, getServiceBySlug } from "@/lib/services";
import { site } from "@/lib/site";
import { PhoneIcon } from "./Icons";
import { JsonLd } from "./JsonLd";
import { MdxContent } from "./MdxContent";

export async function BlogPostPage({ post, isDraft = false }: { post: BlogPost; isDraft?: boolean }) {
  const path = isDraft ? blogDraftPath(post.slug) : blogPath(post.slug);
  const indexHref = isDraft ? "/blog/drafts" : "/blog";
  const indexLabel = isDraft ? "Blog drafts" : "Blog";
  const related = post.relatedServices
    .map((slug) => getServiceBySlug(slug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <>
      {!isDraft && (
        <JsonLd
          data={breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path },
          ])}
        />
      )}

      <nav aria-label="Breadcrumb" className="border-b border-line text-small text-muted">
        <ol className="wrap flex flex-wrap gap-2 py-3">
          <li>
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
          </li>
          <li aria-hidden>·</li>
          <li>
            <Link href={indexHref} className="hover:text-ink">
              {indexLabel}
            </Link>
          </li>
          <li aria-hidden>·</li>
          <li className="text-ink" aria-current="page">
            {post.title}
          </li>
        </ol>
      </nav>

      <article data-section="blog_post" data-path={path} className="wrap py-10 lg:py-16">
        <header className="max-w-[44rem]">
          <p className="eyebrow">{post.category}</p>
          <h1 className="mt-3 text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold">{post.title}</h1>
          <p className="mt-5 text-lead font-semibold leading-snug text-muted">{post.description}</p>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-line py-3 text-small text-muted">
            <span>By {post.author}</span>
            <span aria-hidden>·</span>
            <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
            {post.updatedAt && post.updatedAt !== post.publishedAt && (
              <>
                <span aria-hidden>·</span>
                <span>
                  Updated <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt)}</time>
                </span>
              </>
            )}
            <span aria-hidden>·</span>
            <span>{post.readingTimeMinutes} min read</span>
          </div>
        </header>

        {post.image && post.imageAlt && (
          <figure className="mt-8 max-w-[56rem]">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[10px] border border-line bg-surface">
              <Image
                src={post.image}
                alt={post.imageAlt}
                fill
                priority
                sizes="(min-width: 1024px) 896px, 100vw"
                className="object-cover"
              />
            </div>
          </figure>
        )}

        <div className="mt-8 max-w-[44rem]">
          <MdxContent source={post.content} />
        </div>

        {post.tags.length > 0 && (
          <div className="mt-10 max-w-[44rem] border-t border-line pt-6">
            <p className="font-display text-label font-semibold uppercase tracking-[0.14em] text-muted">Topics</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li key={tag} className="chip">
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        )}

        {related.length > 0 && (
          <section data-section="related_services" className="mt-10 max-w-[44rem] border-t border-line pt-8">
            <h2 className="text-sub">Related services in Portland</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {related.map((service) => (
                <li key={service.slug}>
                  <Link href={cityServicePath("portland", service.slug)} className="chip">
                    {service.crumbs.label} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <aside data-section="blog_cta" className="card mt-12 max-w-[44rem] p-6 sm:p-8">
          <p className="eyebrow">Licensed Portland Technicians · {site.license}</p>
          <h2 className="mt-2 h-section">Need help right now?</h2>
          <p className="mt-3 text-body leading-relaxed text-muted">
            Talk directly to the team that does the work. Written quote before any job starts — locksmith, garage doors,
            automatic gates, fencing, and access control across the Portland metro.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href={site.phoneHref} className="btn px-6 py-3 text-title">
              <PhoneIcon className="size-5" /> Call {site.phone}
            </a>
            <Link href="/#quote" className="chip px-5 py-3 text-body">
              Request a quote →
            </Link>
          </div>
        </aside>

        <div className="mt-10 max-w-[44rem]">
          <Link href={indexHref} className="text-body font-semibold text-orange hover:underline">
            {isDraft ? "← Back to all blog drafts" : "← Back to all articles"}
          </Link>
        </div>
      </article>
    </>
  );
}
