import type { Metadata } from "next";

import OneScreenDraft from "@/components/home/OneScreenDraft";

// A design draft, not part of the site: kept out of search results and the sitemap.
export const metadata: Metadata = {
  title: "Draft",
  robots: { index: false, follow: false },
};

export default function DraftPage() {
  return <OneScreenDraft />;
}
