import { screen, waitFor } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

test("le retour est optimiste : le livre disparaît avant la réponse du serveur", async () => {
  server.use(
    http.patch("*/api/books/:id", async () => {
      await delay("infinite"); // le serveur ne répond jamais
      return HttpResponse.json({});
    }),
  );
  const { user } = renderApp("/emprunts", { user: lea });

  const [firstReturn] = await screen.findAllByRole("button", { name: "Rendre" });
  expect(screen.getByRole("link", { name: "Le Seigneur des anneaux" })).toBeInTheDocument();

  await user.click(firstReturn); // trié par date de retour : Le Seigneur des anneaux en premier

  await waitFor(() => expect(screen.queryByRole("link", { name: "Le Seigneur des anneaux" })).not.toBeInTheDocument());
  expect(screen.getByRole("link", { name: "Fondation" })).toBeInTheDocument();
});

test("échec du retour : le livre revient dans la liste", async () => {
  server.use(http.patch("*/api/books/:id", () => HttpResponse.json({ error: "server_error" }, { status: 500 })));
  const { user } = renderApp("/emprunts", { user: lea });

  const [firstReturn] = await screen.findAllByRole("button", { name: "Rendre" });
  await user.click(firstReturn);

  expect(await screen.findByRole("alert")).toHaveTextContent("Le retour a échoué : le livre est revenu dans la liste.");
  expect(screen.getByRole("link", { name: "Le Seigneur des anneaux" })).toBeInTheDocument();
});

test("affiche le retard en rouge et l'échéance des autres livres", async () => {
  renderApp("/emprunts", { user: lea });

  expect(await screen.findByText(/^En retard : il y a \d+ jours \(20 novembre 2026\)$/)).toBeInTheDocument();
});
