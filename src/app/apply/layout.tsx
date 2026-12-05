import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apply",
  description:
    "Apply to Founders Hub Oslo, as a resident with a desk at Youngstorget or as part of the community around it.",
  alternates: {
    canonical: "/apply",
  },
  openGraph: { title: "Apply to Founders Hub Oslo", description: "Apply to Founders Hub Oslo, as a resident with a desk at Youngstorget or as part of the community around it.", url: "/apply" },
  twitter: { card: "summary_large_image", title: "Apply to Founders Hub Oslo", description: "Apply to Founders Hub Oslo, as a resident with a desk at Youngstorget or as part of the community around it." },
};

export default function ApplyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
