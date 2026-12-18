import { createPasswordGate } from "./password-gate";

/**
 * Shared-password gate for unpublished blog previews under /blog/drafts.
 * Uses `sameSite: "lax"` so clicking a shared preview link from email keeps the session.
 */
export const blogDraftsGate = createPasswordGate({
  envVar: "DRAFTS_PASSWORD",
  cookie: "blog_drafts_session",
  path: "/blog/drafts",
  scope: "blog-drafts",
  days: 14,
  sameSite: "lax",
});

/** In local dev with no DRAFTS_PASSWORD set, allow frictionless previewing; always fail closed in production. */
export const isLocalBlogDraftBypass = (): boolean =>
  process.env.NODE_ENV !== "production" && !blogDraftsGate.configured();

export async function canViewBlogDrafts(): Promise<boolean> {
  if (isLocalBlogDraftBypass()) return true;
  if (!blogDraftsGate.configured()) return false;
  return blogDraftsGate.hasAccess();
}
