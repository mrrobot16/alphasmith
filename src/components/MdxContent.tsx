import * as runtime from "react/jsx-runtime";
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import type { MDXComponents } from "mdx/types";
import Image from "next/image";
import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type BlogImageProps = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  caption?: string;
};

/**
 * Top-level MDX image component with explicit aspect ratio / dimensions to prevent CLS
 * and mandatory `alt` text for accessibility and image SEO.
 */
export function BlogImage({ src, alt, width, height, caption }: BlogImageProps) {
  if (!alt || alt.trim().length === 0) {
    throw new Error(`[blog] <BlogImage src="${src}"> requires a non-empty "alt" attribute.`);
  }

  return (
    <figure className="my-8">
      {width && height ? (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes="(min-width: 768px) 704px, 100vw"
            className="h-auto w-full"
          />
        </div>
      ) : (
        <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-line bg-surface">
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(min-width: 768px) 704px, 100vw"
            className="object-cover"
          />
        </div>
      )}
      {caption && <figcaption className="mt-2.5 text-small text-muted">{caption}</figcaption>}
    </figure>
  );
}

/** Flat callout box matching the Night Dispatch palette (no shadows, hairline or orange border). */
export function Callout({
  title,
  variant = "note",
  children,
}: {
  title?: string;
  variant?: "note" | "warning";
  children: ReactNode;
}) {
  const borderClass = variant === "warning" ? "border-orange bg-surface" : "border-line bg-surface";
  return (
    <aside className={`my-6 rounded-[10px] border p-5 ${borderClass}`}>
      {title && (
        <p className="font-display text-label font-semibold uppercase tracking-[0.14em] text-orange">
          {title}
        </p>
      )}
      <div className="mt-2 text-body leading-relaxed [&>p:first-child]:mt-0">{children}</div>
    </aside>
  );
}

function MdxLink({ href = "", children, ...rest }: ComponentPropsWithoutRef<"a">) {
  const className = "font-semibold text-orange underline underline-offset-4 hover:text-ink";
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={className} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...rest}>
      {children}
    </a>
  );
}

function MdxMarkdownImage({ src, alt }: ComponentPropsWithoutRef<"img">) {
  if (typeof src !== "string" || !src) return null;
  if (!alt || alt.trim().length === 0) {
    throw new Error(`[blog] Markdown image "${src}" requires non-empty alt text.`);
  }
  // Rendered as a block-level <span> so remark's wrapping <p> stays valid HTML.
  return (
    <span className="relative my-6 block aspect-[16/9] overflow-hidden rounded-lg border border-line bg-surface">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 768px) 704px, 100vw"
        className="object-cover"
      />
    </span>
  );
}

const mdxComponents: MDXComponents = {
  // Never allow a second <h1> inside article prose; demote accidental `#` headings to <h2>.
  h1: (props) => <h2 className="mt-12 scroll-mt-6 h-section" {...props} />,
  h2: (props) => <h2 className="mt-12 scroll-mt-6 h-section" {...props} />,
  h3: (props) => <h3 className="mt-8 scroll-mt-6 text-sub" {...props} />,
  h4: (props) => <h4 className="mt-6 scroll-mt-6 text-title" {...props} />,
  p: (props) => <p className="mt-4 text-body leading-relaxed" {...props} />,
  ul: (props) => (
    <ul className="mt-4 list-disc space-y-2 pl-5 text-body leading-relaxed marker:text-orange" {...props} />
  ),
  ol: (props) => (
    <ol className="mt-4 list-decimal space-y-2 pl-5 text-body leading-relaxed marker:text-orange" {...props} />
  ),
  li: (props) => <li className="pl-1" {...props} />,
  a: MdxLink,
  img: MdxMarkdownImage,
  strong: (props) => <strong className="font-semibold text-ink" {...props} />,
  hr: (props) => <hr className="my-10 border-t border-line" {...props} />,
  blockquote: (props) => (
    <blockquote
      className="my-6 rounded-r-[10px] border-l-2 border-orange bg-surface px-5 py-4 text-body leading-relaxed text-ink [&>p:first-child]:mt-0"
      {...props}
    />
  ),
  table: (props) => (
    <div className="my-6 overflow-x-auto rounded-[10px] border border-line">
      <table className="w-full border-collapse text-left text-small" {...props} />
    </div>
  ),
  thead: (props) => <thead className="border-b border-line bg-surface-2 font-display uppercase tracking-[0.06em]" {...props} />,
  th: (props) => <th className="px-4 py-3 font-bold text-ink" {...props} />,
  td: (props) => <td className="border-t border-line px-4 py-3 text-body text-muted" {...props} />,
  code: (props) => (
    <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9375rem] text-ink" {...props} />
  ),
  pre: (props) => (
    <pre className="my-6 overflow-x-auto rounded-[10px] border border-line bg-surface p-4 text-small leading-relaxed [&_code]:bg-transparent [&_code]:p-0" {...props} />
  ),
  BlogImage,
  Callout,
};

/**
 * Compiles and renders MDX purely on the server (SSG / RSC) with zero client JS
 * shipped for article prose.
 */
export async function MdxContent({ source }: { source: string }) {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
  });

  return <Content components={mdxComponents} />;
}
