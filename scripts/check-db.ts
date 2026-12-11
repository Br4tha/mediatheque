// Vérifie un fichier json-server avec les schémas de l'application.
//   node scripts/check-db.ts                    (db.json)
//   node scripts/check-db.ts db-corrompu.json
// Node exécute ce fichier TypeScript directement (suppression des types) : d'où l'extension .ts dans l'import.
import { readFileSync } from "node:fs";
import { z } from "zod";
import { BookSchema } from "../src/features/books/api/schemas.ts";

const file = process.argv[2] ?? "db.json";
const DbSchema = z.object({ books: z.array(z.unknown()) });
const { books } = DbSchema.parse(JSON.parse(readFileSync(file, "utf8")));

let refused = 0;
books.forEach((book, index) => {
  const result = BookSchema.safeParse(book);
  if (!result.success) {
    refused += 1;
    console.log(`\nLivre n°${index + 1} refusé :`);
    console.log(z.prettifyError(result.error));
  }
});

console.log(`\n${file} : ${books.length - refused} livres valides, ${refused} refusé(s).`);
process.exitCode = refused === 0 ? 0 : 1;
