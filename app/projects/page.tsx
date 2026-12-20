"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useT } from "@/lib/i18n";
import { PROJECTS, type Project, type ProjectCategory } from "@/lib/projects";
import { SCENES } from "@/components/projects/scenes";
import { ProjectRow } from "@/components/projects/ProjectRow";
import { REST, STAGE } from "@/components/projects/featured";

type Filter = "all" | ProjectCategory;

/** Four projects as full-width scenes you can try, then the rest as a plain list. */
export default function ProjectsPage() {
  const { t, locale } = useT();
  const [filter, setFilter] = useState<Filter>("all");

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: t.projects.filterAll },
    { id: "uni", label: t.projects.filterUni },
    { id: "work", label: t.projects.filterWork },
    { id: "personal", label: t.projects.filterPersonal },
    { id: "research", label: t.projects.filterResearch },
  ].filter((f) => f.id === "all" || PROJECTS.some((p) => p.category === f.id)) as { id: Filter; label: string }[];

  const { featured, rest } = useMemo(() => {
    const on = (p: Project) => filter === "all" || p.category === filter;
    return { featured: STAGE.filter(on), rest: REST.filter(on) };
  }, [filter]);

  return (
    <>
      <div className="container-page pt-14 md:pt-20">
      <div className="rise max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">{t.projects.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">{t.projects.description}</p>
      </div>

      <div className="mb-8 mt-7 flex flex-wrap gap-x-6 gap-y-1">
        {filters.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              aria-pressed={active}
              className={`relative py-2 text-sm transition-colors ${active ? "text-[var(--fg)]" : "text-muted hover:text-[var(--fg)]"}`}
            >
              {f.label}
              {active && (
                <motion.span
                  layoutId="projects-filter-line"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--accent)]"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
            </button>
          );
        })}
      </div>

      </div>

      {featured.map((p) => {
        const Scene = SCENES[p.slug];
        return <Scene key={p.slug} project={p} locale={locale} />;
      })}

      {rest.length > 0 && (
        <div className={`container-page pb-24 ${featured.length ? "pt-16 md:pt-24" : ""}`}>
          <ul className="border-t border-default">
          {rest.map((p) => (
            <ProjectRow key={p.slug} project={p} locale={locale} />
          ))}
          </ul>
        </div>
      )}
    </>
  );
}
