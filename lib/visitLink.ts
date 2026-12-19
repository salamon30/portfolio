/** Company links: /r/siemens opens the home page and emails Recep on every opening. */
export const COMPANY_SLUG = /^[a-z0-9][a-z0-9-]{1,39}$/;

export const normaliseCompany = (raw: unknown): string | null => {
  const slug = String(raw ?? "").trim().toLowerCase();
  return COMPANY_SLUG.test(slug) ? slug : null;
};
