import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

test("affiche le catalogue", async () => {
  renderApp("/catalogue");

  expect(await screen.findByRole("heading", { name: "Dune" })).toBeInTheDocument();
  expect(screen.getByText("4 livres")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Le Petit Prince" })).toBeInTheDocument();
});

test("filtre par genre et écrit le filtre dans l'URL", async () => {
  const { user, router } = renderApp("/catalogue");
  await screen.findByRole("heading", { name: "Dune" });

  await user.selectOptions(screen.getByLabelText("Genre"), "sf");

  expect(await screen.findByText("2 livres")).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Le Petit Prince" })).not.toBeInTheDocument();
  expect(router.state.location.search).toBe("?genre=sf");
});

test("relit le filtre depuis l'URL", async () => {
  renderApp("/catalogue?genre=sf&sort=-year");

  expect(await screen.findByText("2 livres")).toBeInTheDocument();
  expect(screen.getByLabelText("Genre")).toHaveValue("sf");
  expect(screen.getByLabelText("Tri")).toHaveValue("-year");
  const titles = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
  expect(titles).toEqual(["Dune", "Fondation"]); // 1965 puis 1951
});

test("affiche une erreur 500 et permet de réessayer", async () => {
  server.use(http.get("*/api/books", () => HttpResponse.json({ error: "server_error" }, { status: 500 }), { once: true }));
  const { user } = renderApp("/catalogue");

  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("Erreur 500");

  await user.click(within(alert).getByRole("button", { name: "Réessayer" }));
  expect(await screen.findByRole("heading", { name: "Dune" })).toBeInTheDocument();
});

test("affiche « Page introuvable » pour une fiche inexistante (404)", async () => {
  renderApp("/catalogue/999");

  expect(await screen.findByRole("heading", { name: "Page introuvable" })).toBeInTheDocument();
  expect(screen.getByText("Ce livre n'existe pas.")).toBeInTheDocument();
  // L'erreur s'affiche dans le layout : l'en-tête est toujours là.
  expect(screen.getByRole("link", { name: "Médiathèque" })).toBeInTheDocument();
});
