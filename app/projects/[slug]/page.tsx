import { PROJECTS } from "@/lib/projects";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProjectDetailClient from "./ProjectDetailClient";

// These have their own folder next to this one. Building them here too would write two pages to
// the same address, and whichever finished last would win.
const OWN_PAGE = ["ariel", "helmet-detection"];

export function generateStaticParams() {
  return PROJECTS.filter((p) => !OWN_PAGE.includes(p.slug)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const project = PROJECTS.find((p) => p.slug === params.slug);
  if (!project) return {};
  return {
    title: project.titles.en,
    description: project.summaries.en,
    openGraph: {
      title: `${project.titles.en} · Recep Ulaş Uzun`,
      description: project.summaries.en,
      images: [
        {
          url: project.cover ?? "/opengraph-image",
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default function ProjectPage({ params }: { params: { slug: string } }) {
  const project = PROJECTS.find((p) => p.slug === params.slug);
  if (!project) notFound();
  return <ProjectDetailClient project={project} />;
}
