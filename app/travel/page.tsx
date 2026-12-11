"use client";

import TravelExperience from "@/components/travel/TravelExperience";
import { useT } from "@/lib/i18n";

export default function TravelPage() {
  const { t } = useT();
  return (
    <div className="container-page py-20 md:py-28">
      <div
        className="rise mb-12 max-w-2xl"
      >
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
          {t.travel.kicker}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
          {t.travel.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          {t.travel.description}
        </p>
      </div>

      <TravelExperience />
    </div>
  );
}
