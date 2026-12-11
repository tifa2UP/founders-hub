/* eslint-disable @next/next/no-img-element -- partner logos are small, pre-sized brand assets sized by CSS height */
"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import SiteFooter from "../site/SiteFooter";
import { makeSun } from "./sunShader";
import "./home.css";

const CREED_LEAD = "Elite athletes have Olympiatoppen. Founders have this.";
const CREED_BODY =
  "AI is rewriting every industry. Twenty-five of Norway’s most ambitious founders share one floor at Youngstorget to build what comes next. When one of them makes it,";
const CREED_ACCENT = "all of us move forward.";

const LINE_ONE = ["Norway", "has", "built", "industries", "before."];
const LINE_TWO = ["The", "next", "one", "is", "rising", "now."];

const MILESTONES: {
  when: string;
  title: string;
  note?: string;
  source?: { label: string; href: string };
  you?: boolean;
}[] = [
  {
    when: "Jan 2026",
    title: "The doors open.",
    source: {
      label: "Finansavisen",
      href: "https://www.finansavisen.no/teknologi/2025/11/15/8306979/anders-mjaseth-og-trond-hauga-vil-skape-olympiatoppen-for-gruendere-gjennom-den-nye-satsingen-founders-hub",
    },
  },
  {
    when: "Spring 2026",
    title: "Ara into Y Combinator.",
    source: { label: "Y Combinator", href: "https://www.ycombinator.com/companies/reason-machines" },
  },
  {
    when: "Summer 2026",
    title: "Audun into Y Combinator.",
    source: { label: "Y Combinator", href: "https://www.ycombinator.com/companies/audun" },
  },
  {
    when: "Sep 2026",
    title: "Benford raises €5M.",
    note: "Led by firstminute capital, with Global Founders Capital and Sondo.",
    source: {
      label: "Tech.eu",
      href: "https://tech.eu/2026/09/22/benford-raises-eur5m-to-rebuild-financial-audit-from-the-ground-up/",
    },
  },
  {
    when: "Autumn 2026",
    title: "Native into Y Combinator.",
    source: { label: "Nordic 9", href: "https://nordic9.com/news/native-norway-joined-y-combinator-fall-2026/" },
  },
  {
    when: "Nov 2026",
    title: "Norway’s first physical AI hackathon.",
    note: "With Anthropic and Atech.",
    source: { label: "Read the story", href: "/news/first-physical-ai-hackathon" },
  },
  { when: "Next", title: "You", you: true },
];

const PARTNERS = [
  { name: "DNB", href: "https://www.dnb.no", src: "/brand/partner-dnb.png", className: "dnb" },
  { name: "Verdane", href: "https://www.verdane.com", src: "/brand/partner-verdane.png" },
  { name: "Knowit", href: "https://www.knowit.no", src: "/brand/partner-knowit.png" },
  { name: "Amesto", href: "https://www.amesto.no", src: "/brand/partner-amesto.png" },
  { name: "Mesh Community", href: "https://www.meshcommunity.com", src: "/brand/partner-mesh.png" },
];

const FACTS = [
  { n: "25", label: "seats on one floor" },
  { n: "3", label: "companies into Y Combinator in the first year" },
  { n: "0%", label: "equity taken" },
];

// Why a founder should choose this place. Three reasons, said plainly.
const WHY = [
  {
    title: "Small on purpose.",
    body: "Twenty-five seats on one floor. Everyone knows what everyone else is building, and who to ask.",
  },
  {
    title: "Nothing taken.",
    body: "We take no equity. A desk costs 1,500 kr a month, and our partners pay for the rest.",
  },
  {
    title: "The bar is high.",
    body: "Everyone on the floor is building for the world. Sit next to that every day and your own goals get bigger.",
  },
];

