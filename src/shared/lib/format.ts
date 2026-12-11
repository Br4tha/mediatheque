// Formatage des dates avec Intl. Les formateurs sont créés UNE fois, au chargement du module.

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });
const relativeFormatter = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** "2026-12-09" -> "9 décembre 2026". La chaîne ISO est lue comme minuit UTC : on formate donc en UTC. */
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}

/** Nombre de jours entre aujourd'hui (date locale) et isoDate : 14, ou -5 si la date est passée. */
export function daysUntil(isoDate: string, today: Date = new Date()): number {
  const due = Date.parse(isoDate); // minuit UTC
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((due - start) / MS_PER_DAY);
}

/** "demain", "dans 14 jours", "il y a 3 jours". */
export function formatDueIn(isoDate: string, today: Date = new Date()): string {
  return relativeFormatter.format(daysUntil(isoDate, today), "day");
}

/** Renvoie une NOUVELLE Date, `days` jours plus tard (la date reçue n'est pas modifiée). */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Date -> "2026-12-16", à partir des composantes LOCALES (pas toISOString, qui passe en UTC). */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** 0 livre, 1 livre, 2 livres (en français, 0 est au singulier). */
const pluralRules = new Intl.PluralRules("fr");
export function formatCount(count: number, singular: string, plural: string): string {
  return `${count} ${pluralRules.select(count) === "one" ? singular : plural}`;
}
