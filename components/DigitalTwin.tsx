"use client";

import { ink } from "@/lib/ink";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useT, type Locale } from "@/lib/i18n";
import type { EngineScene, ModuleNames, ViewPreset } from "@/components/twin/engineScene";

/**
 * Digital twin of NASA C-MAPSS test engine 34 (never seen in training). Every frame is one flight
 * cycle of real data exported by predictive-maintenance/scripts/export_twin.py: smoothed sensor
 * drift, the LightGBM remaining-life prediction, NASA's ground truth and SHAP per sensor.
 */

type Cycle = { cycle: number; pred: number; true: number; drift: Record<string, number>; shap: Record<string, number> };
type TwinData = {
  unit: number;
  rul_cap: number;
  fleet_average: number;
  sensors: Record<string, { description: string; unit: string }>;
  cycles: Cycle[];
};
type Priority = "low" | "medium" | "high" | "critical";

/** Same thresholds as pdm/tickets.py: priority is set by code, not by the LLM. */
function priorityFor(rul: number): Priority {
  if (rul <= 15) return "critical";
  if (rul <= 40) return "high";
  if (rul <= 80) return "medium";
  return "low";
}

const PRIORITY_STYLE: Record<Priority, { color: string; icon: string }> = {
  low: { color: "#10b981", icon: "●" },
  medium: { color: "#eab308", icon: "◆" },
  high: { color: "#f97316", icon: "▲" },
  critical: { color: "#ef4444", icon: "■" },
};

type Copy = {
  kicker: string; title: string; sub: string; hint: string; cycle: string; predicted: string; truth: string;
  cycles: string; priority: string; priorities: Record<Priority, string>; drivers: string; noDrivers: string;
  caveat: string; play: string; pause: string; replay: string; chartPred: string; chartTrue: string;
  chartAxis: string; scrub: string; agentTitle: string; steps: string[]; approve: string; reject: string;
  approved: string; rejected: string; legend: [string, string, string]; build: string; fallback: string; loading: string;
  explode: string; assemble: string; views: Record<ViewPreset, string>; spinPause: string; spinPlay: string;
  speed: string; reset: string; drag: string; modules: ModuleNames;
};

