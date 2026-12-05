import type { Metadata } from "next";

import SitePage from "@/components/site/SitePage";
import { EMAIL } from "@/components/site/links";

export const metadata: Metadata = {
  title: "Members",
  description: "The members area for residents of Founders Hub Oslo. Opening soon.",
  alternates: { canonical: "/members" },
  robots: { index: false },
};

// Placeholder until the members area exists. No login form on purpose: nothing to log in to yet.
export default function MembersPage() {
  return (
    <SitePage label="Members" title="Opening soon." variant="members">
      <p className="members-lead">
        We are building a place for residents to log in. It is not ready yet.
      </p>
      <p className="members-note mono">
        Resident and need something now? <a href={`mailto:${EMAIL}`}>Write to us</a>
      </p>
    </SitePage>
  );
}
