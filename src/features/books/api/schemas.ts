// Le domaine « livre » : une seule source de vérité.
// Les schémas Zod valident les données ET produisent les types TypeScript (z.infer).
// Ce fichier n'importe que zod : il est aussi lu par Node (scripts/check-db.ts).
import { z } from "zod";

export const GENRES = ["roman", "policier", "sf", "fantasy", "bd", "jeunesse", "essai"] as const;
export type Genre = (typeof GENRES)[number];

// satisfies : vérifie que chaque genre a son libellé, sans élargir le type de l'objet.
export const GENRE_LABELS = {
  roman: "Roman",
  policier: "Policier",
  sf: "Science-fiction",
  fantasy: "Fantasy",
  bd: "Bande dessinée",
  jeunesse: "Jeunesse",
  essai: "Essai",
} satisfies Record<Genre, string>;

/** ISBN-13 : 13 chiffres, les 12 premiers pondérés 1, 3, 1, 3…, le 13e est la clé. */
export function isValidIsbn13(isbn: string): boolean {
  if (!/^\d{13}$/.test(isbn)) return false;
  const digits = [...isbn].map(Number);
  const sum = digits.slice(0, 12).reduce((total, digit, index) => total + digit * (index % 2 === 0 ? 1 : 3), 0);
  return digits[12] === (10 - (sum % 10)) % 10;
}

const CURRENT_YEAR = new Date().getFullYear();

/** Ce que saisit le formulaire d'ajout (et ce qu'il envoie au serveur). */
export const BookInputSchema = z.object({
  isbn: z
    .string("L'ISBN compte 13 chiffres")
    .trim()
    .regex(/^\d{13}$/, "L'ISBN compte 13 chiffres")
    .refine(isValidIsbn13, "Clé de contrôle invalide"),
  title: z.string("Titre obligatoire").trim().min(1, "Titre obligatoire"),
  author: z.string("Auteur obligatoire").trim().min(1, "Auteur obligatoire"),
  genre: z.enum(GENRES, "Genre inconnu"),
  year: z
    .number("Année obligatoire")
    .int("L'année est un nombre entier")
    .min(1450, "L'année doit être postérieure à 1450")
    .max(CURRENT_YEAR, `L'année ne peut pas dépasser ${CURRENT_YEAR}`),
});

/** Ce que renvoie l'API : la saisie, plus les champs gérés par le serveur. */
export const BookSchema = BookInputSchema.extend({
  id: z.string(),
  borrowedBy: z.string().nullable(),
  dueDate: z.iso.date().nullable(),
});

/** Réponse paginée de json-server (?_page=…&_per_page=…). */
export const BookPageSchema = z.object({
  data: z.array(BookSchema),
  items: z.number(),
  pages: z.number(),
});

export type BookInput = z.infer<typeof BookInputSchema>;
export type Book = z.infer<typeof BookSchema>;
export type BookPage = z.infer<typeof BookPageSchema>;
