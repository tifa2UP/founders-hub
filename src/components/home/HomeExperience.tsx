"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { EMAIL, LINKEDIN } from "../site/links";
import { makeSun } from "./sunShader";
import "./home.css";
import "./onescreen.css";

// The homepage: one still screen that never scrolls: the sun as the only object, the name,
// and the first year as a plain list where every line links to its source. The film opens on top.

const YEAR: { when: string; title: string; href: string }[] = [
  {
    when: "Jan 2026",
    title: "The doors open.",
    href: "https://www.finansavisen.no/teknologi/2025/11/15/8306979/anders-mjaseth-og-trond-hauga-vil-skape-olympiatoppen-for-gruendere-gjennom-den-nye-satsingen-founders-hub",
  },
  { when: "2026", title: "Three companies into Y Combinator.", href: "/launches" },
  {
    when: "Sep 2026",
    title: "Benford raises €5M.",
    href: "https://tech.eu/2026/09/22/benford-raises-eur5m-to-rebuild-financial-audit-from-the-ground-up/",
  },
  { when: "Nov 2026", title: "Norway’s first physical AI hackathon.", href: "/news/first-physical-ai-hackathon" },
];

const GLYPHS = "_#$*0X/<>-";

export default function HomeExperience() {
  const root = useRef<HTMLDivElement>(null);
  const [film, setFilm] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const screen = el.querySelector<HTMLElement>("#one")!;
    const sunCanvas = el.querySelector<HTMLCanvasElement>("#oneSun")!;
    const starCanvas = el.querySelector<HTMLCanvasElement>("#oneStars")!;
    const sun = makeSun(sunCanvas, { real: true });

    // Stars: drawn once per size from a fixed seed, so they sit in the same places on every visit.
    const stars = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = starCanvas.clientWidth;
      const h = starCanvas.clientHeight;
      starCanvas.width = Math.round(w * dpr);
      starCanvas.height = Math.round(h * dpr);
      const ctx = starCanvas.getContext("2d");
      if (!ctx) return;
      let seed = 20260115;
      const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
      const count = Math.round((w * h) / 5200);
      for (let i = 0; i < count; i++) {
        const big = rnd() > 0.94;
        ctx.fillStyle = `rgba(242,232,216,${(big ? 0.5 : 0.1) + rnd() * 0.3})`;
        ctx.beginPath();
        ctx.arc(rnd() * w * dpr, rnd() * h * dpr, (big ? 1.1 : 0.6) * dpr * (0.6 + rnd() * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    };
    stars();
    window.addEventListener("resize", stars);

    // Each line is typed in from left to right, with a few loose characters running ahead of it.
    const t0 = performance.now();
    const lines = reduce
      ? []
      : Array.from(el.querySelectorAll<HTMLElement>("[data-type]")).map((node, i) => ({
          node,
          text: node.textContent ?? "",
          start: t0 + 150 + i * 140,
          dur: 420 + (node.textContent ?? "").length * 16,
        }));

    let raf = 0;
    let last = performance.now();
    let slow = 0;
    let quality = 1;
    const frame = (now: number) => {
      const dt = Math.min(250, now - last);
      last = now;
      // If frames stay slow, draw the sun at a lower resolution instead of letting the page stutter.
      slow = dt > 28 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40 && quality > 0.55) {
        quality -= 0.2;
        slow = 0;
      }
      if (screen.getBoundingClientRect().bottom > 0) {
        if (sun) sun.draw(reduce ? 20 : (now / 1000) * 2.6, sunCanvas.clientWidth * 0.5 * 0.714, 1.25 * quality);
      }

      for (let i = lines.length - 1; i >= 0; i--) {
        const l = lines[i];
        const p = (now - l.start) / l.dur;
        if (p < 0) continue;
        if (p >= 1) {
          l.node.textContent = l.text;
          lines.splice(i, 1);
          continue;
        }
        const shown = Math.floor(p * l.text.length);
        let tail = "";
        for (let k = shown; k < Math.min(l.text.length, shown + 5); k++) {
          tail += l.text[k] === " " ? " " : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        l.node.textContent = l.text.slice(0, shown) + tail;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", stars);
      lines.forEach((l) => (l.node.textContent = l.text));
    };
  }, []);

  useEffect(() => {
    if (!film) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFilm(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [film]);

  return (
    <div className="fh-home fh-one" ref={root}>
      <section className="o-screen" id="one">
        <canvas className="o-stars" id="oneStars" aria-hidden="true" />
        <canvas className="o-sun" id="oneSun" aria-hidden="true" />

        <div className="o-main">
          <h1 className="o-name" data-type>
            FOUNDERS HUB
          </h1>
          <p className="o-what">One floor in Oslo for 25 founders building world-class companies.</p>

          <ol className="o-list">
            {YEAR.map((m) => {
              const inner = (
                <>
                  <span className="o-when">
                    {m.when.split(" ")[0]}
                    {m.when.includes(" ") && <span className="o-yr"> {m.when.split(" ")[1]}</span>}
                  </span>
                  <span data-type>{m.title}</span>
                </>
              );
              return (
                <li key={m.title}>
                  {m.href.startsWith("/") ? (
                    <Link href={m.href}>{inner}</Link>
                  ) : (
                    <a href={m.href} target="_blank" rel="noopener noreferrer">
                      {inner}
                    </a>
                  )}
                </li>
              );
            })}
            <li className="o-you">
              <Link href="/apply">
                <span className="o-when">Next</span>
                <span data-type>You →</span>
              </Link>
            </li>
          </ol>

          <div className="o-actions">
            <Link className="o-btn" href="/apply">
              Apply <span>→</span>
            </Link>
            <button type="button" className="mono o-film" onClick={() => setFilm(true)}>
              Watch the film
            </button>
          </div>
        </div>

        <div className="o-foot">
          <p className="mono o-backed">Backed by DNB, Verdane, Knowit, Amesto, If and Mesh Community</p>
          <nav className="mono" aria-label="Site">
            <Link href="/news">News</Link>
            <Link href="/launches">Launches</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/members">Members</Link>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={`mailto:${EMAIL}`}>Contact</a>
          </nav>
        </div>
      </section>

      {film && (
        <div className="o-modal" role="dialog" aria-modal="true" aria-label="A walk through Founders Hub" onClick={() => setFilm(false)}>
          <button type="button" className="mono o-close" onClick={() => setFilm(false)}>
            Close
          </button>
          <video
            src="/media/founders-hub-intro.mp4"
            poster="/media/founders-hub-intro.jpg"
            controls
            autoPlay
            playsInline
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
