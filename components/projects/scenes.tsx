"use client";

import Link from "next/link";
import { useInView } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import type { Project } from "@/lib/projects";
import { useReducedAfterMount } from "@/lib/useReducedAfterMount";
import { LoopVideo } from "./LoopVideo";
import bugs from "./carBugs.json";
import pages from "./ragPages.json";
import rul from "./rulCurve.json";

/**
 * One full-width scene per featured project: a single large result and something to try.
 * Everything in them is recorded data: carBugs.json from car-assistant-eval/results.csv,
 * ragPages.json from rag-project/eval, rulCurve.json from the turbofan model.
 */
type P = { project: Project; locale: Locale };

const OPEN = { en: "View project", tr: "Projeyi aç", de: "Projekt ansehen" };

function Name({ project, locale }: P) {
  const [name, sub] = project.titles[locale].split(" — ");
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
        <Link href={`/projects/${project.slug}`} className="hover:underline hover:decoration-2 hover:underline-offset-4">{name}</Link>
      </h2>
      {sub && <p className="mt-1 opacity-75">{sub}</p>}
    </div>
  );
}

function Open({ project, locale }: P) {
  return (
    <Link href={`/projects/${project.slug}`} className="group/open inline-flex w-fit items-center gap-2 py-2 font-medium">
      <span className="border-b border-current pb-0.5">{OPEN[locale]}</span>
      <span aria-hidden className="transition-transform group-hover/open:translate-x-1">→</span>
    </Link>
  );
}

const Big = ({ children }: { children: ReactNode }) => (
  <p className="font-display text-[clamp(4rem,11vw,9.5rem)] font-semibold leading-[0.88] tracking-[-0.045em] tabular-nums whitespace-nowrap">{children}</p>
);

