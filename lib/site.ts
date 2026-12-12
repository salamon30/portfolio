/**
 * Canonical site URL, used for metadata, sitemap, robots and JSON-LD.
 *
 * Order of precedence:
 *   1) VERCEL_PROJECT_PRODUCTION_URL → injected by Vercel at build time.
 *      It always holds the live production domain, and switches to a
 *      custom domain automatically once one is added in Vercel.
 *   2) NEXT_PUBLIC_SITE_URL → for local builds or hosting outside Vercel.
 *   3) the current production deployment on vercel.app.
 *
 * Vercel's own value wins so a stale NEXT_PUBLIC_SITE_URL in the dashboard
 * can never point canonical URLs and link previews at a dead domain.
 */
const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined;
const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;

export const SITE_URL = (
  fromVercel ?? fromEnv ?? "https://recepuzun.vercel.app"
).replace(/\/+$/, "");

/** CV file for the current language: German visitors get the German CV. */
export const cvHref = (locale: string) =>
  locale === "de" ? "/cv/CV_Uzun_DE.pdf" : "/cv/CV_Uzun.pdf";

/** Free Render services sleep when idle: the first visit wakes them. */
export const COLD_START: Record<string, string> = {
  en: "The live demo runs on a free server that sleeps when idle: the first visit can take about 40 seconds to wake it.",
  tr: "Canlı demo, boştayken uykuya geçen ücretsiz bir sunucuda çalışıyor: ilk açılışta uyanması 40 saniye kadar sürebilir.",
  de: "Die Live-Demo läuft auf einem kostenlosen Server, der im Leerlauf schläft: Der erste Aufruf kann etwa 40 Sekunden dauern.",
};
