"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { blogDraftsGate } from "@/lib/blog-drafts-auth";
import { createAttemptLimiter } from "@/lib/password-gate";

export type BlogDraftsLoginState = { error: string } | null;

const limiter = createAttemptLimiter();

export async function loginToBlogDrafts(
  _prev: BlogDraftsLoginState,
  formData: FormData,
): Promise<BlogDraftsLoginState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limiter.blocked(ip)) {
    return { error: "Too many wrong tries. Wait a few minutes and try again." };
  }

  if (!blogDraftsGate.passwordMatches(String(formData.get("password") ?? ""))) {
    limiter.fail(ip);
    return { error: "That password isn't right." };
  }

  limiter.clear(ip);
  await blogDraftsGate.startSession();

  const next = String(formData.get("next") ?? "");
  redirect(/^\/blog\/drafts(\/[a-z0-9-]+)?$/.test(next) ? next : "/blog/drafts");
}

export async function logoutBlogDrafts() {
  await blogDraftsGate.endSession();
  redirect("/blog/drafts");
}
