import { ImageResponse } from "next/og";

/** Link preview (LinkedIn, WhatsApp, X): the hero line, the ruler, and three measured results. */

export const runtime = "edge";
export const alt = "Recep Ulaş Uzun — Building AI that works, and proving it does.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PROOF = [
  ["Turbofan RUL error", "41.9 → 14.2"],
  ["Helmet detection", "94.9% mAP@50"],
  ["Medical RAG: right page found", "0.45 → 0.90"],
];

export default async function OG() {
  const ticks = Array.from({ length: 41 }, (_, i) => i);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0a0a0a",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          backgroundImage:
            "radial-gradient(circle at 18% 8%, rgba(55,138,221,0.22), transparent 45%), radial-gradient(circle at 88% 92%, rgba(139,92,246,0.16), transparent 42%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 52, height: 52, borderRadius: 14, background: "#111",
                border: "1px solid rgba(255,255,255,0.15)", display: "flex",
                alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 800,
              }}
            >
              R
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 26, fontWeight: 600 }}>Recep Ulaş Uzun</div>
              <div style={{ display: "flex", fontSize: 19, color: "#9ca3af" }}>Computer Vision &amp; LLM Engineer · Bavaria</div>
            </div>
          </div>
          <div
            style={{
              display: "flex", fontSize: 18, color: "#34d399", border: "1px solid rgba(52,211,153,0.4)",
              borderRadius: 999, padding: "8px 18px",
            }}
          >
            <div style={{ display: "flex", width: 10, height: 10, borderRadius: 999, background: "#34d399", marginRight: 10, marginTop: 6 }} />
            Seeking Werkstudent
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 82, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.02 }}>
            <span>Building AI that works,</span>
            <span style={{ color: "#378ADD" }}>and proving it does.</span>
          </div>
          {/* the measuring ruler from the site's hero */}
          <div style={{ display: "flex", alignItems: "flex-start", marginTop: 18, width: 760, height: 22, borderTop: "2px solid rgba(55,138,221,0.85)" }}>
            {ticks.map((i) => (
              <div
                key={i}
                style={{
                  display: "flex", width: 2, height: i % 10 === 0 ? 20 : i % 5 === 0 ? 13 : 7,
                  background: "rgba(55,138,221,0.85)", marginRight: i === 40 ? 0 : 16.6,
                }}
              />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 18 }}>
          {PROOF.map(([label, value]) => (
            <div
              key={label}
              style={{
                display: "flex", flexDirection: "column", flex: 1, padding: "16px 20px", borderRadius: 14,
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)",
              }}
            >
              <div style={{ display: "flex", fontSize: 30, fontWeight: 700, fontFamily: "monospace" }}>{value}</div>
              <div style={{ display: "flex", fontSize: 18, color: "#9ca3af", marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
