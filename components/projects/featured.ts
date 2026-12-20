import type { Locale } from "@/lib/i18n";
import { PROJECTS, type Project } from "@/lib/projects";

/** The projects shown as large boarding passes, strongest first. */
export const STAGE = ["predictive-maintenance", "car-assistant-eval", "medical-ai-paper-qa", "ariel"]
  .map((s) => PROJECTS.find((p) => p.slug === s))
  .filter((p): p is Project => Boolean(p));

/** Departure board: short name (max 17 characters) and one result or the main tools. */
export const BOARD: Record<string, { name: string; note: string }> = {
  "predictive-maintenance": { name: "Turbofan Copilot", note: "RMSE 41.9 → 14.2" },
  "car-assistant-eval": { name: "In-Car Assistant", note: "Whisper · LLM tools" },
  "medical-ai-paper-qa": { name: "Medical Paper QA", note: "top-5 0.45 → 0.90" },
  ariel: { name: "Project Ariel", note: "91.8% mAP@0.5" },
  "helmet-detection": { name: "Helmet Detection", note: "94.9% mAP@50" },
  "physical-ai-learning-loop": { name: "Physical AI Loop", note: "Isaac Sim · VLA" },
  "vodafone-kpi-dashboard": { name: "Vodafone KPI", note: "SQL · Tableau" },
  "kpmg-automation": { name: "KPMG Automation", note: "SQL · Power BI" },
  "fin-agent-intelligence": { name: "Fin-Agent", note: "FastAPI · React" },
  "flight-deal-alert": { name: "Flight Deal Alert", note: "Python · Telegram" },
  "sensor-anomaly-detection": { name: "Sensor Anomaly", note: "Isolation Forest" },
  "cool-cooling": { name: "Cooling Twin", note: "MATLAB · Simulink" },
  "personal-portfolio": { name: "This Portfolio", note: "Next.js · three.js" },
};

const order = Object.keys(BOARD);
export const flightNo = (slug: string) => `RU ${101 + Math.max(0, order.indexOf(slug))}`;
export const byBoard = (a: Project, b: Project) => order.indexOf(a.slug) - order.indexOf(b.slug);

/** Decimal comma in Turkish and German; thousands separator the other way round. */
export const localNum = (s: string, l: Locale) =>
  l === "en" ? s : s.replace(/(\d),(\d{3})/g, "$1.$2").replace(/(\d)\.(\d{1,2})(?!\d)/g, "$1,$2").replace(" of ", " / ");
