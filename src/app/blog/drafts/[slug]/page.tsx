import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { blogDraftPath, blogPath, getDraftPostBySlug, getPostBySlug } from "@/lib/blog";
import { canViewBlogDrafts, isLocalBlogDraftBypass } from "@/lib/blog-drafts-auth";
import { BlogDraftBanner } from "@/components/BlogDraftBanner";
import { BlogPostPage } from "@/components/BlogPostPage";
import { blogDraftsLocked, lockedBlogDraftsMetadata } from "../gate";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

// No canonical or social tags while unpublished; robots noindex comes from src/app/blog/drafts/layout.tsx.
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  if (!(await canViewBlogDrafts())) return lockedBlogDraftsMetadata;
  const { slug } = await params;
  const post = getDraftPostBySlug(slug);
  if (!post) return lockedBlogDraftsMetadata;
  return {
    title: `Draft: ${post.title}`,
    description: post.description,
  };
}

export default async function BlogDraftPreviewPage({ params }: { params: Params }) {
  const { slug } = await params;

  // Check password before looking up slugs so unauthorized visitors cannot probe which drafts exist.
  const locked = await blogDraftsLocked(blogDraftPath(slug));
  if (locked) return locked;

  const draft = getDraftPostBySlug(slug);
  if (!draft) {
    // If this draft has since been published, forward reviewers smoothly to the live post.
    if (getPostBySlug(slug)) redirect(blogPath(slug));
    notFound();
  }

  return (
    <>
      <BlogDraftBanner post={draft} localBypass={isLocalBlogDraftBypass()} />
      <BlogPostPage post={draft} isDraft />
    </>
  );
}
