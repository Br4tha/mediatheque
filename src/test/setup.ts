import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { useAuthStore } from "@/features/auth";
import { resetBooks } from "./handlers";
import { server } from "./server";

// Toute requête sans handler fait échouer le test (pas d'appel réseau réel).
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

afterEach(() => {
  cleanup();
  server.resetHandlers(); // retire les handlers ajoutés par un test (server.use)
  resetBooks();
  useAuthStore.setState({ user: null });
  localStorage.clear();
});

afterAll(() => server.close());
