"use client";

import Link from "next/link";
import { useState } from "react";

import { EMAIL } from "./links";

// People paste "linkedin.com/in/name" as often as the full address.
const withScheme = (value: string) => {
  const v = value.trim();
  return v === "" || /^https?:\/\//i.test(v) ? v : `https://${v}`;
};

// Two ways in, and residency is the one the page is about. Talent (people we want to know about) is a quiet row
// under it. Everyone who wants a seat applies as a resident: the selection happens after, not in the form.
const RESIDENT_FACTS = [
  { label: "Seats", value: "25" },
  { label: "Desk", value: "1500 NOK per month" },
  { label: "Equity", value: "None" },
];
const QUIET = [
  { id: "talent", name: "Talent", line: "Not building yet, or looking for the right team? Tell us who you are." },
] as const;
type Track = "resident" | (typeof QUIET)[number]["id"];

// The third way in is quieter on purpose: people we want to know about, with or without a company yet.
const SPECIALITIES = ["Engineering", "Go-to-market", "Product", "Design", "Other"] as const;
const STAGES = ["Already building", "Looking for a co-founder", "Open to joining a team"] as const;

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; message: string };

export default function ApplyForm() {
  const [track, setTrack] = useState<Track>("resident");
  const [email, setEmail] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [notes, setNotes] = useState("");
  const [speciality, setSpeciality] = useState("");
  const [stage, setStage] = useState("");
  const [experience, setExperience] = useState("");
  const [work, setWork] = useState("");
  const [consent, setConsent] = useState(false);
  const [sentAs, setSentAs] = useState<Track>("resident");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          track === "talent"
            ? { track, email, linkedin: withScheme(linkedin), notes, speciality, stage, experience, work: withScheme(work), consent, website }
            : { track, email, linkedin: withScheme(linkedin), notes, website },
        ),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setStatus({ kind: "error", message: data.error ?? "Something went wrong." });
        return;
      }
      setSentAs(track);
      setStatus({ kind: "success" });
      setExperience("");
      setWork("");
      setConsent(false);
      setEmail("");
      setLinkedin("");
      setNotes("");
      setWebsite("");
    } catch {
      setStatus({ kind: "error", message: "Network error. Try again." });
    }
  }

  if (status.kind === "success") {
    return (
      <div className="apply-done" role="status">
        <span className="mono">{sentAs === "talent" ? "Profile received" : "Application received"}</span>
        <h2>
          {sentAs === "talent"
            ? "Thank you. Now we know about you. Tell us when you start building."
            : "Thank you. We’ll be in touch if it looks like a fit."}
        </h2>
        <Link className="mono" href="/">
          Back to the front page →
        </Link>
      </div>
    );
  }

  const submitting = status.kind === "submitting";
  const talent = track === "talent";

  return (
    <form className="apply-form" onSubmit={handleSubmit}>
      {/* Hidden from people. A filled value marks a bot. */}
      <div hidden aria-hidden="true">
        <label>
          Leave this field blank
          <input
            type="text"
            name="website"
            autoComplete="off"
            tabIndex={-1}
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      <fieldset className="tracks" disabled={submitting}>
        <legend className="mono">Apply as</legend>
        <span className="mono track-status">Applications open</span>
        <label className={`track main${track === "resident" ? " on" : ""}`}>
          <input type="radio" name="track" value="resident" checked={track === "resident"} onChange={() => setTrack("resident")} />
          <span className="q">Resident</span>
          <span className="track-line">Your team on the floor at Youngstorget, among Norway’s most ambitious founders.</span>
          <span className="track-facts">
            {RESIDENT_FACTS.map((f) => (
              <span key={f.label}>
                <span className="mono">{f.label}</span>
                {f.value}
              </span>
            ))}
          </span>
          <span className="track-note">Building somewhere else, or not sure about a desk? Apply anyway and tell us.</span>
        </label>
        {QUIET.map((t) => (
          <label key={t.id} className={`track slim${track === t.id ? " on" : ""}`}>
            <input type="radio" name="track" value={t.id} checked={track === t.id} onChange={() => setTrack(t.id)} />
            <span className="q">{t.name}</span>
            <span className="track-line">{t.line}</span>
          </label>
        ))}
      </fieldset>

      <label className="cell">
        <span className="q">Email</span>
        <span className="mono hint">Where we answer you</span>
        <input
          type="email"
          autoComplete="email"
          required
          disabled={submitting}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
        />
      </label>

      <label className="cell">
        <span className="q">LinkedIn</span>
        <span className="mono hint">Your profile</span>
        <input
          type="text"
          inputMode="url"
          autoComplete="url"
          required
          disabled={submitting}
          value={linkedin}
          onChange={(e) => setLinkedin(e.target.value)}
          placeholder="linkedin.com/in/you"
        />
      </label>

      {talent && (
        <>
          <fieldset className="cell wide picks" disabled={submitting}>
            <legend className="q">What are you best at?</legend>
            <span className="mono hint">Pick the one that fits best</span>
            <span className="chips">
              {SPECIALITIES.map((s) => (
                <label key={s} className={`mono chip${speciality === s ? " on" : ""}`}>
                  <input type="radio" name="speciality" value={s} required checked={speciality === s} onChange={() => setSpeciality(s)} />
                  {s}
                </label>
              ))}
            </span>
          </fieldset>

          <fieldset className="cell wide picks" disabled={submitting}>
            <legend className="q">Where are you now?</legend>
            <span className="mono hint">You can tell us when it changes</span>
            <span className="chips">
              {STAGES.map((s) => (
                <label key={s} className={`mono chip${stage === s ? " on" : ""}`}>
                  <input type="radio" name="stage" value={s} required checked={stage === s} onChange={() => setStage(s)} />
                  {s}
                </label>
              ))}
            </span>
          </fieldset>

          <label className="cell wide">
            <span className="q">What have you done?</span>
            <span className="mono hint">The work you are proudest of</span>
            <textarea
              rows={5}
              required
              disabled={submitting}
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Roles, companies, things you built or sold. Be specific."
            />
          </label>
        </>
      )}

      <label className="cell wide">
        <span className="q">{talent ? "What do you want to build?" : "What are you building?"}</span>
        <span className="mono hint">{talent ? "And why" : "And why Founders Hub"}</span>
        <textarea
          rows={6}
          required
          disabled={submitting}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={track === "resident" ? "A few lines is enough. Say how many seats your team needs, or that you build somewhere else." : "A few lines is enough."}
        />
      </label>

      {talent && (
        <>
          <label className="cell wide">
            <span className="q">Your best work</span>
            <span className="mono hint">Optional. One link: GitHub, a product, a portfolio</span>
            <input
              type="text"
              inputMode="url"
              disabled={submitting}
              value={work}
              onChange={(e) => setWork(e.target.value)}
              placeholder="github.com/you"
            />
          </label>

          <label className="consent">
            <input type="checkbox" required disabled={submitting} checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              Founders Hub may keep this profile to invite me to events and introduce me to other founders. We keep it for as
              long as it is useful, or until you ask us to remove it. To see, change or delete it, write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
            </span>
          </label>
        </>
      )}

      {status.kind === "error" && (
        <p className="mono apply-error" role="alert">
          {status.message}
        </p>
      )}

      <button className="apply-send" type="submit" disabled={submitting}>
        {submitting ? "Sending…" : talent ? "Send" : "Apply"}
        {!submitting && <span aria-hidden="true">→</span>}
      </button>
    </form>
  );
}