const COPY: Record<Locale, Copy> = {
  en: {
    kicker: "Digital twin · live model output",
    title: "Watch my model see a jet engine wear out.",
    sub: "Engine 34 from NASA's C-MAPSS test set, which the model never saw in training. Each frame is one flight cycle: real sensor drift, the model's remaining-life prediction against NASA's ground truth, and the sensors behind it.",
    hint: "Drag to look inside",
    cycle: "Cycle",
    predicted: "Predicted remaining life",
    truth: "NASA ground truth",
    cycles: "cycles",
    priority: "Priority (set by code)",
    priorities: { low: "Low", medium: "Medium", high: "High", critical: "Critical" },
    drivers: "Sensors pulling the prediction down (SHAP)",
    noDrivers: "No sensor is pulling the prediction down yet: the engine still looks healthy.",
    caveat: "SHAP explains the model, not the root cause.",
    play: "Play", pause: "Pause", replay: "Replay",
    chartPred: "Model prediction", chartTrue: "NASA ground truth", chartAxis: "remaining cycles",
    scrub: "Flight cycle",
    agentTitle: "What the maintenance agent does next",
    steps: [
      "Reads the engine status and the priority set by code",
      "Searches the FAA turbine manual for the drifting sensors",
      "Drafts a ticket that cites the manual pages it used",
      "Stops: nothing is written until a human approves",
    ],
    approve: "Approve", reject: "Reject",
    approved: "Approved. In the real system this is the only path that writes a ticket (LangGraph interrupt). Nothing is written from this page.",
    rejected: "Rejected. Nothing is written.",
    legend: ["normal", "drifting > 1σ", "alert > 2.5σ"],
    build: "How it was built",
    fallback: "The 3D view needs WebGL. The numbers below are the same.",
    loading: "Loading the engine…",
    explode: "Explode view", assemble: "Reassemble",
    views: { front: "Front", side: "Side", back: "Back" },
    spinPause: "Stop the rotors", spinPlay: "Spin the rotors", speed: "Rotor speed", reset: "Reset view",
    drag: "Drag to turn the engine",
    modules: {
      fan: { short: "Fan", full: "Fan" },
      lpc: { short: "LPC", full: "Low-pressure compressor" },
      hpc: { short: "HPC", full: "High-pressure compressor" },
      comb: { short: "Combustor", full: "Combustor" },
      hpt: { short: "HPT", full: "High-pressure turbine" },
      lpt: { short: "LPT", full: "Low-pressure turbine" },
      nozzle: { short: "Nozzle", full: "Exhaust cone" },
    },
  },
  tr: {
    kicker: "Dijital ikiz · modelin gerçek çıktısı",
    title: "Modelimin bir jet motorunun yıprandığını görmesini izle.",
    sub: "NASA C-MAPSS test setinden motor 34; model bu motoru eğitimde hiç görmedi. Her kare bir uçuş döngüsü: gerçek sensör sapmaları, modelin kalan ömür tahmini ve NASA'nın gerçek değeri, ve tahmini aşağı çeken sensörler.",
    hint: "İçine bakmak için sürükle",
    cycle: "Döngü",
    predicted: "Tahmini kalan ömür",
    truth: "NASA gerçek değeri",
    cycles: "döngü",
    priority: "Öncelik (kodla belirlenir)",
    priorities: { low: "Düşük", medium: "Orta", high: "Yüksek", critical: "Kritik" },
    drivers: "Tahmini aşağı çeken sensörler (SHAP)",
    noDrivers: "Henüz tahmini aşağı çeken bir sensör yok: motor hâlâ sağlıklı görünüyor.",
    caveat: "SHAP modeli açıklar, arızanın nedenini değil.",
    play: "Oynat", pause: "Durdur", replay: "Tekrar",
    chartPred: "Model tahmini", chartTrue: "NASA gerçek değeri", chartAxis: "kalan döngü",
    scrub: "Uçuş döngüsü",
    agentTitle: "Bakım ajanının sonraki adımları",
    steps: [
      "Motor durumunu ve kodla belirlenen önceliği okur",
      "Sapan sensörler için FAA türbin kılavuzunda arama yapar",
      "Kullandığı kılavuz sayfalarına atıf yapan bir bilet taslağı hazırlar",
      "Durur: bir insan onaylamadan hiçbir şey yazılmaz",
    ],
    approve: "Onayla", reject: "Reddet",
    approved: "Onaylandı. Gerçek sistemde bilet yazan tek yol budur (LangGraph interrupt). Bu sayfadan hiçbir şey yazılmaz.",
    rejected: "Reddedildi. Hiçbir şey yazılmadı.",
    legend: ["normal", "sapma > 1σ", "alarm > 2,5σ"],
    build: "Nasıl yapıldı",
    fallback: "3D görünüm WebGL gerektiriyor. Aşağıdaki sayılar aynı.",
    loading: "Motor yükleniyor…",
    explode: "Parçalara ayır", assemble: "Birleştir",
    views: { front: "Ön", side: "Yan", back: "Arka" },
    spinPause: "Rotorları durdur", spinPlay: "Rotorları döndür", speed: "Rotor hızı", reset: "Görünümü sıfırla",
    drag: "Motoru çevirmek için sürükle",
    modules: {
      fan: { short: "Fan", full: "Fan" },
      lpc: { short: "LPC", full: "Alçak basınç kompresörü" },
      hpc: { short: "HPC", full: "Yüksek basınç kompresörü" },
      comb: { short: "Yanma odası", full: "Yanma odası" },
      hpt: { short: "HPT", full: "Yüksek basınç türbini" },
      lpt: { short: "LPT", full: "Alçak basınç türbini" },
      nozzle: { short: "Egzoz", full: "Egzoz konisi" },
    },
  },
  de: {
    kicker: "Digitaler Zwilling · echte Modellausgabe",
    title: "Sieh zu, wie mein Modell den Verschleiß eines Triebwerks erkennt.",
    sub: "Triebwerk 34 aus NASAs C-MAPSS-Testset, das das Modell im Training nie gesehen hat. Jedes Bild ist ein Flugzyklus: echte Sensordrift, die vorhergesagte Restlebensdauer gegen NASAs wahren Wert und die Sensoren dahinter.",
    hint: "Ziehen, um hineinzusehen",
    cycle: "Zyklus",
    predicted: "Vorhergesagte Restlebensdauer",
    truth: "Wahrer Wert (NASA)",
    cycles: "Zyklen",
    priority: "Priorität (per Code)",
    priorities: { low: "Niedrig", medium: "Mittel", high: "Hoch", critical: "Kritisch" },
    drivers: "Sensoren, die die Vorhersage senken (SHAP)",
    noDrivers: "Noch senkt kein Sensor die Vorhersage: Das Triebwerk wirkt gesund.",
    caveat: "SHAP erklärt das Modell, nicht die Ursache.",
    play: "Abspielen", pause: "Pause", replay: "Nochmal",
    chartPred: "Modellvorhersage", chartTrue: "Wahrer Wert (NASA)", chartAxis: "verbleibende Zyklen",
    scrub: "Flugzyklus",
    agentTitle: "Was der Wartungsagent als Nächstes tut",
    steps: [
      "Liest den Triebwerksstatus und die per Code gesetzte Priorität",
      "Durchsucht das FAA-Turbinenhandbuch nach den driftenden Sensoren",
      "Entwirft ein Ticket mit Zitaten der verwendeten Handbuchseiten",
      "Hält an: Nichts wird geschrieben, bevor ein Mensch zustimmt",
    ],
    approve: "Freigeben", reject: "Ablehnen",
    approved: "Freigegeben. Im echten System ist das der einzige Weg, ein Ticket zu schreiben (LangGraph interrupt). Von dieser Seite wird nichts geschrieben.",
    rejected: "Abgelehnt. Nichts wird geschrieben.",
    legend: ["normal", "Drift > 1σ", "Alarm > 2,5σ"],
    build: "Wie es gebaut wurde",
    fallback: "Die 3D-Ansicht braucht WebGL. Die Zahlen unten sind dieselben.",
    loading: "Triebwerk wird geladen…",
    explode: "Explosionsansicht", assemble: "Zusammensetzen",
    views: { front: "Vorne", side: "Seite", back: "Hinten" },
    spinPause: "Rotoren anhalten", spinPlay: "Rotoren drehen", speed: "Rotordrehzahl", reset: "Ansicht zurücksetzen",
    drag: "Ziehen, um das Triebwerk zu drehen",
    modules: {
      fan: { short: "Fan", full: "Fan" },
      lpc: { short: "LPC", full: "Niederdruckverdichter" },
      hpc: { short: "HPC", full: "Hochdruckverdichter" },
      comb: { short: "Brennkammer", full: "Brennkammer" },
      hpt: { short: "HPT", full: "Hochdruckturbine" },
      lpt: { short: "LPT", full: "Niederdruckturbine" },
      nozzle: { short: "Düse", full: "Abgaskonus" },
    },
  },
};

