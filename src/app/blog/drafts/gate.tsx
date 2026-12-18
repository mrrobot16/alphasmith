import { blogDraftsGate, isLocalBlogDraftBypass } from "@/lib/blog-drafts-auth";
import { BlogDraftsLoginForm } from "./BlogDraftsLoginForm";

/**
 * Called at the start of every `/blog/drafts` page.
 * In local dev with no `DRAFTS_PASSWORD` configured, allows direct viewing;
 * in production, always fails closed unless `DRAFTS_PASSWORD` is set and verified.
 */
export async function blogDraftsLocked(path: string): Promise<React.ReactNode | null> {
  if (isLocalBlogDraftBypass()) return null;
  if (!blogDraftsGate.configured()) {
    return (
      <div className="wrap py-16">
        <p className="card mx-auto max-w-md p-6 text-center text-body text-muted">
          Set <code className="text-ink">DRAFTS_PASSWORD</code> in the environment to enable blog draft previews.
        </p>
      </div>
    );
  }
  if (!(await blogDraftsGate.hasAccess())) {
    return <BlogDraftsLoginForm next={path} />;
  }
  return null;
}

/** Generic metadata while locked so unpublished titles never leak in <head>. */
export const lockedBlogDraftsMetadata = {
  title: "Blog drafts",
};
