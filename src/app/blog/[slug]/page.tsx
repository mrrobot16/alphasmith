import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogPath, getPostBySlug, getPostSlugs } from "@/lib/blog";
import { site } from "@/lib/site";
import { BlogPostPage } from "@/components/BlogPostPage";

export const dynamicParams = false;

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};

  const path = blogPath(post.slug);
  const ogImage = post.image
    ? { url: post.image, alt: post.imageAlt ?? post.title }
    : { url: "/opengraph-image", width: 1200, height: 630, alt: post.title };

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      siteName: site.name,
      locale: "en_US",
      url: path,
      title: post.title,
      description: post.description,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
      authors: [post.author],
      tags: post.tags,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [post.image ?? "/twitter-image"],
    },
  };
}

export default async function BlogArticleRoute({ params }: { params: Params }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  return <BlogPostPage post={post} />;
}
