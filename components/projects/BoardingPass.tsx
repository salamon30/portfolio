"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import type { Locale } from "@/lib/i18n";
import type { Project } from "@/lib/projects";
import { flightNo, localNum } from "./featured";
import { VISUALS } from "./visuals";

const COPY: Record<Locale, { open: string; flight: string; year: string; gate: string }> = {
  en: { open: "Board this project", flight: "Flight", year: "Year", gate: "Gate" },
  tr: { open: "Projeye git", flight: "Uçuş", year: "Yıl", gate: "Kapı" },
  de: { open: "Zum Projekt", flight: "Flug", year: "Jahr", gate: "Gate" },
};

const ARIEL_STATS: NonNullable<Project["highlights"]> = [
  { value: "91.8 %", label: { en: "mAP@0.5 on our own drone dataset", tr: "kendi drone veri setimizde mAP@0.5", de: "mAP@0.5 auf unserem Drohnen-Datensatz" } },
  { value: "4.2 ms", label: { en: "per frame, fast enough for live video", tr: "kare başına, canlı video için yeterince hızlı", de: "pro Bild, schnell genug für Live-Video" } },
];

/** A featured project as a boarding pass: moving result on one side, tear-off stub on the other. */
export function BoardingPass({ project, locale, gate, flip }: { project: Project; locale: Locale; gate: string; flip: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.35 });
  const c = COPY[locale];
  const Visual = VISUALS[project.slug];
  const [name, sub] = project.titles[locale].split(" — ");
  const stats = (project.highlights ?? ARIEL_STATS).slice(0, 2);

  return (
    <div data-leg ref={ref}>
      <motion.article
        initial={false}
        animate={{ opacity: seen ? 1 : 0.35, x: seen ? 0 : flip ? -40 : 40, rotate: seen ? 0 : flip ? -1.2 : 1.2 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="pass group relative grid overflow-hidden rounded-3xl border border-default bg-[var(--bg)] shadow-card lg:grid-cols-[1.15fr_1fr_13rem]"
      >
        <div className="relative h-80 border-b border-default bg-subtle sm:h-96 lg:h-[26rem] lg:border-b-0 lg:border-r">
          <Visual on={seen} locale={locale} />
        </div>

        <div className="flex flex-col justify-center p-6 md:p-9">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">{name}</h2>
          {sub && <p className="mt-2 text-muted">{sub}</p>}
          <p className="mt-5 line-clamp-5 text-sm leading-relaxed text-muted">{project.summaries[locale]}</p>
          <Link href={`/projects/${project.slug}`} aria-label={`${c.open}: ${name}`} className="btn-primary mt-7 w-fit after:absolute after:inset-0">
            {c.open} →
          </Link>
        </div>

        <div className="pass-stub relative flex flex-col justify-between gap-6 p-6">
          <dl className="grid grid-cols-3 gap-3 text-xs lg:grid-cols-2">
            {[[c.flight, flightNo(project.slug)], [c.year, project.year], [c.gate, gate]].map(([k, v]) => (
              <div key={k}>
                <dt className="text-faint">{k}</dt>
                <dd className="num mt-0.5 text-sm font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <dl className="grid grid-cols-2 gap-5 lg:grid-cols-1">
            {stats.map((s) => (
              <div key={s.value} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-xs leading-snug text-muted">{s.label[locale]}</dt>
                <dd className="num whitespace-nowrap text-xl font-semibold tracking-tight text-[var(--accent)]">{localNum(s.value, locale)}</dd>
              </div>
            ))}
          </dl>
          <span aria-hidden className="pass-code h-9" />
        </div>
      </motion.article>
    </div>
  );
}
