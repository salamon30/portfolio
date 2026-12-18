"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useT, type Locale } from "@/lib/i18n";
import { PROFILE_AVATAR } from "@/lib/media";

/**
 * The hero's proof: a terminal that "runs" the evaluation of each project and prints the measured
 * result. Every number is the one on the project's page, and every line links there.
 */

type Line = { cmd: string; out: string; note: Record<Locale, string>; href: string };

const LINES: Line[] = [
  { cmd: "eval turbofan-rul", out: "RMSE 41.9 → 14.2 cycles", href: "/projects/predictive-maintenance",
    note: { en: "unseen engines", tr: "görülmemiş motorlar", de: "ungesehene Triebwerke" } },
  { cmd: "eval medical-rag", out: "right page 0.45 → 0.90", href: "/projects/medical-ai-paper-qa",
    note: { en: "held-out questions", tr: "ayrılmış test soruları", de: "Held-out-Fragen" } },
  { cmd: "eval ppe-helmet", out: "mAP@50 94.9% · 103 FPS", href: "/projects/helmet-detection",
    note: { en: "deployed", tr: "canlıda", de: "deployt" } },
  { cmd: "eval aerial-detect", out: "mAP@0.5 91.8% · 4.2 ms", href: "/projects/ariel",
    note: { en: "with Fraunhofer IVI", tr: "Fraunhofer IVI ile", de: "mit Fraunhofer IVI" } },
  { cmd: "eval car-assistant", out: "270 runs · 3 test levels", href: "/projects/car-assistant-eval",
    note: { en: "speech + cabin noise", tr: "konuşma + kabin gürültüsü", de: "Sprache + Kabinenlärm" } },
  { cmd: "eval flight-alerts", out: "60 → 3 alerts · 62 tests", href: "/projects/flight-deal-alert",
    note: { en: "18k routes / hour", tr: "saatte 18 bin rota", de: "18 Tsd. Routen / Stunde" } },
];

const COPY: Record<Locale, { footer: string; label: string }> = {
  en: { footer: "Every number links to the test behind it.", label: "Evaluation log of my projects" },
  tr: { footer: "Her sayı, arkasındaki teste bağlanıyor.", label: "Projelerimin değerlendirme kaydı" },
  de: { footer: "Jede Zahl verlinkt den Test dahinter.", label: "Evaluationsprotokoll meiner Projekte" },
};

const TYPE_MS = 28;
const RESULT_MS = 380;

export default function ProofLog() {
  const { locale } = useT();
  const copy = COPY[locale] ?? COPY.en;
  const reduce = useReducedMotion();
  // line being typed, and how many characters of its command are shown.
  // Starts at 1: the first result is already printed in the server HTML, so it is
  // painted immediately (it is the largest text on a phone's first screen).
  const [line, setLine] = useState(reduce ? LINES.length : 1);
  const [chars, setChars] = useState(0);
  const [result, setResult] = useState(false);

  useEffect(() => {
    if (reduce) { setLine(LINES.length); return; }
    if (line >= LINES.length) return;
    const cmd = LINES[line].cmd;
    if (chars < cmd.length) {
      const id = setTimeout(() => setChars((c) => c + 1), TYPE_MS + (line === 1 && chars === 0 ? 900 : 0));
      return () => clearTimeout(id);
    }
    if (!result) {
      const id = setTimeout(() => setResult(true), RESULT_MS);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => { setLine((l) => l + 1); setChars(0); setResult(false); }, 260);
    return () => clearTimeout(id);
  }, [line, chars, result, reduce]);

  const done = line >= LINES.length;

  return (
    <figure
      aria-label={copy.label}
      className="relative overflow-hidden rounded-2xl border border-white/10 text-left shadow-[0_30px_80px_-30px_rgba(15,23,42,.55)]"
      style={{ background: "linear-gradient(180deg, #0f1722 0%, #080c13 100%)" }}
    >
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <div className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <span className="font-mono text-[11.5px] text-slate-400">recep@thd: ~/evals</span>
        {PROFILE_AVATAR && (
          <span className="relative ml-auto h-7 w-7 shrink-0">
            <span className="block h-7 w-7 overflow-hidden rounded-full ring-1 ring-white/20">
              <Image src={PROFILE_AVATAR} alt="Recep Ulaş Uzun" width={28} height={28} className="h-full w-full object-cover" />
            </span>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0f1722] bg-emerald-500" />
          </span>
        )}
      </div>

      <ol className="min-h-[318px] space-y-2.5 px-4 py-4 font-mono text-[12.5px] leading-snug sm:text-[13px]">
        {LINES.map((l, i) => {
          if (i > line) return null;
          const typing = i === line;
          const showResult = i < line || (typing && result);
          return (
            <li key={l.cmd}>
              <Link href={l.href} className="group -mx-2 block rounded-md px-2 py-0.5 transition-colors hover:bg-white/[0.05]" tabIndex={showResult ? 0 : -1}>
                <span className="text-slate-500">$ </span>
                <span className="text-slate-200">{typing ? l.cmd.slice(0, chars) : l.cmd}</span>
                {typing && !result && <Caret />}
                {showResult && (
                  <span className="mt-0.5 flex flex-wrap items-baseline gap-x-2 pl-3.5 animate-[fadeIn_.35s_ease-out]">
                    <span className="text-emerald-400">✓</span>
                    <span className="font-semibold text-white">{l.out}</span>
                    <span className="text-slate-500">· {l.note[locale] ?? l.note.en}</span>
                    <span aria-hidden className="text-sky-400 opacity-0 transition-opacity group-hover:opacity-100">→</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
        {done && (
          <li>
            <span className="text-slate-500">$ </span>
            <Caret />
          </li>
        )}
      </ol>

      <figcaption className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-2.5 font-mono text-[11px] text-slate-400">
        <span>{copy.footer}</span>
        <span className="tabular-nums text-emerald-400">{Math.min(done ? LINES.length : line, LINES.length)}/{LINES.length} ✓</span>
      </figcaption>
    </figure>
  );
}

function Caret() {
  return <span aria-hidden className="ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.15em] animate-[blink_1s_steps(2,start)_infinite] bg-slate-200" />;
}
