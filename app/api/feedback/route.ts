import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/dal";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp, readJsonBody, verifyCsrfOrigin } from "@/lib/security";

const schema = z.object({
  email: z.union([z.string().trim().email("Please enter a valid email.").max(120), z.literal("")]).optional(),
  message: z
    .string()
    .trim()
    .min(5, "Please write at least a few words of feedback.")
    .max(2000, "Feedback must be under 2,000 characters."),
});

const PLACEHOLDER_VALUES = new Set([
  "resend-api-key",
  "paste-your-resend-key-here",
  "your-email@example.com",
  "Coron <noreply@yourdomain.com>",
]);

function getEnv(name: string): string | null {
  const val = process.env[name]?.trim();
  if (!val || PLACEHOLDER_VALUES.has(val)) return null;
  return val;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildMailtoUrl(to: string, senderEmail: string, message: string): string {
  const subject = encodeURIComponent("Coron Feedback");
  const bodyLines = [
    message,
    senderEmail ? `\n---\nReply to: ${senderEmail}` : "",
  ]
    .filter(Boolean)
    .join("");
  const body = encodeURIComponent(bodyLines.slice(0, 1500));
  return `mailto:${to}?subject=${subject}&body=${body}`;
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = rateLimit(`feedback:ip:${ip}`, 5, 5 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many feedback submissions. Please wait a few minutes." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)),
        },
      },
    );
  }

  const rawBody = await readJsonBody(req, 8_192);
  if (!rawBody.ok) {
    return NextResponse.json({ error: rawBody.error }, { status: rawBody.status });
  }

  const parsed = schema.safeParse(rawBody.data);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Please check your feedback message.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const session = await getSession().catch(() => null);
  const senderEmail = (parsed.data.email || session?.email || "").replace(/[\r\n]/g, "").trim();
  const senderName = (session?.name || "Visitor").replace(/[\r\n]/g, "").trim();
  const message = parsed.data.message;

  const toEmail = getEnv("FEEDBACK_TO_EMAIL");
  const resendKey = getEnv("RESEND_API_KEY");
  const fromEmail = getEnv("RESEND_FROM_EMAIL") ?? "Coron Feedback <onboarding@resend.dev>";

  if (!toEmail) {
    return NextResponse.json(
      { error: "Feedback email is not configured yet. Add FEEDBACK_TO_EMAIL in environment settings." },
      { status: 503 },
    );
  }

  if (!resendKey) {
    return NextResponse.json(
      {
        error: "Direct mail sending is not configured yet—use your email app instead.",
        mailtoUrl: buildMailtoUrl(toEmail, senderEmail, message),
      },
      { status: 503 },
    );
  }

  const safeName = escapeHtml(senderName);
  const safeEmail = senderEmail ? escapeHtml(senderEmail) : "Not provided";
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        ...(senderEmail ? { reply_to: senderEmail } : {}),
        subject: `Coron feedback from ${senderName}`,
        html: `
          <div style="font-family:Arial,sans-serif;background:#0a0a0c;color:#f4f3ee;padding:28px;border-radius:14px;max-width:560px;margin:0 auto;border:1px solid rgba(244,243,238,0.1);">
            <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#d4a853;">Coron Feedback</p>
            <h2 style="margin:0 0 18px;font-size:20px;color:#f4f3ee;">New message from ${safeName}</h2>
            <p style="margin:0 0 16px;font-size:13px;color:#9b9992;">Reply email: <strong style="color:#f4f3ee;">${safeEmail}</strong></p>
            <div style="background:#111115;border:1px solid rgba(244,243,238,0.08);border-radius:10px;padding:16px;font-size:14px;line-height:1.6;color:#f4f3ee;">
              ${safeMessage}
            </div>
          </div>
        `,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("[feedback] Resend error:", res.status, errText.slice(0, 200));
      return NextResponse.json(
        {
          error: "Couldn't send directly right now—you can still send via your email app.",
          mailtoUrl: buildMailtoUrl(toEmail, senderEmail, message),
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[feedback] unexpected:", err);
    return NextResponse.json(
      {
        error: "Couldn't send directly right now—you can still send via your email app.",
        mailtoUrl: buildMailtoUrl(toEmail, senderEmail, message),
      },
      { status: 502 },
    );
  }
}