// The hockey stick: flat for a long time, then steep. Milestones sit on it, evenly spaced,
// and the curve keeps climbing past the last one.
const hock = (x: number) => Math.pow(x, 3.2);
const msX = (i: number) => i / MILESTONES.length;
const HS_PATH = Array.from({ length: 81 }, (_, i) => {
  const x = i / 80;
  return `${i ? "L" : "M"}${(x * 1000).toFixed(1)} ${(1000 - 1000 * hock(x)).toFixed(1)}`;
}).join("");

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export default function HomeExperience() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const $ = <T extends Element = HTMLElement>(id: string) => el.querySelector(`#${id}`) as T;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = (node: Element) => {
      const r = node.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      // A zero-height viewport (hidden tab or panel) would divide by zero and freeze the scenes.
      return span > 0 ? clamp(-r.top / span) : 0;
    };
    const onScreen = (node: Element) => {
      const r = node.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };

    // Suns
    const heroSun = makeSun($<HTMLCanvasElement>("bigSun"));
    const applySun = makeSun($<HTMLCanvasElement>("applySun"));
    const line1 = Array.from($("line1").querySelectorAll(".w"));
    const line2 = Array.from($("line2").querySelectorAll(".w"));
    const scenes = { dawn: $("dawn"), apply: $("apply") };
    const S = { dawn: 0, apply: 0 };
    const once = Array.from(el.querySelectorAll("[data-once]"));
    let last = performance.now();
    let oneSince = 0;
    let oneGone = 0;
    let raf = 0;
    let slowFrames = 0;
    let quality = 1;

    const frame = (now: number) => {
      // Real elapsed time, so a slow device does not play the scene in slow motion. Capped for a tab that was away.
      const dt = Math.min(250, now - last);
      last = now;
      // If frames stay slow, draw the suns at a lower resolution instead of letting the page stutter.
      slowFrames = dt > 28 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 40 && quality > 0.55) {
        quality -= 0.2;
        slowFrames = 0;
      }
      const ease = reduce ? 1 : 1 - Math.pow(0.02, (dt / 1000) * 2.2);
      (Object.keys(S) as (keyof typeof S)[]).forEach((k) => {
        // Reduced motion: no scroll-driven scene. The sunrise holds one still frame (sun up, second line), the apply sun is full.
        const t = reduce ? (k === "dawn" ? 0.72 : 1) : target(scenes[k]);
        S[k] = Number.isFinite(S[k]) ? S[k] + (t - S[k]) * ease : t;
      });
      const time = reduce ? 20 : now / 1000;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      $("progress").style.width = `${(window.scrollY / max) * 100}%`;

      // 1. Sunrise: the sun climbs, then rises out of frame into the creed
      const p = S.dawn;
      const ex = clamp((Math.max(p, reduce ? 0 : target(scenes.dawn)) - 0.76) / 0.22);
      const exE = ex * ex;
      const big = $("bigSun");
      big.style.transform = `translate(-50%, ${73 - p * 80 - exE * 70}%)`;
      big.style.opacity = String(1 - exE);
      if (heroSun && onScreen(scenes.dawn)) heroSun.draw(time, big.clientWidth * 0.5 * 0.714, (window.innerWidth < 820 ? 1 : 1.25) * quality);
      // The sky is fully dark by the time the scene unpins, so no edge shows against the creed.
      $("sky").style.opacity = String(clamp(p * 1.3) * (1 - ex));
      $("lockup").style.opacity = String(1 - clamp(p * 6));
      $("tagline").style.opacity = String(1 - clamp(p * 6));
      $("cue").style.opacity = String(1 - clamp(p * 8));
      // Skip stays until the scene is nearly over, then gets out of the way.
      const skip = $("skip");
      const skipOn = 1 - clamp((p - 0.82) / 0.1);
      skip.style.opacity = String(skipOn);
      skip.style.pointerEvents = skipOn > 0.2 ? "auto" : "none";
      if (onScreen(scenes.dawn)) {
      // The lines follow where the page actually is, not the eased value the sun uses: text that lags the
      // scroll reads as broken. Each line comes in whole (the words stagger in CSS), so a sentence never
      // stops half shown. A fast flick must not take the first line away before it can be read: once it is
      // up it stays for a minimum time, and the second line waits for it to fade.
      const tp = reduce ? p : target(scenes.dawn);
      const inOne = tp > 0.07 && tp < 0.44;
      if (inOne && !oneSince) oneSince = now;
      if (tp <= 0.07) oneSince = 0;
      const hold = !reduce && tp >= 0.44 && oneSince > 0 && now - oneSince < 1300;
      if (inOne || hold) oneGone = now + 220;
      const oneOn = inOne || hold;
      // The second line stays up and scrolls away with the scene, so the screen is never empty before the creed.
      const twoOn = tp > 0.47 && (reduce || now >= oneGone);
      // Past its range the first line leaves upward, the way the page is moving, and the second rises into
      // its place: one sequence, instead of a line that drops away and another that turns up later.
      $("line1").classList.toggle("out", tp >= 0.44);
      line1.forEach((w) => w.classList.toggle("on", oneOn));
      line2.forEach((w) => w.classList.toggle("on", twoOn));
      }

      // 2–4. Creed, numbers and timeline are still: each appears once when it scrolls into view.
      for (let i = once.length - 1; i >= 0; i--) {
        if (reduce || once[i].getBoundingClientRect().top < window.innerHeight * 0.84) {
          once[i].classList.add("on");
          once.splice(i, 1);
        }
      }

      // 5. Build with us: the sun takes the screen
      const ap = S.apply;
      if (onScreen(scenes.apply)) {
        const cv = $<HTMLCanvasElement>("applySun");
        const w = cv.clientWidth;
        const h = cv.clientHeight;
        const e = clamp(ap / 0.7);
        const s = e * e * (3 - 2 * e);
        const rpx = Math.min(w, h) * 0.06 + (Math.hypot(w, h) * 0.56 - Math.min(w, h) * 0.06) * s;
        if (applySun) applySun.draw(time + 11, rpx, quality);
        else cv.style.transform = `scale(${0.2 + e * 5.6})`;
      }
      $("applyCopy").classList.toggle("on", ap > 0.6);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="fh-home" ref={root}>
      <div className="progress" id="progress" />
      <header className="nav">
        <a href="#top" className="brand">
          <b>FOUNDERS HUB</b>
        </a>
        <ul className="mono">
          <li>
            <Link href="/news">News</Link>
          </li>
          <li>
            <Link href="/launches">Launches</Link>
          </li>
          <li>
            <Link href="/faq">FAQ</Link>
          </li>
          <li>
            <Link href="/apply">Apply</Link>
          </li>
        </ul>
      </header>

      {/* 1. Sunrise */}
      <section className="scene" id="dawn">
        <div className="pin" id="top">
          <div className="sky" id="sky" />
          <canvas className="big-sun" id="bigSun" aria-hidden="true" />
          <div className="lockup" id="lockup">
            <i className="sun" />
            <b>FOUNDERS HUB</b>
          </div>
          <p className="tagline" id="tagline">Norway’s home for founders building world-class companies.</p>
          <div className="cue" id="cue">
            <span />
          </div>
          <button
            type="button"
            className="mono skip"
            id="skip"
            onClick={() =>
              document.getElementById("creed")?.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
              })
            }
          >
            Skip intro ↓
          </button>
          <h1 className="line" id="line1" aria-label="Norway has built industries before.">
            {LINE_ONE.map((w, i) => (
              <span key={w}>
                <span className="w" style={{ "--i": i } as React.CSSProperties}>{w === "industries" ? <em>{w}</em> : w}</span>{" "}
              </span>
            ))}
          </h1>
          <h1 className="line" id="line2" aria-label="The next one is rising now.">
            {LINE_TWO.map((w, i) => (
              <span key={w}>
                <span className="w" style={{ "--i": i } as React.CSSProperties}>{w}</span>{" "}
              </span>
            ))}
          </h1>
        </div>
      </section>

      {/* 2. Creed */}
      <section className="scene" id="creed">
        <div className="afterglow" aria-hidden="true" />
        <div className="wrap creed-copy reveal" data-once>
          <p className="creed-lead">{CREED_LEAD}</p>
          <p className="creed-body">
            {CREED_BODY} <span className="accent">{CREED_ACCENT}</span>
          </p>
        </div>
      </section>

      {/* 3. The numbers */}
      <section className="scene" id="facts">
        <div className="wrap reveal" data-once>
          <div className="facts">
            {FACTS.map((f) => (
              <div key={f.label} className="fact">
                <p className="n">{f.n}</p>
                <p className="l">{f.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why here */}
      <section className="scene" id="why">
        <div className="wrap reveal" data-once>
          <span className="mono why-label">Why here</span>
          <ul className="why">
            {WHY.map((w) => (
              <li key={w.title}>
                <h3>{w.title}</h3>
                <p>{w.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Momentum: the whole curve on one screen */}
      <section className="scene" id="momentum">
        <div className="wrap">
          <div className="tl" data-once>
            <svg className="hs" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
              <path className="hs-base" d={HS_PATH} />
              <path className="hs-trail" d={HS_PATH} />
            </svg>
            <ol>
              {MILESTONES.map((m, i) => (
                <li
                  key={m.when + m.title}
                  className={`ms${m.you ? " you" : ""}`}
                  style={{ left: `${msX(i) * 100}%`, top: `${(1 - hock(msX(i))) * 100}%` }}
                >
                  <i className="sun pt" aria-hidden="true" />
                  <span className="mono when">{m.when}</span>
                  <h3>
                    {m.title}
                    {m.you && <i className="sun dot" />}
                  </h3>
                  {m.note && <p>{m.note}</p>}
                  {m.source &&
                    (m.source.href.startsWith("/") ? (
                      <Link className="mono src" href={m.source.href}>
                        {m.source.label} →
                      </Link>
                    ) : (
                      <a className="mono src" href={m.source.href} target="_blank" rel="noopener noreferrer">
                        {m.source.label} ↗
                      </a>
                    ))}
                </li>
              ))}
            </ol>
          </div>
          <Link className="mono src tl-more" href="/news">
            All news →
          </Link>
        </div>
      </section>

      {/* 5. Build with us */}
      <section className="scene" id="apply">
        <div className="pin">
          <canvas id="applySun" aria-hidden="true" />
          <div className="apply-copy" id="applyCopy">
            <h2>Build with us.</h2>
            <p>Few get in.</p>
            <Link className="apply-btn" href="/apply">
              Apply <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Credits */}
      <section className="credits wrap" aria-label="Partners">
        <div className="cr-row">
          <span className="mono">Backed by</span>
          <div className="cr-logos big">
            {PARTNERS.map((p) => (
              <a key={p.name} href={p.href} target="_blank" rel="noopener noreferrer">
                <img className={p.className} src={p.src} alt={p.name} />
              </a>
            ))}
          </div>
        </div>
        <div className="cr-row">
          <span className="mono">Building with</span>
          <div className="cr-logos small">
            <img src="/brand/support-google.svg" alt="Google" />
            <img src="/brand/support-aws.svg" alt="Amazon Web Services" className="aws" />
            <img src="/brand/support-microsoft.svg" alt="Microsoft" />
            <img src="/brand/support-anthropic.svg" alt="Anthropic" />
            <img src="/brand/support-aiven.svg" alt="Aiven" />
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
