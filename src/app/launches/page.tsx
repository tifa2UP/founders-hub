/* eslint-disable @next/next/no-img-element -- video stills come straight from where each video is hosted */
import type { Metadata } from "next";
import Link from "next/link";

import SitePage from "@/components/site/SitePage";
import { LAUNCHES } from "@/content/launches";

export const metadata: Metadata = {
  title: "Launches",
  description: "Launch videos made by companies at Founders Hub Oslo. A short selection of the ones that travelled furthest.",
  alternates: { canonical: "/launches" },
  openGraph: { title: "Launches from Founders Hub Oslo", description: "Launch videos made by companies at Founders Hub Oslo. A short selection of the ones that travelled furthest.", url: "/launches" },
  twitter: { card: "summary_large_image", title: "Launches from Founders Hub Oslo", description: "Launch videos made by companies at Founders Hub Oslo. A short selection of the ones that travelled furthest." },
};

export default function LaunchesPage() {
  return (
    <SitePage label="Launches" title="Launched from the hub.">
      <ul className="launches">
        {LAUNCHES.map((l) => (
          <li key={l.href}>
            {l.on === "file" ? (
              <video className="frame" src={`${l.href}#t=1`} controls preload="metadata" playsInline />
            ) : (
              <a
                className="frame"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Watch ${l.company}’s launch on ${l.on}`}
              >
                {l.thumb ? (
                  <img src={l.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" />
                ) : (
                  <span className="name">{l.company}</span>
                )}
                <span className="play" aria-hidden="true" />
              </a>
            )}
            <div className="meta mono">
              <span>{l.on === "file" ? "Plays here" : `Watch on ${l.on} ↗`}</span>
              {l.note && <span>{l.note}</span>}
            </div>
            <h2>{l.company}</h2>
            <p>{l.what}</p>
          </li>
        ))}
        <li className="yours">
          <Link className="frame" href="/apply" aria-label="Apply for a seat at Founders Hub">
            <span className="name">Your company</span>
          </Link>
          <div className="meta mono">
            <span>Apply →</span>
            <span>Next</span>
          </div>
          <h2>Your launch here.</h2>
          <p>The next one is built on the floor at Youngstorget.</p>
        </li>
      </ul>
    </SitePage>
  );
}
