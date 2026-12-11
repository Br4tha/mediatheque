import { QueryClient } from "@tanstack/react-query";

// Créé hors de tout composant : un seul cache pour toute l'application.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10_000, // une donnée reste « fraîche » 10 s : pas de nouvelle requête pendant ce temps
    },
  },
});
