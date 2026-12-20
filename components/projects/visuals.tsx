"use client";

import { motion } from "framer-motion";
import CoverImage from "@/components/CoverImage";
import type { Locale } from "@/lib/i18n";
import rul from "./rulCurve.json";

/**
 * One moving picture per featured project. Each draws a real result of that project
 * (same numbers as its page), not decoration. `on` starts the animation.
 */
type V = { on: boolean; locale: Locale };
const ease = [0.22, 1, 0.36, 1] as const;
const dec = (s: string, l: Locale) => (l === "en" ? s : s.replace(".", ","));

function Frame({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col justify-center gap-5 p-6 md:p-9">
      {children}
      <p className="text-xs leading-relaxed text-muted">{caption}</p>
    </div>
  );
}

/* Aerial detection: a real model output */
function Ariel({ on, locale }: V) {
  return (
    <div className="relative h-full overflow-hidden">
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ scale: on ? 1 : 1.18 }}
        transition={{ duration: 1.6, ease }}
      >
        <CoverImage
          src="/projects/ariel/cover.jpg"
          alt="Project Ariel: a person detected from a drone"
          fill
          priority
          sizes="(min-width: 1024px) 600px, 100vw"
          className="h-full w-full object-cover"
        />
      </motion.div>
      <p className="absolute bottom-4 left-4 right-4 w-fit rounded-lg bg-black/70 px-3 py-1.5 text-xs text-white">
        {{ en: "Model output on a drone frame", tr: "Drone karesinde model çıktısı", de: "Modellausgabe auf einem Drohnenbild" }[locale]}
      </p>
    </div>
  );
}

/* Turbofan: predicted against true remaining life of one held-out engine */
const W = 520, H = 270;
const path = (ys: number[]) =>
  ys.map((y, i) => `${i ? "L" : "M"}${((i / (ys.length - 1)) * W).toFixed(1)} ${(H - (y / 135) * H).toFixed(1)}`).join("");
const PRED = path(rul.pred), TRUE = path(rul.true);

function Turbofan({ on, locale }: V) {
  const c = {
    en: { t: "true", p: "predicted", cap: `Remaining flights of test engine ${rul.unit}, which the model never saw in training (capped at ${rul.cap}).`, y: "cycles left", x: "flight cycles →" },
    tr: { t: "gerçek", p: "tahmin", cap: `Modelin eğitimde hiç görmediği ${rul.unit} numaralı test motorunun kalan uçuş ömrü (üst sınır ${rul.cap}).`, y: "kalan döngü", x: "uçuş döngüsü →" },
    de: { t: "tatsächlich", p: "Vorhersage", cap: `Restlebensdauer von Testtriebwerk ${rul.unit}, das im Training nie vorkam (begrenzt auf ${rul.cap}).`, y: "verbleibende Zyklen", x: "Flugzyklen →" },
  }[locale];
  return (
    <Frame caption={c.cap}>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-2"><i className="h-0.5 w-5 bg-[var(--accent-2)]" />{c.p}</span>
        <span className="flex items-center gap-2"><i className="w-5 border-t-2 border-dashed border-[var(--fg-faint)]" />{c.t}</span>
      </div>
      <svg viewBox={`0 -6 ${W} ${H + 12}`} className="w-full overflow-visible" role="img" aria-label={c.cap}>
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1="0" x2={W} y1={H - (v / 135) * H} y2={H - (v / 135) * H} stroke="var(--border-strong)" />
            <text x="0" y={H - (v / 135) * H - 5} fontSize="12" fill="var(--fg-faint)">{v === 100 ? `100 ${c.y}` : v}</text>
          </g>
        ))}
        <path d={TRUE} fill="none" stroke="var(--fg-faint)" strokeWidth="2" strokeDasharray="5 5" />
        <motion.path
          d={PRED} fill="none" stroke="var(--accent-2)" strokeWidth="3" strokeLinejoin="round"
          initial={false} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: on ? 2.2 : 0, ease: "easeInOut" }}
        />
      </svg>
      <p className="-mt-3 text-right text-xs text-faint">{c.x}</p>
    </Frame>
  );
}

/* Car assistant: 20 real bugs, one of them visible to text-only tests */
function Car({ on, locale }: V) {
  const c = {
    en: "Each square is a real bug. Tests on clean text find only the lit one; the other 19 need audio.",
    tr: "Her kare gerçek bir hata. Temiz metinle yapılan testler yalnızca yanan kareyi buluyor; diğer 19'u için ses gerekiyor.",
    de: "Jedes Quadrat ist ein echter Fehler. Tests mit sauberem Text finden nur das leuchtende; die anderen 19 brauchen Audio.",
  }[locale];
  return (
    <Frame caption={c}>
      <div className="grid grid-cols-5 gap-2.5 md:gap-3" role="img" aria-label={c}>
        {Array.from({ length: 20 }, (_, i) => {
          const lit = i === 7;
          return (
            <motion.span
              key={i}
              className="aspect-[4/3] rounded-lg border"
              initial={false}
              animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.7 }}
              transition={{ duration: 0.4, delay: on ? (lit ? 1.1 : i * 0.035) : 0, ease }}
              style={{
                borderColor: lit ? "var(--accent-2)" : "var(--border-strong)",
                background: lit ? "var(--accent-2)" : "var(--bg)",
                boxShadow: lit ? "0 0 36px color-mix(in srgb, var(--accent-2) 55%, transparent)" : undefined,
              }}
            />
          );
        })}
      </div>
    </Frame>
  );
}

/* RAG: how often the right page is in the top 5 */
function Rag({ on, locale }: V) {
  const c = {
    en: { a: "Search only", b: "With reranker", cap: "Share of questions where the right page is among the top 5 results." },
    tr: { a: "Sadece arama", b: "Reranker ile", cap: "Doğru sayfanın ilk 5 sonuçta olduğu soruların oranı." },
    de: { a: "Nur Suche", b: "Mit Reranker", cap: "Anteil der Fragen, bei denen die richtige Seite in den Top 5 steht." },
  }[locale];
  return (
    <Frame caption={c.cap}>
      {[{ l: c.a, v: 0.45, s: "0.45", col: "var(--fg-faint)" }, { l: c.b, v: 0.9, s: "0.90", col: "var(--accent-2)" }].map((r, i) => (
        <div key={r.l}>
          <div className="mb-2 flex items-baseline justify-between text-sm">
            <span className="text-muted">{r.l}</span>
            <span className="num text-2xl font-semibold">{dec(r.s, locale)}</span>
          </div>
          <div className="h-12 overflow-hidden rounded-lg border border-default bg-[var(--bg)]">
            <motion.div
              className="h-full origin-left"
              style={{ background: r.col, width: `${r.v * 100}%` }}
              initial={false}
              animate={{ scaleX: on ? 1 : 0 }}
              transition={{ duration: on ? 1.1 : 0, delay: on ? i * 0.45 : 0, ease }}
            />
          </div>
        </div>
      ))}
    </Frame>
  );
}

export const VISUALS: Record<string, (p: V) => JSX.Element> = {
  ariel: Ariel,
  "predictive-maintenance": Turbofan,
  "car-assistant-eval": Car,
  "medical-ai-paper-qa": Rag,
};
