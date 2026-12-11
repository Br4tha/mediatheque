import type { QueryClient } from "@tanstack/react-query";
import { data, type LoaderFunctionArgs } from "react-router";
import { HttpError } from "@/shared/api/http";
import { bookQueries } from "../api/queries";

/**
 * Le loader démarre le chargement de la fiche DÈS la navigation (avant le rendu de la page).
 * Il a besoin du QueryClient : c'est une fonction qui le reçoit et renvoie le loader.
 * La donnée est rangée dans le cache de TanStack Query : le loader renvoie null.
 */
export function bookLoader(queryClient: QueryClient) {
  return async ({ params }: LoaderFunctionArgs) => {
    try {
      await queryClient.ensureQueryData(bookQueries.detail(params.bookId ?? ""));
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) {
        throw data("Ce livre n'existe pas.", { status: 404 });
      }
      throw error;
    }
    return null;
  };
}
