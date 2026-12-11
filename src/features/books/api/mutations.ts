import { useMutation, useQueryClient } from "@tanstack/react-query";
import { borrowBook, createBook, returnBook } from "./books";
import { bookQueries } from "./queries";
import type { BookInput } from "./schemas";

/** Emprunter : PAS optimiste (le serveur peut refuser), on invalide le cache une fois la réponse reçue. */
export function useBorrowBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bookId, userId }: { bookId: string; userId: string }) => borrowBook(bookId, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}

/** Rendre : mise à jour OPTIMISTE de la liste « Mes emprunts », annulée en cas d'échec. */
export function useReturnBook(userId: string) {
  const queryClient = useQueryClient();
  const { queryKey } = bookQueries.borrowedBy(userId);

  return useMutation({
    mutationFn: (bookId: string) => returnBook(bookId),
    onMutate: async (bookId) => {
      // 1. Une requête en cours ne doit pas écraser notre mise à jour optimiste en arrivant.
      await queryClient.cancelQueries({ queryKey });
      // 2. On garde une photo de la liste pour pouvoir revenir en arrière.
      const previous = queryClient.getQueryData(queryKey);
      // 3. On retire le livre du cache, sans muter le tableau (filter crée un nouveau tableau).
      queryClient.setQueryData(queryKey, (books) => books?.filter((book) => book.id !== bookId));
      return { previous };
    },
    onError: (_error, _bookId, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}

export function useCreateBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: BookInput) => createBook(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}
