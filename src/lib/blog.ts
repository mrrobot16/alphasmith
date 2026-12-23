import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { getServiceBySlug } from "./services";
import { site } from "./site";

/**
 * File-based SSG/MDX blog loader.
 *
 * Posts live in `/content/blog/<slug>.mdx`. Files starting with `_` (such as
 * `_template.mdx`) are ignored so templates and notes can live alongside posts.
 * Frontmatter is validated strictly at build time so malformed slugs, invalid
 * dates, missing alt text, or broken related service slugs fail the build early.
 */

export const BLOG_DIR = path.join(process.cwd(), "content", "blog");

/** Lowercase, hyphenated URL slugs (e.g. "garage-door-spring-safety"). */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Reserved route segments under `/blog/` that cannot be used as article slugs. */
const RESERVED_SLUGS = new Set(["drafts"]);

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type BlogPostFrontmatter = {
  title: string;
  description: string;
  slug: string;
  /** ISO calendar date (YYYY-MM-DD). */
  publishedAt: string;
  /** Optional ISO calendar date (YYYY-MM-DD) when the post was substantially updated. */
  updatedAt?: string;
  author: string;
  category: string;
  /** Public path (e.g. `/work/gallery/locksmith-1.jpg`) or absolute HTTPS URL. */
  image?: string;
  /** Required whenever `image` is set. */
  imageAlt?: string;
  tags: string[];
  /** Service slugs from `src/lib/services.ts` to cross-link below the article. */
  relatedServices: string[];
  draft: boolean;
};

export type BlogPostSummary = BlogPostFrontmatter & {
  readingTimeMinutes: number;
};

export type BlogPost = BlogPostSummary & {
  /** Raw MDX body (frontmatter stripped). */
  content: string;
};

export const isValidSlug = (slug: string): boolean => SLUG_RE.test(slug) && !RESERVED_SLUGS.has(slug);

export const blogPath = (slug: string): string => `/blog/${slug}`;

export const blogDraftPath = (slug: string): string => `/blog/drafts/${slug}`;

/** Formats a YYYY-MM-DD string in UTC so timezone offsets never shift the day. */
export function formatBlogDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function requireString(value: unknown, field: string, file: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`[blog] ${file}: "${field}" must be a non-empty string.`);
  }
  return value.trim();
}

function optionalString(value: unknown, field: string, file: string): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") {
    throw new Error(`[blog] ${file}: "${field}" must be a string.`);
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeIsoDate(value: unknown, field: string, file: string): string {
  let iso: string;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    iso = value.toISOString().slice(0, 10);
  } else if (typeof value === "string") {
    iso = value.trim();
  } else {
    throw new Error(`[blog] ${file}: "${field}" must be an ISO date (YYYY-MM-DD).`);
  }

  if (!ISO_DATE_RE.test(iso)) {
    throw new Error(`[blog] ${file}: "${field}" must use YYYY-MM-DD format (got "${iso}").`);
  }

  const [y, m, d] = iso.split("-").map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  if (parsed.getUTCFullYear() !== y || parsed.getUTCMonth() !== m - 1 || parsed.getUTCDate() !== d) {
    throw new Error(`[blog] ${file}: "${field}" is not a valid calendar date ("${iso}").`);
  }
  return iso;
}

function normalizeStringArray(value: unknown, field: string, file: string): string[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw new Error(`[blog] ${file}: "${field}" must be an array of strings.`);
  }
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || item.trim().length === 0) {
      throw new Error(`[blog] ${file}: every item in "${field}" must be a non-empty string.`);
    }
    const clean = item.trim();
    if (!result.includes(clean)) result.push(clean);
  }
  return result;
}

