"use client";

import { useState } from "react";
import Link from "next/link";
import CoverImage from "@/components/CoverImage";
import type { Locale } from "@/lib/i18n";
import type { Project } from "@/lib/projects";
import { LoopVideo } from "./LoopVideo";

/** Projects with a recording: it plays in the small picture while the mouse is on the row. */
const PREVIEW: Record<string, string> = {
  "helmet-detection": "/projects/helmet-detection/demo.mp4",
  "physical-ai-learning-loop": "/projects/physical-ai-learning-loop/expert-pathtraced.mp4",
  "fin-agent-intelligence": "/projects/fin-agent-intelligence/demo.mp4",
};

/** One line of the list: small picture, name, tools, year. */
export function ProjectRow({ project, locale }: { project: Project; locale: Locale }) {
  const [name, sub] = project.titles[locale].split(" — ");
  const [hover, setHover] = useState(false);
  const preview = PREVIEW[project.slug];
  return (
    <li
      onPointerEnter={(e) => setHover(e.pointerType === "mouse")}
      onPointerLeave={() => setHover(false)}
      className="group relative grid grid-cols-[5rem_1fr_auto] items-center gap-x-4 border-b border-default py-4 sm:grid-cols-[7rem_1fr_auto] sm:gap-x-6 lg:grid-cols-[11rem_1fr_18rem_3rem]"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-subtle">
        {project.cover && (
          <CoverImage
            src={project.cover}
            alt=""
            fill
            sizes="(min-width: 1024px) 176px, 112px"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {preview && (
          <LoopVideo src={preview} play={hover} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${hover ? "opacity-100" : "opacity-0"}`} />
        )}
      </div>
      <div className="min-w-0">
        <h2 className="break-words text-[0.94rem] font-semibold sm:text-lg leading-snug tracking-tight">
          <Link href={`/projects/${project.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-[var(--accent)]">
            {name}
          </Link>
        </h2>
        {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
      </div>
      <p className="hidden text-sm text-muted lg:block">{project.tech.slice(0, 3).join(", ")}</p>
      <span className="num text-right text-sm text-faint">{project.year}</span>
    </li>
  );
}
