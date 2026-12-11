import { describe, expect, test } from "vitest";
import { addDays, daysUntil, formatCount, formatDate, formatDueIn, toIsoDate } from "./format";

const today = new Date(2026, 10, 25, 15, 0); // 25 novembre 2026, 15 h (heure de Paris)

describe("format", () => {
  test("formatDate écrit la date en toutes lettres", () => {
    expect(formatDate("2026-12-09")).toBe("9 décembre 2026");
  });

  test("daysUntil compte les jours, négatif si la date est passée", () => {
    expect(daysUntil("2026-12-09", today)).toBe(14);
    expect(daysUntil("2026-11-20", today)).toBe(-5);
    expect(daysUntil("2026-11-25", today)).toBe(0);
  });

  test("formatDueIn dit l'échéance en langage courant", () => {
    expect(formatDueIn("2026-11-26", today)).toBe("demain");
    expect(formatDueIn("2026-12-09", today)).toBe("dans 14 jours");
    expect(formatDueIn("2026-11-22", today)).toBe("il y a 3 jours");
  });

  test("addDays renvoie une nouvelle date sans modifier la sienne", () => {
    const start = new Date(2026, 11, 25);
    const result = addDays(start, 21);
    expect(toIsoDate(result)).toBe("2027-01-15");
    expect(toIsoDate(start)).toBe("2026-12-25");
    expect(result).not.toBe(start);
  });

  test("toIsoDate utilise les composantes locales (pas UTC) à 0 h 30", () => {
    expect(toIsoDate(new Date(2026, 0, 1, 0, 30))).toBe("2026-01-01");
  });

  test("formatCount accorde au pluriel", () => {
    expect(formatCount(0, "livre", "livres")).toBe("0 livre");
    expect(formatCount(1, "livre", "livres")).toBe("1 livre");
    expect(formatCount(4, "livre", "livres")).toBe("4 livres");
  });
});
