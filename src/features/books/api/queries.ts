// La factory des requêtes : chaque clé de cache et sa fonction de chargement sont écrites UNE fois.
// Toutes les clés commencent par ["books"] : invalider bookQueries.all() les invalide toutes.
import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { CatalogSearch } from "../search";
import { fetchBook, fetchBooks, fetchBorrowedBy } from "./books";

export const bookQueries = {
  all: () => ["books"] as const,

  list: (filters: CatalogSearch) =>
    queryOptions({
      queryKey: [...bookQueries.all(), "list", filters],
      queryFn: () => fetchBooks(filters),
      placeholderData: keepPreviousData, // on garde l'ancienne page pendant le chargement de la suivante
    }),

  detail: (id: string) =>
    queryOptions({
      queryKey: [...bookQueries.all(), "detail", id],
      queryFn: () => fetchBook(id),
    }),

  borrowedBy: (userId: string) =>
    queryOptions({
      queryKey: [...bookQueries.all(), "borrowedBy", userId],
      queryFn: () => fetchBorrowedBy(userId),
    }),
};
