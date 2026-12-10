import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apply",
  description:
    "Apply to Founders Hub Oslo for a desk at Youngstorget, among Norway’s most ambitious founders.",
  alternates: {
    canonical: "/apply",
  },
  openGraph: { title: "Apply to Founders Hub Oslo", description: "Apply to Founders Hub Oslo for a desk at Youngstorget, among Norway’s most ambitious founders.", url: "/apply" },
  twitter: { card: "summary_large_image", title: "Apply to Founders Hub Oslo", description: "Apply to Founders Hub Oslo for a desk at Youngstorget, among Norway’s most ambitious founders." },
};

export default function ApplyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
