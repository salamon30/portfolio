import { PROJECTS, type Project } from "@/lib/projects";

const pick = (slugs: string[]) =>
  slugs.map((s) => PROJECTS.find((p) => p.slug === s)).filter((p): p is Project => Boolean(p));

/** The projects shown with a picture of their result, strongest first. */
export const STAGE = pick(["predictive-maintenance", "car-assistant-eval", "medical-ai-paper-qa", "ariel"]);

const listed = pick([
  "helmet-detection", "physical-ai-learning-loop", "vodafone-kpi-dashboard", "kpmg-automation",
  "fin-agent-intelligence", "flight-deal-alert", "sensor-anomaly-detection", "cool-cooling", "personal-portfolio",
]);

/** Everything else, in this order; a new project not named above goes to the end. */
export const REST = [...listed, ...PROJECTS.filter((p) => !STAGE.includes(p) && !listed.includes(p))];