const MS_PER_CYCLE = 70;
const CHART = { w: 320, h: 140, l: 30, r: 8, t: 18, b: 22 };

export default function DigitalTwin() {
  const { locale } = useT();
  const copy = COPY[locale] ?? COPY.en;
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<EngineScene | null>(null);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [data, setData] = useState<TwinData | null>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [webgl, setWebgl] = useState<"loading" | "ok" | "failed">("loading");
  const [decision, setDecision] = useState<"approved" | "rejected" | null>(null);
  const [exploded, setExploded] = useState(false);
  const [spinning, setSpinning] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [view, setView] = useState<ViewPreset | null>("side");
  const [touched, setTouched] = useState(false);

  // Load data and the 3D code only when the section comes near the viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setNear(true);
    }, { rootMargin: "600px 0px" });
    const io2 = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    io2.observe(el);
    return () => { io.disconnect(); io2.disconnect(); };
  }, []);

  useEffect(() => {
    if (!near || data) return;
    fetch("/data/twin_engine.json").then((r) => r.json()).then((d: TwinData) => setData(d)).catch(() => setWebgl("failed"));
  }, [near, data]);

  useEffect(() => {
    if (!data || !stageRef.current || sceneRef.current) return;
    let cancelled = false;
    import("@/components/twin/engineScene").then(({ createEngineScene }) => {
      if (cancelled || !stageRef.current) return;
      try {
        sceneRef.current = createEngineScene(stageRef.current, {
          motion: !reduce,
          onInteract: () => { setTouched(true); setView(null); },
          describe: (id) => {
            const s = data.sensors[id];
            return s ? `${s.description}${s.unit && s.unit !== "-" ? ` (${s.unit})` : ""}` : id;
          },
        });
        setWebgl("ok");
      } catch {
        setWebgl("failed");
      }
    });
    return () => { cancelled = true; };
  }, [data, reduce]);

  useEffect(() => () => { sceneRef.current?.dispose(); sceneRef.current = null; }, []);

  useEffect(() => { sceneRef.current?.setActive(inView); }, [inView, webgl]);
  useEffect(() => { if (webgl === "ok") sceneRef.current?.setModuleNames(copy.modules); }, [copy, webgl]);
  useEffect(() => { sceneRef.current?.setSpin(spinning ? speed : 0); }, [spinning, speed, webgl]);
  useEffect(() => { sceneRef.current?.setExploded(exploded); }, [exploded, webgl]);
  // the drag hint goes away on its own after a while
  useEffect(() => {
    if (!inView || touched) return;
    const id = setTimeout(() => setTouched(true), 9000);
    return () => clearTimeout(id);
  }, [inView, touched]);

  const pickView = (p: ViewPreset) => { setView(p); setTouched(true); sceneRef.current?.view(p); };
  const resetView = () => {
    setExploded(false); setSpinning(true); setSpeed(1); setView("side");
    sceneRef.current?.reset();
  };

  // First time in view: play the engine's life (or jump to the end with reduced motion)
  useEffect(() => {
    if (!data || !inView || started) return;
    setStarted(true);
    if (reduce) setIdx(data.cycles.length - 1);
    else setPlaying(true);
  }, [data, inView, started, reduce]);

  useEffect(() => {
    if (!data || !playing || !inView) return;
    const id = setInterval(() => {
      setIdx((i) => {
        if (i >= data.cycles.length - 1) { setPlaying(false); return i; }
        return i + 1;
      });
    }, MS_PER_CYCLE);
    return () => clearInterval(id);
  }, [data, playing, inView]);

  const cur = data?.cycles[Math.min(idx, data.cycles.length - 1)];

  useEffect(() => {
    if (!cur || webgl !== "ok") return;
    const t50 = cur.drift.T50 ?? 0;
    sceneRef.current?.update({
      drift: cur.drift,
      heat: Math.max(0, Math.min(1, t50 / 4.2)),
      critical: priorityFor(cur.pred) === "critical",
    });
  }, [cur, webgl]);

  const last = data ? data.cycles.length - 1 : 0;
  const atEnd = !!data && idx >= last;
  useEffect(() => { if (!atEnd) setDecision(null); }, [atEnd]);

  const scrubTo = useCallback((i: number) => { setPlaying(false); setIdx(i); }, []);
  const togglePlay = () => {
    if (!data) return;
    if (atEnd) { setIdx(0); setPlaying(true); return; }
    setPlaying((p) => !p);
  };

  const priority = cur ? priorityFor(cur.pred) : "low";
  const drivers = useMemo(() => {
    if (!cur) return [];
    return Object.entries(cur.shap).filter(([, v]) => v < -0.5).sort((a, b) => a[1] - b[1]).slice(0, 3);
  }, [cur]);

  return (
    <section ref={sectionRef} className="relative overflow-hidden border-t border-default">
      <div className="container-page py-24 md:py-32">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-10 max-w-3xl"
        >
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">{copy.kicker}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">{copy.title}</h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">{copy.sub}</p>
        </motion.div>

        <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
          {/* ---------- 3D stage ---------- */}
          <div className="flex flex-col gap-3">
            <div
              className="relative h-[380px] overflow-hidden rounded-2xl border border-default md:h-[540px]"
              style={{ background: "radial-gradient(120% 90% at 50% 35%, #1b2635 0%, #0b111a 55%, #05080d 100%)" }}
            >
              <div ref={stageRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
              <div className="pointer-events-none absolute left-4 top-4 font-mono text-[11px] uppercase tracking-[0.14em] text-slate-300/80">
                C-MAPSS FD001 · ENGINE {data?.unit ?? 34}
                <div className="mt-1 text-lg font-semibold tracking-normal text-white tabular-nums">
                  {copy.cycle} {cur?.cycle ?? "—"}<span className="text-slate-400"> / {data ? data.cycles[last].cycle : "—"}</span>
                </div>
              </div>
              {webgl === "ok" && (
                <>
                  <button
                    type="button"
                    onClick={() => { setExploded((e) => !e); setTouched(true); }}
                    aria-pressed={exploded}
                    aria-label={exploded ? copy.assemble : copy.explode}
                    className={`absolute right-3 top-3 flex h-9 items-center gap-2 rounded-full border px-3 text-xs font-medium backdrop-blur transition ${
                      exploded ? "border-sky-300/70 bg-sky-400/20 text-white" : "border-white/20 bg-black/40 text-slate-100 hover:border-sky-300/60"
                    }`}
                  >
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                      {exploded
                        ? <path d="M3 12h6M15 12h6M9 9l3 3-3 3M15 9l-3 3 3 3" />
                        : <path d="M3 12h6M15 12h6M6 9l-3 3 3 3M18 9l3 3-3 3M11 6v12M13 6v12" />}
                    </svg>
                    <span className="hidden sm:inline">{exploded ? copy.assemble : copy.explode}</span>
                  </button>

                  <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col gap-1.5" role="toolbar" aria-label={copy.hint}>
                    {(["front", "side", "back"] as const).map((p) => (
                      <RailButton key={p} label={copy.views[p]} active={view === p} onClick={() => pickView(p)}>
                        <span className="text-[10px] font-semibold leading-none">{copy.views[p]}</span>
                      </RailButton>
                    ))}
                    <span className="mx-auto my-0.5 h-px w-5 bg-white/15" aria-hidden />
                    <RailButton label={spinning ? copy.spinPause : copy.spinPlay} active={!spinning} onClick={() => setSpinning((v) => !v)}>
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden>
                        {spinning ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
                      </svg>
                    </RailButton>
                    <RailButton
                      label={`${copy.speed}: ${speed}×`}
                      onClick={() => { setSpeed((v) => (v === 1 ? 2 : v === 2 ? 0.5 : 1)); setSpinning(true); }}
                    >
                      <span className="num text-[10.5px] font-semibold leading-none">{speed}×</span>
                    </RailButton>
                    <RailButton label={copy.reset} onClick={resetView}>
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                        <path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" />
                      </svg>
                    </RailButton>
                  </div>

                  {!touched && inView && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-12 flex justify-center">
                      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3.5 py-2 text-xs text-slate-100 backdrop-blur">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="motion-safe:animate-[twin-drag_1.8s_ease-in-out_infinite]">
                          <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-.5a6 6 0 0 1-5-2.7L4.2 14a1.6 1.6 0 0 1 2.5-2l1.3 1.3V11" />
                        </svg>
                        {copy.drag}
                      </div>
                    </div>
                  )}
                </>
              )}
              <div className="pointer-events-none absolute bottom-3 left-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10.5px] text-slate-300/85">
                {(["#cbd5e1", "#f59e0b", "#ef4444"] as const).map((c, i) => (
                  <span key={c} className="flex items-center gap-1.5">
                    <span className="inline-block h-2 w-2 rounded-full" style={{ background: c }} />
                    {copy.legend[i]}
                  </span>
                ))}
              </div>
              {webgl !== "ok" && (
                <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-400">
                  {webgl === "failed" ? copy.fallback : copy.loading}
                </div>
              )}
            </div>

            {/* playback */}
            <div className="flex items-center gap-3 rounded-xl border border-default bg-[var(--bg)] px-3 py-2">
              <button
                type="button"
                onClick={togglePlay}
                disabled={!data}
                className="flex h-8 min-w-[84px] items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium text-white disabled:opacity-50"
                style={{ background: "linear-gradient(120deg, var(--accent), var(--accent-2))" }}
              >
                <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden>
                  {atEnd ? <path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7Z" /> : playing ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
                </svg>
                {atEnd ? copy.replay : playing ? copy.pause : copy.play}
              </button>
              <input
                type="range"
                min={0}
                max={last}
                value={idx}
                onChange={(e) => scrubTo(Number(e.target.value))}
                aria-label={copy.scrub}
                disabled={!data}
                className="h-1.5 w-full cursor-pointer"
                style={{ accentColor: "var(--accent)" }}
              />
              <span className="num w-16 shrink-0 text-right text-xs text-muted tabular-nums">{cur?.cycle ?? 0}/{data ? data.cycles[last].cycle : 0}</span>
            </div>
          </div>

          {/* ---------- readouts ---------- */}
          <div className="card flex flex-col gap-5 p-5 md:p-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted">{copy.predicted}</p>
                <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">
                  {cur ? Math.round(cur.pred) : "—"}
                  <span className="ml-1 text-sm font-normal text-muted">{copy.cycles}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">{copy.truth}</p>
                <p className="mt-1 text-4xl font-semibold tracking-tight text-muted tabular-nums">
                  {cur ? Math.round(cur.true) : "—"}
                  <span className="ml-1 text-sm font-normal">{copy.cycles}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-default pt-4">
              <span className="text-xs text-muted">{copy.priority}</span>
              <span
                className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold"
                style={{ color: ink(PRIORITY_STYLE[priority].color), borderColor: `color-mix(in srgb, ${PRIORITY_STYLE[priority].color} 45%, transparent)` }}
              >
                <span aria-hidden>{PRIORITY_STYLE[priority].icon}</span>
                {copy.priorities[priority]}
              </span>
            </div>

            {data && <RulChart data={data} idx={idx} copy={copy} onScrub={scrubTo} />}

            <div className="border-t border-default pt-4">
              <p className="text-xs text-muted">{copy.drivers}</p>
              <div className="mt-3 min-h-[84px] space-y-2.5">
                {drivers.length === 0 && <p className="text-sm text-muted">{copy.noDrivers}</p>}
                {drivers.map(([id, v]) => (
                  <div key={id} className="grid grid-cols-[52px_1fr_64px] items-center gap-2 text-xs" title={data?.sensors[id]?.description}>
                    <span className="num font-semibold">{id}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <span className="block h-full rounded-full" style={{ width: `${Math.min(100, (-v / 25) * 100)}%`, background: "#ef4444", transition: "width .2s" }} />
                    </span>
                    <span className="num text-right tabular-nums text-muted">−{Math.abs(v).toFixed(1)}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-faint">{copy.caveat}</p>
            </div>
          </div>
        </div>

        {/* ---------- what happens next: the human-in-the-loop agent ---------- */}
        <motion.div
          initial={false}
          animate={{ opacity: atEnd ? 1 : 0.35 }}
          className="card mt-5 grid gap-5 p-5 md:grid-cols-[1fr_auto] md:items-center md:p-6"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)]">{copy.agentTitle}</p>
            <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {copy.steps.map((s, i) => (
                <li key={s} className="flex items-start gap-2">
                  <span
                    className="num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]"
                    style={atEnd ? { background: "var(--accent)", color: "#fff", borderColor: "transparent", transition: `all .3s ${i * 0.25}s` } : undefined}
                  >
                    {i + 1}
                  </span>
                  <span className="text-muted">{s}</span>
                </li>
              ))}
            </ol>
            {decision && <p className="mt-3 text-sm font-medium">{decision === "approved" ? copy.approved : copy.rejected}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" disabled={!atEnd} onClick={() => setDecision("approved")} className="btn-primary disabled:opacity-40">{copy.approve}</button>
            <button type="button" disabled={!atEnd} onClick={() => setDecision("rejected")} className="btn-ghost disabled:opacity-40">{copy.reject}</button>
            <Link href="/projects/predictive-maintenance" className="ml-1 text-sm text-[var(--accent)] hover:underline">{copy.build} →</Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function RulChart({ data, idx, copy, onScrub }: { data: TwinData; idx: number; copy: Copy; onScrub: (i: number) => void }) {
  const n = data.cycles.length;
  const { w, h, l, r, t, b } = CHART;
  const x = (i: number) => l + (i / (n - 1)) * (w - l - r);
  const y = (v: number) => t + (1 - v / data.rul_cap) * (h - t - b);
  const path = (key: "pred" | "true") => data.cycles.map((c, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(c[key]).toFixed(1)}`).join("");
  const pred = useMemo(() => path("pred"), [data]); // eslint-disable-line react-hooks/exhaustive-deps
  const truth = useMemo(() => path("true"), [data]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = data.cycles[idx];
  const svgRef = useRef<SVGSVGElement>(null);

  const fromPointer = (e: React.PointerEvent) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return;
    const px = ((e.clientX - box.left) / box.width) * w;
    onScrub(Math.round(Math.max(0, Math.min(1, (px - l) / (w - l - r))) * (n - 1)));
  };

  return (
    <div className="border-t border-default pt-4">
      <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
        <span className="flex items-center gap-1.5"><span className="inline-block h-[2px] w-4 rounded" style={{ background: "var(--accent)" }} />{copy.chartPred}</span>
        <span className="flex items-center gap-1.5"><span className="inline-block w-4 border-t-2 border-dashed" style={{ borderColor: "var(--fg-faint)" }} />{copy.chartTrue}</span>
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${w} ${h}`}
        className="w-full cursor-crosshair touch-none select-none"
        onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); fromPointer(e); }}
        onPointerMove={(e) => { if (e.buttons) fromPointer(e); }}
        role="img"
        aria-label={`${copy.chartPred} / ${copy.chartTrue}`}
      >
        {[0, 40, 80, 125].map((v) => (
          <g key={v}>
            <line x1={l} x2={w - r} y1={y(v)} y2={y(v)} stroke="var(--border)" strokeWidth="1" />
            <text x={l - 5} y={y(v) + 3} textAnchor="end" fontSize="8.5" fill="var(--fg-faint)" className="tabular-nums">{v}</text>
          </g>
        ))}
        <text x={l} y={h - 6} fontSize="8.5" fill="var(--fg-faint)">1</text>
        <text x={w - r} y={h - 6} fontSize="8.5" fill="var(--fg-faint)" textAnchor="end">{data.cycles[n - 1].cycle}</text>
        <text x={(l + w - r) / 2} y={h - 6} fontSize="8.5" fill="var(--fg-faint)" textAnchor="middle">{copy.scrub}</text>
        <text x={l - 26} y={8} fontSize="8.5" fill="var(--fg-faint)">↑ {copy.chartAxis}</text>
        <path d={truth} fill="none" stroke="var(--fg-faint)" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d={pred} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
        <line x1={x(idx)} x2={x(idx)} y1={t} y2={h - b} stroke="var(--fg)" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx={x(idx)} cy={y(cur.pred)} r="4" fill="var(--accent)" stroke="var(--bg)" strokeWidth="2" />
        <circle cx={x(idx)} cy={y(cur.true)} r="3" fill="var(--bg)" stroke="var(--fg-faint)" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

function RailButton({ label, active, onClick, children }: {
  label: string; active?: boolean; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-lg border backdrop-blur transition ${
        active ? "border-sky-300/70 bg-sky-400/20 text-white" : "border-white/15 bg-black/40 text-slate-200 hover:border-sky-300/60 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}
