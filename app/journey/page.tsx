"use client";

import JourneyStory, { JourneyBackground } from "@/components/JourneyStory";
import { useT } from "@/lib/i18n";

export default function JourneyPage() {
  const { t } = useT();
  return (
    <div className="relative">
      <JourneyBackground />
      <div className="container-page relative py-20 md:py-28">
        <div className="rise mb-10 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">{t.journey.kicker}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">{t.journey.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">{t.journey.description}</p>
        </div>
        <JourneyStory />
      </div>
    </div>
  );
}