/** Two or three choices, one active. */
function Choice({ labels, value, onChange, label }: { labels: string[]; value: number; onChange: (i: number) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full rounded-full border p-1" style={{ borderColor: "color-mix(in srgb, currentColor 25%, transparent)" }}>
      {labels.map((l, i) => (
        <button
          key={l}
          onClick={() => onChange(i)}
          aria-pressed={value === i}
          className="rounded-full px-3.5 py-2 text-sm font-medium transition-colors sm:px-5"
          style={value === i ? { background: "var(--on)", color: "var(--on-ink)" } : undefined}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

/* ── Drone: the model running on real footage ─────────────────────────────── */
function Ariel({ project, locale }: P) {
  const text = {
    en: "mAP@0.5 at finding people, bicycles and vehicles in drone video from 3–9 metres. Team of 4; I worked on the data.",
    tr: "mAP@0.5: 3–9 metreden çekilen drone videosunda insan, bisiklet ve araç tespiti. 4 kişilik ekip; ben veri tarafındaydım.",
    de: "mAP@0.5 beim Erkennen von Menschen, Fahrrädern und Fahrzeugen in Drohnenvideos aus 3–9 Metern Höhe. 4er-Team; ich habe an den Daten gearbeitet.",
  }[locale];
  return (
    <section className="relative isolate flex items-end overflow-hidden bg-[#12130a] text-white md:min-h-[max(34rem,calc(100svh-21rem))]">
      {/* phones: video above the text; wider screens: behind it, with the detected people to the right */}
      <LoopVideo src="/projects/ariel/loop.mp4" poster="/projects/ariel/loop.jpg" className="absolute inset-x-0 top-0 -z-20 h-[19rem] w-full object-cover object-[66%_50%] md:h-full md:object-center" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[19.1rem] bg-[linear-gradient(to_top,#12130a_0%,transparent_38%)] md:h-full md:bg-[linear-gradient(to_right,rgba(18,19,10,.94)_0%,rgba(18,19,10,.8)_28%,transparent_58%)]" />
      <div className="container-page w-full pb-12 pt-[16.5rem] md:py-14">
        <div className="max-w-sm space-y-4">
          <Big>{locale === "tr" ? "%91,8" : locale === "de" ? "91,8 %" : "91.8%"}</Big>
          <Name project={project} locale={locale} />
          <p className="leading-relaxed">{text}</p>
          <Open project={project} locale={locale} />
        </div>
      </div>
    </section>
  );
}

/* ── Car assistant: what was said, what the car heard ─────────────────────── */
const FIRST = bugs.findIndex((b) => b.said.includes("Regensburg"));

function Car({ project, locale }: P) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { amount: 0.3 });
  const reduce = useReducedAfterMount();
  const [level, setLevel] = useState(2);
  const [at, setAt] = useState(FIRST);
  const [auto, setAuto] = useState(true);
  const c = {
    en: { levels: ["Clean text", "Simulated errors", "Noisy speech"], of: "of 20", said: "The driver says", heard: "The car hears", ok: "Test passes: this bug stays hidden", bad: "Test fails: bug found", pick: "Command", how: "How the command is tested", text: "The same 20 bugs, tested three ways. Cheap text tests miss almost all of them. The speech is synthesised, with noise added." },
    tr: { levels: ["Temiz metin", "Taklit hatalar", "Gürültülü ses"], of: "/ 20", said: "Sürücü diyor ki", heard: "Araba duyuyor ki", ok: "Test geçiyor: hata gizli kalıyor", bad: "Test kalıyor: hata bulundu", pick: "Komut", how: "Komut nasıl test ediliyor", text: "Aynı 20 hata, üç farklı test. Ucuz metin testleri neredeyse hepsini kaçırıyor. Ses sentetik, üzerine gürültü eklendi." },
    de: { levels: ["Reiner Text", "Simulierte Fehler", "Verrauschte Sprache"], of: "von 20", said: "Die Person am Steuer sagt", heard: "Das Auto hört", ok: "Test besteht: Der Fehler bleibt verborgen", bad: "Test schlägt fehl: Fehler gefunden", pick: "Befehl", how: "Wie der Befehl getestet wird", text: "Dieselben 20 Fehler, auf drei Arten getestet. Günstige Texttests übersehen fast alle. Die Sprache ist synthetisch, mit zugemischtem Rauschen." },
  }[locale];

  // walks through the commands until the visitor picks one
  useEffect(() => {
    if (!auto || !seen || reduce) return;
    const id = setInterval(() => setAt((i) => (i + 1) % bugs.length), 3200);
    return () => clearInterval(id);
  }, [auto, seen, reduce]);

  const bug = bugs[at];
  const failed = bug.failed[level];
  return (
    <section
      ref={ref}
      className="bg-[#1b1038] py-16 text-[#f3edff] md:py-28"
      style={{ "--on": "#ffc24b", "--on-ink": "#1b1038" } as React.CSSProperties}
    >
      <div className="container-page grid gap-x-16 gap-y-10 lg:grid-cols-[1.25fr_1fr] lg:items-center">
        <div className="min-w-0">
          <p className="opacity-75">{c.said}</p>
          <p className="mb-5 mt-1 min-h-[2.8em] text-xl font-medium leading-snug md:min-h-[1.5em] md:text-2xl" lang="en">“{bug.said}”</p>
          <p className="opacity-75">{c.heard}</p>
          <div className="min-h-[9.5rem] md:min-h-[17rem]">
          <p
            key={`${at}-${level}`}
            lang="en"
            className="scene-swap mt-2 font-display text-[clamp(1.9rem,4.4vw,3.6rem)] font-semibold leading-[1.04] tracking-[-0.03em]"
            style={{ color: failed ? "var(--on)" : undefined }}
          >
            “{bug.heard[level]}”
          </p>
          <p className="mt-4 text-sm font-medium">{failed ? c.bad : c.ok}</p>
          </div>
        </div>

        <div className="min-w-0 space-y-6">
          <Big>
            {bugs.filter((b) => b.failed[level]).length}
            <span className="ml-3 text-[0.34em] tracking-tight opacity-75">{c.of}</span>
          </Big>
          <div className="-ml-1 grid grid-cols-10">
            {bugs.map((b, i) => (
              <button
                key={b.id}
                aria-label={`${c.pick} ${i + 1}: ${b.said}`}
                aria-pressed={i === at}
                onClick={() => { setAuto(false); setAt(i); }}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") { setAuto(false); setAt(i); } }}
                className="p-1"
              >
                <span
                  className="block aspect-square rounded-md border transition-colors duration-300"
                  style={{
                    background: b.failed[level] ? "var(--on)" : "transparent",
                    borderColor: b.failed[level] ? "var(--on)" : "rgba(243,237,255,.4)",
                    outline: i === at ? "2px solid #f3edff" : undefined,
                    outlineOffset: 2,
                  }}
                />
              </button>
            ))}
          </div>
          <Choice label={c.how} labels={c.levels} value={level} onChange={setLevel} />
          <Name project={project} locale={locale} />
          <p className="max-w-md leading-relaxed opacity-90">{c.text}</p>
          <Open project={project} locale={locale} />
        </div>
      </div>
    </section>
  );
}

/* ── Turbofan: drag through the life of one engine ────────────────────────── */
const W = 1000, H = 360, TOP = 135;
const N = rul.pred.length;
const X = (i: number) => (i / (N - 1)) * W;
const Y = (v: number) => H - (v / TOP) * H;
const line = (ys: number[]) => ys.map((y, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(y).toFixed(1)}`).join("");
const PRED = line(rul.pred), TRUE = line(rul.true);
const START = Math.round(N * 0.82);

function Turbofan({ project, locale }: P) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.45 });
  const reduce = useReducedAfterMount();
  const [at, setAt] = useState(START);
  const touched = useRef(false);
  const c = {
    en: { left: "flights left, says the model", real: "Really left", drag: "Drag along the engine's life", flight: "Flight", text: `A jet engine the model never saw in training (test engine ${rul.unit}; values stop at ${rul.cap}). Across 100 test engines the error fell from 41.9 to 14.2 flights, and an agent drafts the maintenance ticket for a person to approve.` },
    tr: { left: "uçuş kaldı diyor model", real: "Gerçekte kalan", drag: "Motorun ömrü boyunca sürükle", flight: "Uçuş", text: `Modelin eğitimde hiç görmediği bir jet motoru (test motoru ${rul.unit}; değerler en fazla ${rul.cap}). 100 test motorunda hata 41,9'dan 14,2 uçuşa düştü; bir ajan da bakım kaydını insan onayı için hazırlıyor.` },
    de: { left: "Flüge übrig, sagt das Modell", real: "Tatsächlich übrig", drag: "Durch das Triebwerksleben ziehen", flight: "Flug", text: `Ein Triebwerk, das das Modell im Training nie gesehen hat (Testtriebwerk ${rul.unit}; Werte enden bei ${rul.cap}). Über 100 Testtriebwerke sank der Fehler von 41,9 auf 14,2 Flüge, und ein Agent entwirft das Wartungsticket zur Freigabe durch einen Menschen.` },
  }[locale];

  // runs once from the first flight to a point where the engine is clearly wearing out
  useEffect(() => {
    if (!seen || reduce) return;
    let id = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      if (touched.current) return;
      const p = Math.min(1, (now - t0) / 2400);
      setAt(Math.round((1 - Math.pow(1 - p, 2)) * START));
      if (p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [seen, reduce]);

  const pred = Math.round(rul.pred[at]), real = Math.round(rul.true[at]);
  return (
    <section ref={ref} className="py-16 md:py-28">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <div>
            <Big><span style={{ color: "var(--accent)" }}>{pred}</span></Big>
            <p className="mt-3 text-lg">{c.left}</p>
          </div>
          <p className="text-muted">
            {c.real}: <span className="font-semibold tabular-nums text-[var(--fg)]">{real}</span>
          </p>
        </div>

        <div className="relative mt-8">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden className="block h-56 w-full overflow-visible md:h-80">
            <defs>
              <clipPath id="rul-past"><rect x="0" y="-20" width={X(at)} height={H + 40} /></clipPath>
            </defs>
            <line x1="0" x2={W} y1={H} y2={H} stroke="var(--border-strong)" vectorEffect="non-scaling-stroke" />
            <path d={TRUE} fill="none" stroke="var(--fg-faint)" strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
            <path d={PRED} fill="none" stroke="var(--accent)" strokeOpacity=".22" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <g clipPath="url(#rul-past)">
              <path d={`${PRED}L${W} ${H}L0 ${H}Z`} fill="var(--accent)" fillOpacity=".09" />
              <path d={PRED} fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </g>
            <line x1={X(at)} x2={X(at)} y1="0" y2={H} stroke="var(--fg)" vectorEffect="non-scaling-stroke" />
          </svg>
          <span
            aria-hidden
            className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[var(--bg)] bg-[var(--accent)] shadow-md"
            style={{ left: `${(at / (N - 1)) * 100}%`, top: `${(Y(rul.pred[at]) / H) * 100}%` }}
          />
          <input
            type="range" min={0} max={N - 1} value={at}
            onChange={(e) => { touched.current = true; setAt(Number(e.target.value)); }}
            aria-label={c.drag}
            aria-valuetext={`${c.flight} ${at + 1}: ${pred} ${c.left}. ${c.real}: ${real}`}
            className="scene-range absolute inset-0 h-full w-full"
          />
        </div>
        <div className="mt-3 flex justify-between text-sm text-muted">
          <span>{c.drag} ↔</span>
          <span className="tabular-nums">{c.flight} {at + 1}</span>
        </div>

        <div className="mt-10 grid gap-x-16 gap-y-4 md:grid-cols-2">
          <Name project={project} locale={locale} />
          <div className="max-w-xl space-y-3">
            <p className="leading-relaxed text-muted">{c.text}</p>
            <Open project={project} locale={locale} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── RAG: twenty questions, with and without the reranker ─────────────────── */
function Rag({ project, locale }: P) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const [on, setOn] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  const touched = useRef(false);
  const c = {
    en: { of: "of 20", labels: ["Search only", "With reranker"], how: "Search method", text: "Questions where the right page is in the top 5 results. A second model that rereads the candidates doubles it. Answers cite the page, or say \"I don't know\".", hint: "Each page is a question. Pick one to read it.", hit: "Right page found", miss: "Right page missed", q: "Question" },
    tr: { of: "/ 20", labels: ["Sadece arama", "Reranker ile"], how: "Arama yöntemi", text: "Doğru sayfanın ilk 5 sonuçta olduğu sorular. Adayları yeniden okuyan ikinci bir model bunu ikiye katlıyor. Cevaplar sayfayı kaynak gösteriyor ya da \"bilmiyorum\" diyor.", hint: "Her sayfa bir soru. Okumak için birini seç.", hit: "Doğru sayfa bulundu", miss: "Doğru sayfa kaçırıldı", q: "Soru" },
    de: { of: "von 20", labels: ["Nur Suche", "Mit Reranker"], how: "Suchmethode", text: "Fragen, bei denen die richtige Seite in den Top 5 steht. Ein zweites Modell, das die Kandidaten noch einmal liest, verdoppelt das. Antworten nennen die Seite oder sagen „Ich weiß es nicht“.", hint: "Jede Seite ist eine Frage. Zum Lesen eine auswählen.", hit: "Richtige Seite gefunden", miss: "Richtige Seite verpasst", q: "Frage" },
  }[locale];

  // shows the "before" first, then switches the reranker on
  useEffect(() => {
    if (!seen) return;
    const id = setTimeout(() => { if (!touched.current) setOn(1); }, 1400);
    return () => clearTimeout(id);
  }, [seen]);

  const picked = at === null ? null : pages[at];
  return (
    <section ref={ref} className="bg-[#0f5c4d] py-16 text-[#effaf5] md:py-28" style={{ "--on": "#effaf5", "--on-ink": "#0f5c4d" } as React.CSSProperties}>
      <div className="container-page grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.25fr] lg:items-center">
        <div className="min-w-0 space-y-6">
          <Big>
            {pages.filter((p) => p.found[on]).length}
            <span className="ml-3 text-[0.34em] tracking-tight opacity-80">{c.of}</span>
          </Big>
          <Choice label={c.how} labels={c.labels} value={on} onChange={(i) => { touched.current = true; setOn(i); }} />
          <Name project={project} locale={locale} />
          <p className="max-w-md leading-relaxed">{c.text}</p>
          <Open project={project} locale={locale} />
        </div>
        <div className="min-w-0">
          <div className="-m-1 grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-7 xl:grid-cols-10">
            {pages.map((p, i) => {
              const hit = p.found[on];
              return (
                <button
                  key={p.q}
                  aria-label={`${c.q} ${i + 1}: ${p.q} ${hit ? c.hit : c.miss}`}
                  aria-pressed={i === at}
                  onClick={() => setAt(i)}
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") setAt(i); }}
                  className="p-1 sm:p-1.5"
                >
                  <span
                    className="flex aspect-[5/7] flex-col gap-[9%] rounded-[4px] border p-[16%] transition-all duration-500"
                    style={{
                      transitionDelay: `${i * 18}ms`,
                      background: hit ? "#effaf5" : "transparent",
                      borderColor: hit ? "#effaf5" : "rgba(239,250,245,.45)",
                      outline: i === at ? "2px solid #effaf5" : undefined,
                      outlineOffset: 2,
                    }}
                  >
                    {[100, 82, 94, 60].map((w) => (
                      <i key={w} className="block h-[2px]" style={{ width: `${w}%`, background: hit ? "#0f5c4d" : "rgba(239,250,245,.45)" }} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-6 min-h-[7rem]">
            {picked ? (
              <>
                <p lang="en" className="text-lg font-medium leading-snug">“{picked.q}”</p>
                <p className="mt-2 text-sm">{picked.found[on] ? c.hit : c.miss}</p>
              </>
            ) : (
              <p className="text-sm">{c.hint}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export const SCENES: Record<string, (p: P) => JSX.Element> = {
  ariel: Ariel,
  "car-assistant-eval": Car,
  "predictive-maintenance": Turbofan,
  "medical-ai-paper-qa": Rag,
};
