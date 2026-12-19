import { NextResponse } from "next/server";
import { Resend } from "resend";
import { normaliseCompany } from "@/lib/visitLink";

export const runtime = "nodejs";

const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "ulasch_uzun@hotmail.com";
const FROM_EMAIL = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";

const BOTS = /bot|crawl|spider|preview|scan|headless|facebookexternalhit|whatsapp|slack|telegram|curl|wget|python/i;

function place(req: Request): string {
  const code = req.headers.get("x-vercel-ip-country") ?? "";
  let city = "";
  try {
    city = decodeURIComponent(req.headers.get("x-vercel-ip-city") ?? "");
  } catch {}
  let country = code;
  try {
    if (code) country = new Intl.DisplayNames(["tr"], { type: "region" }).of(code) ?? code;
  } catch {}
  return [city, country].filter(Boolean).join(", ") || "bilinmiyor";
}

// Every opening sends an email, on purpose: no repeat filter and no daily cap.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const company = normaliseCompany(body?.company);
  if (!company) return NextResponse.json({ ok: false }, { status: 400 });

  const ua = req.headers.get("user-agent") ?? "";
  const apiKey = process.env.RESEND_API_KEY;
  if (!ua || BOTS.test(ua) || !apiKey) {
    return NextResponse.json({ ok: true });
  }

  const when = new Date().toLocaleString("tr-TR", {
    timeZone: "Europe/Berlin",
    dateStyle: "long",
    timeStyle: "short",
  });
  const device = /mobile|android|iphone/i.test(ua) ? "Telefon" : "Bilgisayar";

  try {
    const result = await new Resend(apiKey).emails.send({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      subject: `Portfolyo linkin açıldı: ${company}`,
      text: [
        `Link: /r/${company}`,
        `Zaman: ${when} (Almanya saati)`,
        `Yaklaşık konum: ${place(req)}`,
        `Cihaz: ${device}`,
        "",
        "Konum internet bağlantısından tahmin edilir ve yanlış olabilir. Linki açan kişi şirketten olmayabilir.",
      ].join("\n"),
    });
    if (result.error) console.error("visit: resend error", result.error.message);
  } catch (err) {
    console.error("visit: send failed", err);
  }
  return NextResponse.json({ ok: true });
}
