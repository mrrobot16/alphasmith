import type { Metadata } from "next";

// Keep every blog draft preview out of search engines.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function BlogDraftsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
