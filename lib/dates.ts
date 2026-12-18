/** Parse une date ISO sans appeler `new Date()` (horloge courante). */
export function lastModifiedFromIso(iso: string): Date {
  const normalized = iso.includes("T") ? iso : `${iso}T00:00:00.000Z`;
  return new Date(normalized);
}

/** Date fixe pour les pages statiques (évite Date.now au prerender). */
export const LEGAL_PAGES_LAST_MODIFIED = new Date("2026-12-01T00:00:00.000Z");

const MONTHS_SHORT_FR = [
  "janv",
  "févr",
  "mars",
  "avr",
  "mai",
  "juin",
  "juil",
  "août",
  "sept",
  "oct",
  "nov",
  "déc",
] as const;

const MONTHS_LONG_FR = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
] as const;

function parseIsoParts(isoDate: string) {
  const [year, month, day] = isoDate.slice(0, 10).split("-");
  return {
    year,
    monthIndex: Math.max(0, Math.min(11, Number(month) - 1)),
    day: Number(day),
  };
}

export function formatArticleDate(isoDate: string): string {
  const { year, monthIndex } = parseIsoParts(isoDate);
  const label = `${MONTHS_SHORT_FR[monthIndex]} ${year}`;
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatArticleDateLong(isoDate: string): string {
  const { year, monthIndex, day } = parseIsoParts(isoDate);
  return `${day} ${MONTHS_LONG_FR[monthIndex]} ${year}`;
}