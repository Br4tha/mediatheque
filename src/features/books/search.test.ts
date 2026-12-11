import { describe, expect, test } from "vitest";
import { DEFAULT_PARAMS, parseCatalogSearch } from "./search";

describe("parseCatalogSearch", () => {
  test("URL vide : valeurs par défaut", () => {
    expect(parseCatalogSearch(new URLSearchParams())).toEqual({ q: "", genre: "tous", sort: "title", page: 1 });
  });

  test("valeurs invalides : remplacées par les valeurs par défaut", () => {
    expect(parseCatalogSearch(new URLSearchParams("genre=poesie&page=-3&sort=prix"))).toEqual({
      q: "",
      genre: "tous",
      sort: "title",
      page: 1,
    });
  });

  test("convertit la page en nombre et garde les valeurs valides", () => {
    expect(parseCatalogSearch(new URLSearchParams("q=+dune+&genre=sf&sort=-year&page=2"))).toEqual({
      q: "dune",
      genre: "sf",
      sort: "-year",
      page: 2,
    });
    expect(parseCatalogSearch(new URLSearchParams("page=1.5")).page).toBe(1);
  });

  test("DEFAULT_PARAMS contient les valeurs par défaut en chaînes", () => {
    expect(DEFAULT_PARAMS).toEqual({ q: "", genre: "tous", sort: "title", page: "1" });
  });
});