function estimateReadingTime(mdxSource: string): number {
  const plain = mdxSource
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`[\]()>!~|-]/g, " ")
    .trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(words / 200));
}

function parsePostFile(fileName: string): BlogPost {
  const fullPath = path.join(BLOG_DIR, fileName);
  const raw = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(raw);

  const fileSlug = fileName.replace(/\.mdx$/, "");
  const slug = optionalString(data.slug, "slug", fileName) ?? fileSlug;
  if (!isValidSlug(slug)) {
    throw new Error(
      RESERVED_SLUGS.has(slug)
        ? `[blog] ${fileName}: slug "${slug}" is reserved and cannot be used.`
        : `[blog] ${fileName}: slug "${slug}" must be lowercase alphanumeric words separated by single hyphens (e.g. "how-to-rekey-a-lock").`,
    );
  }

  const title = requireString(data.title, "title", fileName);
  const description = requireString(data.description, "description", fileName);
  const publishedAt = normalizeIsoDate(data.publishedAt, "publishedAt", fileName);
  const updatedAt =
    data.updatedAt !== undefined && data.updatedAt !== null && data.updatedAt !== ""
      ? normalizeIsoDate(data.updatedAt, "updatedAt", fileName)
      : undefined;

  if (updatedAt && updatedAt < publishedAt) {
    throw new Error(`[blog] ${fileName}: "updatedAt" (${updatedAt}) cannot be earlier than "publishedAt" (${publishedAt}).`);
  }

  const author = optionalString(data.author, "author", fileName) ?? site.name;
  const category = requireString(data.category, "category", fileName);

  const image = optionalString(data.image, "image", fileName);
  const imageAlt = optionalString(data.imageAlt, "imageAlt", fileName);
  if (image) {
    if (!image.startsWith("/") && !/^https:\/\//.test(image)) {
      throw new Error(`[blog] ${fileName}: "image" must be a root-relative path (starting with "/") or an HTTPS URL.`);
    }
    if (!imageAlt) {
      throw new Error(`[blog] ${fileName}: "imageAlt" is required whenever "image" is provided.`);
    }
  }

  const tags = normalizeStringArray(data.tags, "tags", fileName);
  const relatedServices = normalizeStringArray(data.relatedServices, "relatedServices", fileName);
  for (const serviceSlug of relatedServices) {
    if (!getServiceBySlug(serviceSlug)) {
      throw new Error(`[blog] ${fileName}: unknown relatedService "${serviceSlug}" (not found in src/lib/services.ts).`);
    }
  }

  const draft = data.draft === undefined ? false : Boolean(data.draft);
  if (data.draft !== undefined && typeof data.draft !== "boolean") {
    throw new Error(`[blog] ${fileName}: "draft" must be a boolean.`);
  }

  return {
    title,
    description,
    slug,
    publishedAt,
    updatedAt,
    author,
    category,
    image,
    imageAlt,
    tags,
    relatedServices,
    draft,
    readingTimeMinutes: estimateReadingTime(content),
    content: content.trim(),
  };
}

function loadAllRawPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".mdx") && !f.startsWith("_"))
    .sort();

  const posts: BlogPost[] = [];
  const seenSlugs = new Map<string, string>();

  for (const file of files) {
    const post = parsePostFile(file);
    const existing = seenSlugs.get(post.slug);
    if (existing) {
      throw new Error(`[blog] Duplicate slug "${post.slug}" found in both ${existing} and ${file}.`);
    }
    seenSlugs.set(post.slug, file);
    posts.push(post);
  }

  // Newest first; alphabetical tie-breaker for deterministic builds.
  posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title));
  return posts;
}

/** Returns post metadata (without raw MDX body), newest first. Drafts are excluded by default. */
export function getAllPosts({ includeDrafts = false }: { includeDrafts?: boolean } = {}): BlogPostSummary[] {
  return loadAllRawPosts()
    .filter((p) => includeDrafts || !p.draft)
    .map((p) => {
      const { content: _content, ...summary } = p;
      void _content;
      return summary;
    });
}

/** Returns the full post (frontmatter + raw MDX source) for a given slug, or null if not found. */
export function getPostBySlug(slug: string, { includeDrafts = false }: { includeDrafts?: boolean } = {}): BlogPost | null {
  if (!isValidSlug(slug)) return null;
  const post = loadAllRawPosts().find((p) => p.slug === slug);
  if (!post) return null;
  if (post.draft && !includeDrafts) return null;
  return post;
}

/** Slugs of all published posts, for Next.js `generateStaticParams`. */
export function getPostSlugs(): string[] {
  return getAllPosts().map((p) => p.slug);
}

/** Returns metadata for `draft: true` posts only, newest first, for `/blog/drafts`. */
export function getDraftPosts(): BlogPostSummary[] {
  return getAllPosts({ includeDrafts: true }).filter((p) => p.draft);
}

/** Returns a single `draft: true` post by slug, or null if not found or already published. */
export function getDraftPostBySlug(slug: string): BlogPost | null {
  const post = getPostBySlug(slug, { includeDrafts: true });
  return post?.draft ? post : null;
}
