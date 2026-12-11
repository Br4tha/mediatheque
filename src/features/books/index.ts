// API publique de la feature « books » : le reste de l'application n'importe QUE d'ici.
export { bookQueries } from "./api/queries";
export { useReturnBook } from "./api/mutations";
export type { Book } from "./api/schemas";
export { GenreBadge } from "./components/GenreBadge";
export { CatalogPage } from "./routes/CatalogPage";
export { BookPage } from "./routes/BookPage";
export { bookLoader } from "./routes/book-loader";

/** La page d'administration est chargée à la demande (un fichier JS séparé). */
export const loadAdminPage = () => import("./routes/AdminPage");
