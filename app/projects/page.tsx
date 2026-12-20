"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useT } from "@/lib/i18n";
import {
  PROJECTS,
  type Project,
  type ProjectCategory,
} from "@/lib/projects";
import { BoardingPass } from "@/components/projects/BoardingPass";
import { DepartureBoard } from "@/components/projects/DepartureBoard";
import { FlightPath } from "@/components/projects/FlightPath";
import { STAGE, byBoard } from "@/components/projects/featured";
import "@/components/projects/projects.css";
import { CLIPS, ProjectTile } from "@/components/projects/ProjectTile";

type Filter = "all" | ProjectCategory;

// Order of the cards under the featured projects: wide (with a clip) and narrow ones fill each row
const ORDER = ["helmet-detection", "vodafone-kpi-dashboard", "kpmg-automation", "physical-ai-learning-loop", "fin-agent-intelligence", "flight-deal-alert"];
const rank = (slug: string) => (ORDER.indexOf(slug) + 1 || 99);
const REST = PROJECTS.filter((p) => !STAGE.includes(p)).sort((a, b) => rank(a.slug) - rank(b.slug));

export default function ProjectsPage() {
  const { t, locale } = useT();
  const [filter, setFilter] = useState<Filter>("all");

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: t.projects.filterAll },
    { id: "uni", label: t.projects.filterUni },
    { id: "work", label: t.projects.filterWork },
    { id: "personal", label: t.projects.filterPersonal },
    { id: "research", label: t.projects.filterResearch },
  ];

  const { board, passes, items } = useMemo(() => {
    const on = (p: Project) => filter === "all" || p.category === filter;
    return { board: PROJECTS.filter(on).sort(byBoard), passes: STAGE.filter(on), items: REST.filter(on) };
  }, [filter]);
  const gate = (p: Project) => filters.find((f) => f.id === p.category)!.label;

  return (
    <FlightPath locale={locale} layoutKey={`${filter}-${locale}`}>
    <div className="container-page py-20 md:py-28">
      <div
        className="rise mb-10 max-w-2xl"
      >
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
          {t.projects.kicker}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
          {t.projects.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          {t.projects.description}
        </p>
      </div>

      {/* filters */}
      <div className="mb-6 flex flex-wrap gap-2">
        {filters.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              aria-pressed={active}
              className={`relative rounded-full border px-4 py-1.5 text-sm transition-colors ${
                active
                  ? "border-transparent text-white"
                  : "border-default text-muted hover:text-[var(--fg)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="projects-filter-pill"
                  className="absolute inset-0 -z-10 rounded-full"
                  style={{ background: "var(--accent)" }}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              {f.label}
            </button>
          );
        })}
      </div>

      <div data-leg>
        <DepartureBoard projects={board} locale={locale} gate={gate} />
      </div>

      <div className="my-24 space-y-12 xl:my-32 xl:space-y-32">
        {passes.map((p, i) => (
          <BoardingPass key={p.slug} project={p} locale={locale} gate={gate(p)} flip={i % 2 === 1} />
        ))}
      </div>

      {/* grid */}
      {items.length > 0 && (
        <div data-leg className="grid gap-5 md:grid-cols-3">
          <AnimatePresence initial={false}>
            {items.map((p) => {
              const wide = filter === "all" && p.slug in CLIPS;
              return (
                <motion.div
                  key={p.slug}
                  layout
                  className={wide ? "md:col-span-2" : undefined}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <ProjectTile project={p} locale={locale} wide={wide} category={gate(p)} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
    </FlightPath>
  );
}
