"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import CoverImage from "@/components/CoverImage";
import type { Locale } from "@/lib/i18n";
import { CATEGORY_COLORS, type Project } from "@/lib/projects";

/** Projects with a short clip: it plays on hover, or on touch screens while the card is in view. */
export const CLIPS: Record<string, string> = {
  "helmet-detection": "/projects/helmet-detection/demo.mp4",
  "physical-ai-learning-loop": "/projects/physical-ai-learning-loop/expert-3cams.mp4",
  "fin-agent-intelligence": "/projects/fin-agent-intelligence/demo.mp4",
};

/** Where the cover is a diagram but a real picture exists, the card shows the picture. */
const STILLS: Record<string, string> = {
  "physical-ai-learning-loop": "/projects/physical-ai-learning-loop/expert-3cams.jpg",
};

export function ProjectTile({ project, locale, category, wide, priority }: {
  project: Project; locale: Locale; category: string; wide?: boolean; priority?: boolean;
}) {
  const card = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const clip = CLIPS[project.slug];
  const cover = STILLS[project.slug] ?? project.cover;
  const [name, sub] = project.titles[locale].split(" — ");

  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const play = () => { if (clip && !still()) video.current?.play().catch(() => {}); };
  const stop = () => video.current?.pause();

  useEffect(() => {
    if (!clip || !card.current || !window.matchMedia("(hover: none)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop()), { threshold: 0.7 });
    io.observe(card.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clip]);

  return (
    <article
      ref={card}
      onMouseEnter={play}
      onMouseLeave={stop}
      onFocus={play}
      onBlur={stop}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-default bg-[var(--bg)] shadow-card transition-shadow focus-within:shadow-cardHover hover:shadow-cardHover"
    >
      <div className={`relative aspect-[16/9] overflow-hidden border-b border-default bg-subtle ${wide ? "md:aspect-auto md:min-h-[17rem] md:flex-1" : ""}`}>
        {cover && (
          <CoverImage
            src={cover}
            alt={project.titles.en}
            fill
            priority={priority}
            sizes={wide ? "(min-width: 768px) 730px, 100vw" : "(min-width: 768px) 360px, 100vw"}
            className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${wide ? "object-top" : ""}`}
          />
        )}
        {clip && (
          <>
            <video
              ref={video}
              src={clip}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden
              tabIndex={-1}
              onPlaying={(e) => { e.currentTarget.style.opacity = "1"; }}
              onPause={(e) => { e.currentTarget.style.opacity = "0"; }}
              className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-opacity duration-300"
            />
            <span aria-hidden className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white transition-opacity group-hover:opacity-0">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.5v9l7.5-4.5z" /></svg>
            </span>
          </>
        )}
      </div>

      <div className={`flex flex-col p-5 ${wide ? "" : "flex-1"}`}>
        <p className="flex items-center gap-2 text-xs text-faint">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: CATEGORY_COLORS[project.category] }} />
          {category} · <span className="num">{project.year}</span>
        </p>
        <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight">
          {/* the link covers the whole card */}
          <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 after:z-[1] group-hover:text-[var(--accent)]">
            {name}
          </Link>
        </h3>
        {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{project.summaries[locale]}</p>
        <p className="mt-auto pt-4 text-xs text-faint">{project.tech.slice(0, 4).join(" · ")}</p>
      </div>
    </article>
  );
}
