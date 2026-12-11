/**
 * What the "Ask Recep" assistant knows: the same text the site shows, cut into passages.
 * Every passage keeps its text in EN / TR / DE (matched together, so a Turkish or German
 * question finds the English passage too) and the page it comes from (shown as a source).
 */

import { DICTIONARIES, type Locale } from "@/lib/dictionaries";
import { PROJECTS } from "@/lib/projects";
import { COUNTRIES } from "@/lib/travel";
import { SOCIALS } from "@/lib/socials";

export type Passage = { id: string; title: Record<Locale, string>; url: string; text: Record<Locale, string> };

const LOCS: Locale[] = ["en", "tr", "de"];
const per = (f: (l: Locale) => string) => Object.fromEntries(LOCS.map((l) => [l, f(l)])) as Record<Locale, string>;

function build(): Passage[] {
  const out: Passage[] = [];
  const d = DICTIONARIES;

  out.push({
    id: "profile",
    url: "/",
    title: per(() => "Recep Ulaş Uzun"),
    text: per((l) => [
      d[l].hero.title1 + " " + d[l].hero.title2,
      d[l].hero.status,
      d[l].hero.description,
      `${d[l].metrics.years} ${d[l].metrics.yearsLabel}; ${d[l].metrics.projects} ${d[l].metrics.projectsLabel}; ` +
        `${d[l].metrics.countries} ${d[l].metrics.countriesLabel}; ${d[l].metrics.languages} ${d[l].metrics.languagesLabel}.`,
    ].join("\n")),
  });

  out.push({
    id: "contact",
    url: "/contact",
    title: per((l) => d[l].nav.contact ?? "Contact"),
    text: per((l) => [
      d[l].contact.title, d[l].contact.description, d[l].contact.leftBody,
      `Email: ${SOCIALS.email}. LinkedIn: ${SOCIALS.linkedin}. GitHub: ${SOCIALS.github}. CV (English): /cv/CV_Uzun.pdf. CV (Deutsch / German): /cv/CV_Uzun_DE.pdf.`,
    ].join("\n")),
  });

  for (const it of d.en.journey.items) {
    out.push({
      id: `journey-${it.id}`,
      url: "/journey",
      title: per((l) => d[l].journey.items.find((x) => x.id === it.id)?.title ?? it.title),
      text: per((l) => {
        const x = d[l].journey.items.find((y) => y.id === it.id) ?? it;
        return `${x.period}: ${x.title} — ${x.org}, ${x.location}. ${x.summary}`;
      }),
    });
  }

  for (const p of PROJECTS) {
    const body = (l: Locale) => [
      `${p.titles[l]} (${p.year}).`,
      p.summaries[l],
      p.role ? `Role: ${p.role[l]}.` : "",
      p.highlights?.length ? "Results: " + p.highlights.map((h) => `${h.value} — ${h.label[l]}`).join("; ") + "." : "",
      `Tech: ${p.tech.join(", ")}.`,
      p.links?.github ? `Code: ${p.links.github}.` : "",
      p.links?.demo ? `Demo: ${p.links.demo}.` : "",
    ].filter(Boolean).join("\n");
    out.push({ id: `project-${p.slug}`, url: `/projects/${p.slug}`, title: per((l) => p.titles[l]), text: per(body) });
    // the long write-up, one passage per paragraph group, so details can be found and quoted
    const paras = p.descriptions?.en.split(/\n\n+/) ?? [];
    paras.forEach((_, i) => {
      out.push({
        id: `project-${p.slug}-${i}`,
        url: `/projects/${p.slug}`,
        title: per((l) => p.titles[l]),
        text: per((l) => `${p.titles[l]}: ${(p.descriptions?.[l].split(/\n\n+/) ?? [])[i] ?? ""}`),
      });
    });
  }

  // One line per project: lets "which projects use X?" be answered from a single passage
  out.push({
    id: "projects-index",
    url: "/projects",
    title: per((l) => ({ en: "All projects", tr: "Tüm projeler", de: "Alle Projekte" })[l]),
    text: per((l) => PROJECTS.map((p) => `- ${p.titles[l]} (${p.year}): ${p.summaries[l].split(/(?<=[.!?])\s/)[0]} Tech: ${p.tech.join(", ")}.`).join("\n")),
  });

  out.push({
    id: "approach",
    url: "/think",
    title: per((l) => d[l].think.title),
    text: per((l) => [d[l].think.description, ...d[l].think.approach.map((a) => `${a.title}: ${a.body}`)].join("\n")),
  });

  out.push({
    id: "tennis",
    url: "/",
    title: per((l) => d[l].tennis.title),
    text: per((l) => [
      d[l].tennis.title, d[l].tennis.description,
      ...d[l].tennis.stats.map((s) => `${s.value} ${s.label}`),
      ...d[l].tennis.lessons.map((s) => `${s.title}: ${s.body}`),
    ].join("\n")),
  });

  out.push({
    id: "travel",
    url: "/travel",
    title: per((l) => d[l].travel.title),
    text: per((l) => `${d[l].travel.description}\n` + COUNTRIES.map((c) => `${c.names[l]} (${c.year}): ${c.cities.join(", ")}`).join("; ")),
  });
  for (const c of COUNTRIES) {
    out.push({
      id: `travel-${c.slug}`,
      url: "/travel",
      title: per((l) => c.names[l]),
      text: per((l) => `${c.names[l]} — ${c.cities.join(", ")} (${c.year}). ${c.notes[l]}`),
    });
  }
  return out;
}

export const PASSAGES: Passage[] = build();
