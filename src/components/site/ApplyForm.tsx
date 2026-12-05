"use client";

import Link from "next/link";
import { useState } from "react";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; message: string };

export default function ApplyForm() {
  const [email, setEmail] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, linkedin, notes, website }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setStatus({ kind: "error", message: data.error ?? "Something went wrong." });
        return;
      }
      setStatus({ kind: "success" });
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
        <span className="mono">Application received</span>
        <h2>Thank you. We’ll be in touch within a few days.</h2>
        <Link className="mono" href="/">
          Back to the front page →
        </Link>
      </div>
    );
  }

  const submitting = status.kind === "submitting";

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
        <span className="mono hint">Optional</span>
        <input
          type="url"
          autoComplete="url"
          disabled={submitting}
          value={linkedin}
          onChange={(e) => setLinkedin(e.target.value)}
          placeholder="https://linkedin.com/in/you"
        />
      </label>

      <label className="cell wide">
        <span className="q">What are you building?</span>
        <span className="mono hint">And why Founders Hub</span>
        <textarea
          rows={6}
          disabled={submitting}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="A few lines is enough."
        />
      </label>

      {status.kind === "error" && (
        <p className="mono apply-error" role="alert">
          {status.message}
        </p>
      )}

      <button className="apply-send" type="submit" disabled={submitting}>
        {submitting ? "Sending…" : "Apply"}
        {!submitting && <span aria-hidden="true">→</span>}
      </button>
    </form>
  );
}
