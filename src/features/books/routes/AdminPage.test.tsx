import { screen, waitFor, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { admin, lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";

async function openForm() {
  const rendered = renderApp("/admin", { user: admin });
  await rendered.user.click(await screen.findByRole("button", { name: "Nouveau livre" }));
  const dialog = await screen.findByRole("dialog", { name: "Nouveau livre" });
  return { ...rendered, dialog };
}

test("un lecteur est redirigé vers le catalogue", async () => {
  const { router } = renderApp("/admin", { user: lea });

  await waitFor(() => expect(router.state.location.pathname).toBe("/catalogue"));
  expect(screen.queryByRole("link", { name: "Administration" })).not.toBeInTheDocument();
});

test("un formulaire vide affiche les erreurs de chaque champ", async () => {
  const { user, dialog } = await openForm();

  await user.click(within(dialog).getByRole("button", { name: "Ajouter le livre" }));

  expect(await within(dialog).findByText("Titre obligatoire")).toBeInTheDocument();
  expect(within(dialog).getByText("Auteur obligatoire")).toBeInTheDocument();
  expect(within(dialog).getByText("L'ISBN compte 13 chiffres")).toBeInTheDocument();
  expect(within(dialog).getByText("Année obligatoire")).toBeInTheDocument();
  expect(within(dialog).getByLabelText("Titre")).toHaveAttribute("aria-invalid", "true");
});

async function fillForm(user: Awaited<ReturnType<typeof openForm>>["user"], dialog: HTMLElement, isbn: string) {
  await user.type(within(dialog).getByLabelText("Titre"), "Les Fourmis");
  await user.type(within(dialog).getByLabelText("Auteur"), "Bernard Werber");
  await user.type(within(dialog).getByLabelText("ISBN"), isbn);
  await user.type(within(dialog).getByLabelText("Année"), "1991");
  await user.selectOptions(within(dialog).getByLabelText("Genre"), "sf");
  await user.click(within(dialog).getByRole("button", { name: "Ajouter le livre" }));
}

test("un ISBN déjà présent est signalé sur le champ (erreur du serveur)", async () => {
  const { user, dialog } = await openForm();

  await fillForm(user, dialog, "9782625276015"); // l'ISBN de Dune

  expect(await within(dialog).findByText("Cet ISBN est déjà au catalogue")).toBeInTheDocument();
});

test("création réussie : la modale se ferme et la fiche s'ouvre", async () => {
  const { user, dialog, router } = await openForm();

  await fillForm(user, dialog, "9782253063339");

  expect(await screen.findByRole("heading", { level: 1, name: "Les Fourmis" })).toBeInTheDocument();
  expect(router.state.location.pathname).toMatch(/^\/catalogue\/\d+$/);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
