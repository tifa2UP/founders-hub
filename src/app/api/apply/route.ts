import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { EMAIL } from "@/components/site/links";
import { isLinkedInUrl } from "@/lib/application-validation";

export const runtime = "nodejs";

const ApplicationSchema = z.object({
  // Older clients send no track; they are resident applications.
  track: z.enum(["resident", "community"]).default("resident"),
  email: z.email("Please enter a valid email address"),
  linkedin: z
    .string("Add your LinkedIn profile.")
    .trim()
    .min(1, "Add your LinkedIn profile.")
    .max(500)
    .refine(isLinkedInUrl, {
      message: "Enter a LinkedIn profile or company URL, for example https://www.linkedin.com/in/your-name.",
    }),
  notes: z
    .string("Tell us what you are building.")
    .trim()
    .min(1, "Tell us what you are building.")
    .max(5000),
  website: z.string().optional(),
});

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type Fields = { track: "resident" | "community"; email: string; linkedin?: string; notes?: string };
const TRACK_LABEL = { resident: "Resident", community: "Community" };

function buildHtml(fields: Fields): string {
  const rows = [
    ["Applying as", TRACK_LABEL[fields.track]],
    ["Email", fields.email],
    ["LinkedIn", fields.linkedin || "—"],
    ["Notes", fields.notes || "—"],
  ]
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 16px 8px 0;color:#666;vertical-align:top;font-family:system-ui,sans-serif;font-size:13px;">${label}</td><td style="padding:8px 0;font-family:system-ui,sans-serif;font-size:14px;white-space:pre-wrap;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html><body style="margin:0;padding:32px;background:#fafafa;"><div style="max-width:560px;margin:0 auto;background:white;padding:32px;border:1px solid #eee;"><h1 style="margin:0 0 24px;font-family:system-ui,sans-serif;font-size:18px;">New Founders Hub application</h1><table style="border-collapse:collapse;width:100%;">${rows}</table></div></body></html>`;
}

function buildText(fields: Fields): string {
  return [
    "New Founders Hub application",
    "",
    `Applying as: ${TRACK_LABEL[fields.track]}`,
    `Email: ${fields.email}`,
    `LinkedIn: ${fields.linkedin || "—"}`,
    `Notes: ${fields.notes || "—"}`,
  ].join("\n");
}

// Sent to the applicant. Fixed text only: nothing the applicant typed is repeated here,
// so the form cannot be used to send someone else a message.
const CONFIRM_SUBJECT = "Founders Hub: application received";
const CONFIRM_FIRST = {
  resident: "Thank you for applying for residency at Founders Hub.",
  community: "Thank you for applying to join the Founders Hub community.",
};
const CONFIRM_REST = [
  "We read every application ourselves. If it looks like a fit, we will be in touch.",
  "If you want to add something in the meantime, just reply to this email.",
];

const confirmLines = (track: Fields["track"]) => [CONFIRM_FIRST[track], ...CONFIRM_REST];

function buildConfirmationHtml(track: Fields["track"]): string {
  const font = "font-family:Georgia,'Times New Roman',serif;";
  const mono = "font-family:'Courier New',Courier,monospace;";
  const body = confirmLines(track).map(
    (line) => `<p style="margin:0 0 16px;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.55;color:#CFC8BE;">${line}</p>`,
  ).join("");
  return `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#060605;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#060605;"><tr><td align="center" style="padding:40px 20px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;"><tr><td style="padding-bottom:36px;"><span style="display:inline-block;width:12px;height:12px;border-radius:12px;background:#FA6316;vertical-align:middle;"></span><span style="${mono}font-size:13px;font-weight:bold;letter-spacing:1px;color:#F2EFEA;vertical-align:middle;padding-left:10px;">FOUNDERS HUB</span></td></tr><tr><td style="padding-bottom:24px;${font}font-size:38px;line-height:1.05;color:#F2EFEA;">Application received.</td></tr><tr><td>${body}</td></tr><tr><td style="padding-top:28px;border-top:1px solid #2A2825;${mono}font-size:11px;letter-spacing:1.5px;color:#8C877F;">MESH YOUNGSTORGET, OSLO &middot; <a href="https://www.founder-hub.com" style="color:#8C877F;">FOUNDER-HUB.COM</a></td></tr></table></td></tr></table></body></html>`;
}

function buildConfirmationText(track: Fields["track"]): string {
  return ["Application received.", "", ...confirmLines(track), "", "Founders Hub", "Mesh Youngstorget, Oslo", "https://www.founder-hub.com"].join("\n");
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const recipientsRaw = process.env.APPLICATION_RECIPIENTS;
  const fromEmail = process.env.APPLICATION_FROM_EMAIL;

  if (!apiKey || !recipientsRaw || !fromEmail) {
    console.error("Missing required env vars for /api/apply");
    return NextResponse.json({ error: "Email is not configured. Try again later." }, { status: 503 });
  }

  const recipients = recipientsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (recipients.length === 0) {
    console.error("APPLICATION_RECIPIENTS resolved to empty list");
    return NextResponse.json({ error: "Email is not configured. Try again later." }, { status: 503 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  // This field is hidden from people. A populated value is a bot signal; return
  // the normal acknowledgement without notifying admins. Older clients omit it.
  if (
    typeof payload === "object" &&
    payload !== null &&
    "website" in payload &&
    typeof payload.website === "string" &&
    payload.website.trim() !== ""
  ) {
    return NextResponse.json({ ok: true });
  }

  const parsed = ApplicationSchema.safeParse(payload);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid input";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const { track, email, linkedin, notes } = parsed.data;
  const fields = { track, email, linkedin, notes };

  const resend = new Resend(apiKey);

  try {
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: recipients,
      replyTo: email,
      subject: `[Founders Hub] New ${track === "community" ? "community " : ""}application from ${email}`,
      html: buildHtml(fields),
      text: buildText(fields),
    });

    if (error) {
      console.error("Resend rejected the send", error);
      return NextResponse.json({ error: "Email provider rejected the send." }, { status: 502 });
    }
  } catch (err) {
    console.error("Unexpected error sending application email", err);
    return NextResponse.json({ error: "Something went wrong. Try again later." }, { status: 500 });
  }

  // The application has reached us. A failed confirmation must not turn that into an error for the applicant.
  try {
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [email],
      replyTo: EMAIL,
      subject: CONFIRM_SUBJECT,
      html: buildConfirmationHtml(track),
      text: buildConfirmationText(track),
    });
    if (error) console.error("Resend rejected the applicant confirmation", error);
  } catch (err) {
    console.error("Unexpected error sending the applicant confirmation", err);
  }

  return NextResponse.json({ ok: true });
}
