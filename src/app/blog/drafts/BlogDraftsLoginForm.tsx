"use client";

import { useActionState } from "react";
import { loginToBlogDrafts, type BlogDraftsLoginState } from "./actions";

export function BlogDraftsLoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<BlogDraftsLoginState, FormData>(loginToBlogDrafts, null);

  return (
    <div className="wrap py-16">
      <form action={action} className="card mx-auto max-w-sm p-6">
        <p className="eyebrow">Private preview</p>
        <h1 className="mt-2 text-sub">Blog drafts</h1>
        <p className="mt-2 text-small text-muted">Enter the draft preview password to review unpublished articles.</p>
        <input type="hidden" name="next" value={next} />
        <label className="mt-5 block text-small font-semibold" htmlFor="blog-drafts-password">
          Password
        </label>
        <input
          id="blog-drafts-password"
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          className="field mt-1.5"
        />
        {state?.error && (
          <p role="alert" className="mt-3 text-small text-orange">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={pending} className="btn mt-5 w-full py-3 text-title">
          {pending ? "Checking…" : "View blog drafts"}
        </button>
      </form>
    </div>
  );
}
