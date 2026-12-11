import { describe, expect, test } from "vitest";
import { z } from "zod";
import { BookInputSchema, BookSchema, isValidIsbn13 } from "./schemas";

describe("isValidIsbn13", () => {
  test("accepte un ISBN valide", () => {
    expect(isValidIsbn13("9782253063339")).toBe(true);
  });
  test("refuse une mauvaise clé, une mauvaise longueur, des lettres", () => {
    expect(isValidIsbn13("9782253063338")).toBe(false);
    expect(isValidIsbn13("978225306333")).toBe(false);
    expect(isValidIsbn13("978225306333X")).toBe(false);
  });
});

describe("BookInputSchema", () => {
  test("donne des messages en français", () => {
    const result = BookInputSchema.safeParse({ isbn: "123", title: " ", author: "", genre: "poesie", year: Number.NaN });
    expect(result.success).toBe(false);
    const { fieldErrors } = z.flattenError(result.error!);
    expect(fieldErrors.isbn?.[0]).toBe("L'ISBN compte 13 chiffres");
    expect(fieldErrors.title).toEqual(["Titre obligatoire"]);
    expect(fieldErrors.author).toEqual(["Auteur obligatoire"]);
    expect(fieldErrors.genre).toEqual(["Genre inconnu"]);
    expect(fieldErrors.year).toEqual(["Année obligatoire"]);
  });

  test("signale une clé de contrôle invalide", () => {
    const result = BookInputSchema.safeParse({
      isbn: "9782253063338",
      title: "Les Fourmis",
      author: "Bernard Werber",
      genre: "sf",
      year: 1991,
    });
    expect(z.flattenError(result.error!).fieldErrors.isbn).toEqual(["Clé de contrôle invalide"]);
  });

  test("nettoie les espaces", () => {
    const book = BookInputSchema.parse({ isbn: " 9782253063339 ", title: " Les Fourmis ", author: "B. Werber", genre: "sf", year: 1991 });
    expect(book.title).toBe("Les Fourmis");
    expect(book.isbn).toBe("9782253063339");
  });
});

describe("BookSchema", () => {
  test("refuse une année écrite en chaîne (cas de db-corrompu.json)", () => {
    const result = BookSchema.safeParse({
      id: "2",
      isbn: "9782908301663",
      title: "Madame Bovary",
      author: "Gustave Flaubert",
      genre: "roman",
      year: "1857",
      borrowedBy: null,
      dueDate: null,
    });
    expect(z.flattenError(result.error!).fieldErrors.year).toEqual(["Année obligatoire"]);
  });
});
