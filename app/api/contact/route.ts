import { NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "ulasch_uzun@hotmail.com";
const FROM_EMAIL = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";

// Length caps: generous for a real message, small enough that a bot cannot mail a novel.
const LIMITS = { name: 100, email: 200, message: 5000 } as const;

// A person needs more than a couple of seconds to fill in three fields.
const MIN_FILL_MS = 2500;

// Per IP, per server instance (best effort, like /api/ask): 5 messages per hour.
const WINDOW_MS = 60 * 60 * 1000;
const PER_WINDOW = 5;
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > PER_WINDOW;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const message = String(body?.message ?? "").trim();
    const honeypot = String(body?.website ?? "");
    const startedAt = Number(body?.startedAt ?? 0);

    // Bots: a hidden field a person never sees was filled in, or the form was sent
    // impossibly fast. Answer "ok" so the bot learns nothing, and send nothing.
    if (honeypot || !startedAt || Date.now() - startedAt < MIN_FILL_MS) {
      return NextResponse.json({ ok: true });
    }

    if (!name || !email || !message) {
      return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
    }
    if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message) {
      return NextResponse.json({ ok: false, error: "too_long" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 });
    }

    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
    if (limited(ip)) {
      // The form then offers the visitor's own mail app instead.
      return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      // No API key configured: surface a clear error so the client falls back to mailto.
      return NextResponse.json({ ok: false, error: "resend_not_configured" }, { status: 503 });
    }

    const resend = new Resend(apiKey);

    const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ");
    const subject = `Portfolio message from ${oneLine(name)}`;
    const text = `${message}\n\n—\n${name}\n${email}`;
    const html = `
      <div style="font-family:system-ui,-apple-system,sans-serif;color:#111;padding:24px">
        <h2 style="margin:0 0 12px;font-size:18px">New portfolio message</h2>
        <p style="white-space:pre-wrap;line-height:1.6;font-size:15px;margin:0 0 24px">${escapeHtml(message)}</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0"/>
        <p style="margin:0;font-size:14px"><strong>From:</strong> ${escapeHtml(name)}</p>
        <p style="margin:0;font-size:14px"><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
      </div>
    `;

    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      replyTo: email,
      subject,
      text,
      html,
    });

    if (result.error) {
      console.error("contact: resend error", result.error.message);
      return NextResponse.json({ ok: false, error: "send_failed" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    // Details go to the server log only, never to the visitor.
    console.error("contact: server error", err);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
