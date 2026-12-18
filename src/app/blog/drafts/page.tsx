import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { blogDraftPath, blogPath, formatBlogDate, getDraftPosts } from "@/lib/blog";
import { blogDraftsGate, isLocalBlogDraftBypass } from "@/lib/blog-drafts-auth";
import { logoutBlogDrafts } from "./actions";
import { blogDraftsLocked, lockedBlogDraftsMetadata } from "./gate";

export const metadata: Metadata = lockedBlogDraftsMetadata;
export const dynamic = "force-dynamic";

export default async function BlogDraftsIndexPage() {
  const locked = await blogDraftsLocked("/blog/drafts");
  if (locked) return locked;

  const drafts = getDraftPosts();
  const localBypass = isLocalBlogDraftBypass();

  return (
    <section data-section="blog_drafts_index" className="wrap py-10 lg:py-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <header className="max-w-[44rem]">
          <p className="eyebrow">Draft · Not published · Noindex</p>
          <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-extrabold">Blog drafts</h1>
          <p className="mt-4 text-body leading-relaxed text-muted">
            Unpublished MDX articles with <code className="text-ink">draft: true</code> in{" "}
            <code className="text-ink">content/blog/</code>. They are hidden from search engines, omitted from the
            sitemap, and have analytics disabled. Set <code className="text-ink">draft: false</code> and push to publish.
          </p>
          {localBypass && (
            <p className="mt-3 text-small text-muted">
              Local dev preview: <code className="text-ink">DRAFTS_PASSWORD</code> is unset, so login is skipped
              locally.
            </p>
          )}
        </header>

        {blogDraftsGate.configured() && (
          <form action={logoutBlogDrafts}>
            <button type="submit" className="chip">
              Log out
            </button>
          </form>
        )}
      </div>

      {drafts.length === 0 ? (
        <div className="card mt-10 max-w-[44rem] p-6">
          <h2 className="text-sub">No draft articles right now</h2>
          <p className="mt-2 text-body leading-relaxed text-muted">
            Copy <code className="text-ink">content/blog/_template.mdx</code> to{" "}
            <code className="text-ink">content/blog/your-slug.mdx</code> with{" "}
            <code className="text-ink">draft: true</code> to preview it here.
          </p>
          <div className="mt-5">
            <Link href="/blog" className="text-body font-semibold text-orange hover:underline">
              View published blog →
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {drafts.map((post) => (
            <li key={post.slug}>
              <article className="card flex h-full flex-col overflow-hidden transition-colors hover:border-orange">
                {post.image && post.imageAlt && (
                  <Link
                    href={blogDraftPath(post.slug)}
                    className="relative block aspect-[16/9] border-b border-line bg-surface-2"
                  >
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
                    <Link href={blogDraftPath(post.slug)} className="hover:text-orange">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-3 flex-1 text-body leading-relaxed text-muted">{post.description}</p>
                  <div className="mt-5 space-y-1.5 border-t border-line pt-4 text-small text-muted">
                    <div className="flex items-center justify-between gap-2">
                      <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
                      <span>{post.readingTimeMinutes} min read</span>
                    </div>
                    <p className="truncate font-mono text-small">Live URL: {blogPath(post.slug)}</p>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
