"use client";

import Link from "next/link";
import { useRef } from "react";
import { useInView } from "framer-motion";
import { useReducedAfterMount } from "@/lib/useReducedAfterMount";
import type { Locale } from "@/lib/i18n";
import type { Project } from "@/lib/projects";
import { VISUALS } from "./visuals";

/** A picture of the project's real result, drawn when it scrolls into view, with the name under it. */
export function FeaturedProject({ project, locale }: { project: Project; locale: Locale }) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.35 });
  const reduce = useReducedAfterMount();
  const Visual = VISUALS[project.slug];
  const [name, sub] = project.titles[locale].split(" — ");

  return (
    <article ref={ref} className="group relative">
      <div className="h-[22rem] overflow-hidden rounded-2xl bg-subtle sm:h-[27rem]">
        <Visual on={seen || Boolean(reduce)} locale={locale} />
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight">
          {/* the link covers the picture too */}
          <Link href={`/projects/${project.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-[var(--accent)]">
            {name}
          </Link>
        </h2>
        <span className="num text-sm text-faint">{project.year}</span>
      </div>
      {sub && <p className="mt-1 text-muted">{sub}</p>}
    </article>
  );
}
