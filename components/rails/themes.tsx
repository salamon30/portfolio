import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { flightNo } from "@/components/projects/featured";

/** What moves in the empty side margins of each page. Left margin first, then the right one. */
export type Stop = { code: string; label?: string; /** shown instead of code once passed */ after?: string };
export type Theme = {
  shape: "straight" | "wave" | "bounce" | "track" | "sensors";
  icon?: ReactNode;
  /** Icon drawn without the round badge */
  bare?: boolean;
  /** Turn the icon along the line (icon points right) */
  turn?: boolean;
  left?: Stop[];
  right?: Stop[];
  /** Turn for the strip, where the line runs to the right */
  flat?: number;
  /** Caption under each line */
  foot?: [Stop, Stop];
};

const PLANE = (
  <path fill="var(--accent)" d="M15 0c0-1.4-1.6-2.2-3.4-2.2H5.2L-1.6-13h-3.2L-1.4-2.2h-6L-10.2-6h-2.4L-11 0l-1.6 6h2.4l2.8-3.8h6L-4.8 13h3.2L5.2 2.2h6.4C13.4 2.2 15 1.4 15 0Z" />
);
const TRAIN = (
  <g>
    <rect x="-11" y="-21" width="22" height="42" rx="8" fill="var(--accent)" />
    <rect x="-7" y="9" width="14" height="6" rx="2.5" fill="var(--bg)" />
    <rect x="-7" y="-14" width="14" height="4" rx="1.5" fill="var(--bg)" opacity="0.55" />
    <rect x="-7" y="-5" width="14" height="4" rx="1.5" fill="var(--bg)" opacity="0.55" />
  </g>
);
const BALL = (
  <g>
    <circle r="13" fill="#d7e84a" stroke="#93a11f" strokeWidth="1.2" />
    <path d="M-9.500-9C-3.500-4-3.500 4-9.500 9M9.500-9C3.500-4 3.500 4 9.500 9" fill="none" stroke="#fff" strokeWidth="2" />
  </g>
);
const LETTER = (
  <g fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round">
    <rect x="-11" y="-8" width="22" height="16" rx="2.500" />
    <path d="M-10.500-6.500 0 2 10.500-6.500" />
  </g>
);
const PENCIL = (
  <g transform="translate(0 -17)">
    <path d="M-5-20H5V6L0 17-5 6Z" fill="var(--accent)" />
    <path d="M-5 6H5L0 17Z" fill="#e9c79a" />
    <path d="M-1.800 13h3.600L0 17Z" fill="var(--fg)" />
    <rect x="-5" y="-24" width="10" height="5" rx="1.500" fill="var(--accent-3)" />
  </g>
);
const CHAT = (
  <path d="M-11-9h22v15H-2l-5 5V6h-4Z" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
);
const BULB = (
  <path d="M-4 5c0-3-3.500-4.500-3.500-8.500a7.500 7.500 0 0 1 15 0C7.500.5 4 2 4 5ZM-3.500 8.500h7M-2 12h4" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
);

const tr = (l: Locale, en: string, t: string, de: string) => ({ en, tr: t, de })[l];
const check = (n: number): Stop[] => Array.from({ length: n }, () => ({ code: "?", after: "✓" }));

/** `strip`: the slim version under the header, for screens without side margins. */
export function themeFor(path: string, l: Locale, strip = false): Theme | null {
  if (path === "/projects" && strip)
    return {
      shape: "wave", icon: PLANE,
      left: ["IST", "AMS", "BCN", "ATH"].map((code) => ({ code })),
      right: ["ZRH", "MUC", "ICN", "HND"].map((code) => ({ code })),
    };
  if (path === "/") {
    // real sensor drift of test engine 34 until failure, from the same data as the 3D engine
    const of = tr(l, "engine 34", "motor 34", "Triebwerk 34");
    return { shape: "sensors", foot: [{ code: "T50", label: of }, { code: "Ps30", label: of }] };
  }
  if (path === "/journey")
    // newest first, like the page
    return {
      shape: "track", icon: TRAIN, bare: true, flat: -90,
      left: [{ code: "2025", label: "THD" }, { code: "2025", label: "Vodafone" }, { code: "2024", label: "KPMG" }],
      right: [{ code: "2022", label: "Astay" }, { code: "2020", label: "Kadir Has" }, { code: "2014", label: tr(l, "Champion", "Şampiyon", "Meister") }],
    };
  if (path === "/travel")
    return {
      shape: "wave", icon: PLANE, turn: true,
      left: [{ code: "IST" }, { code: "FCO" }, { code: "BCN" }, { code: "AMS" }],
      right: [{ code: "VIE" }, { code: "ATH" }, { code: "ZRH" }, { code: "LIS" }],
    };
  if (path === "/think")
    return {
      shape: "straight", icon: BULB,
      left: [{ code: "01" }, { code: "02" }, { code: "03" }],
      right: [{ code: "04" }, { code: "05" }, { code: "✓" }],
    };
  if (path === "/now") return { shape: "bounce", icon: BALL, bare: true };
  if (path === "/contact")
    return {
      shape: "wave", icon: LETTER,
      left: [{ code: "R", label: "Regensburg" }, { code: "N", label: tr(l, "Nuremberg", "Nürnberg", "Nürnberg") }],
      right: [{ code: "ER", label: "Erlangen" }, { code: "M", label: tr(l, "Munich", "Münih", "München") }],
    };
  if (path.startsWith("/writing")) return { shape: "wave", icon: PENCIL, bare: true };
  if (path === "/assistant") return { shape: "straight", icon: CHAT, left: check(4), right: check(4) };
  if (path.startsWith("/projects/")) {
    const no = flightNo(path.split("/")[2] ?? "");
    return { shape: "wave", icon: PLANE, turn: true, left: [{ code: "IST" }], right: [{ code: no }] };
  }
  return null; // /projects has its own flight path; /portfolio is a printed document
}
