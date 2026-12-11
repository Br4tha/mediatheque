// Les filtres du catalogue vivent dans l'URL. L'URL est une donnée externe
// (l'utilisateur peut la modifier, la coller, la partager) : on la valide avec Zod.
// .catch() remplace toute valeur absente ou invalide par la valeur par défaut.
import { z } from "zod";
import { GENRES } from "./api/schemas";

export const SORTS = ["title", "-year"] as const;
export type Sort = (typeof SORTS)[number];

export const SORT_LABELS = {
  title: "Titre (A → Z)",
  "-year": "Plus récents",
} satisfies Record<Sort, string>;

export const CatalogSearchSchema = z.object({
  q: z.string().trim().catch(""),
  genre: z.enum([...GENRES, "tous"]).catch("tous"),
  sort: z.enum(SORTS).catch("title"),
  page: z.coerce.number().int().positive().catch(1),
});

export type CatalogSearch = z.infer<typeof CatalogSearchSchema>;

/** Ce que les filtres écrivent dans l'URL : des chaînes, revalidées à la lecture. */
export type CatalogSearchChanges = Partial<Record<keyof CatalogSearch, string>>;

export function parseCatalogSearch(params: URLSearchParams): CatalogSearch {
  return CatalogSearchSchema.parse(Object.fromEntries(params));
}

/** Les valeurs par défaut, en chaînes : elles ne sont jamais écrites dans l'URL. */
export const DEFAULT_PARAMS: Record<string, string> = Object.fromEntries(
  Object.entries(CatalogSearchSchema.parse({})).map(([key, value]) => [key, String(value)]),
);
