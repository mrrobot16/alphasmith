import Link from "next/link";
import { blogPath, type BlogPost } from "@/lib/blog";

/** Preview banner shown at the top of `/blog/drafts/[slug]` with SEO metadata and publish path. */
export function BlogDraftBanner({ post, localBypass }: { post: BlogPost; localBypass: boolean }) {
  const liveUrl = blogPath(post.slug);

  return (
    <div data-section="blog_draft_banner" className="border-b-2 border-orange bg-surface">
      <div className="wrap py-5 text-small">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-label font-semibold uppercase tracking-[0.14em] text-orange">
            Draft · Not published · Noindex
          </p>
          <Link href="/blog/drafts" className="font-semibold underline underline-offset-4 hover:text-orange">
            All blog drafts →
          </Link>
        </div>

        <dl className="mt-4 grid gap-x-8 gap-y-2 border-t border-line pt-4 sm:grid-cols-[auto_1fr]">
          <dt className="font-display text-label font-semibold uppercase tracking-[0.12em] text-muted">SEO title</dt>
          <dd className="text-ink">{post.title}</dd>

          <dt className="font-display text-label font-semibold uppercase tracking-[0.12em] text-muted">
            Meta description
          </dt>
          <dd className="text-muted">
            {post.description}{" "}
            <span className="text-ink">({post.description.length} chars)</span>
          </dd>

          <dt className="font-display text-label font-semibold uppercase tracking-[0.12em] text-muted">
            Will publish at
          </dt>
          <dd className="font-mono text-ink">{liveUrl}</dd>

          <dt className="font-display text-label font-semibold uppercase tracking-[0.12em] text-muted">Source file</dt>
          <dd className="font-mono text-muted">
            content/blog/{post.slug}.mdx <span className="font-sans">(set draft: false to publish)</span>
          </dd>
        </dl>

        {localBypass && (
          <p className="mt-3 text-small text-muted">
            Local dev preview: <code className="text-ink">DRAFTS_PASSWORD</code> is not set, so login is skipped locally.
            In production, drafts require <code className="text-ink">DRAFTS_PASSWORD</code>.
          </p>
        )}
      </div>
    </div>
  );
}
