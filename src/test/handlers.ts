// Un mini json-server en mémoire pour les tests : mêmes URL, mêmes règles que server.mjs.
import { http, HttpResponse } from "msw";
import type { User } from "@/features/auth";
import type { Book } from "@/features/books";

export const lea: User = { id: "u2", email: "lea@mediatheque.fr", name: "Léa Martin", role: "member" };
export const admin: User = { id: "u1", email: "admin@mediatheque.fr", name: "Camille Admin", role: "admin" };

const PASSWORDS: Record<string, { user: User; password: string }> = {
  [lea.email]: { user: lea, password: "lea" },
  [admin.email]: { user: admin, password: "admin" },
};

const INITIAL_BOOKS: readonly Book[] = [
  { id: "11", isbn: "9782625276015", title: "Dune", author: "Frank Herbert", genre: "sf", year: 1965, borrowedBy: null, dueDate: null },
  { id: "12", isbn: "9782895559795", title: "Fondation", author: "Isaac Asimov", genre: "sf", year: 1951, borrowedBy: "u2", dueDate: "2026-12-20" },
  { id: "17", isbn: "9782842684655", title: "Le Seigneur des anneaux", author: "J. R. R. Tolkien", genre: "fantasy", year: 1954, borrowedBy: "u2", dueDate: "2026-11-20" },
  { id: "25", isbn: "9782962459577", title: "Le Petit Prince", author: "Antoine de Saint-Exupéry", genre: "jeunesse", year: 1943, borrowedBy: null, dueDate: null },
];

let books: Book[] = [];

/** Remet les données dans leur état initial (appelé après chaque test). */
export function resetBooks() {
  books = INITIAL_BOOKS.map((book) => ({ ...book }));
}
resetBooks();

function sortBooks(list: Book[], sort: string | null): Book[] {
  if (!sort) return list;
  const descending = sort.startsWith("-");
  const field = (descending ? sort.slice(1) : sort) as keyof Book;
  return list.toSorted((a, b) => {
    const order = String(a[field] ?? "").localeCompare(String(b[field] ?? ""), "fr", { numeric: true });
    return descending ? -order : order;
  });
}

let nextId = 100;

export const handlers = [
  http.get("*/api/books", ({ request }) => {
    const params = new URL(request.url).searchParams;
    const contains = params.get("title:contains")?.toLowerCase();
    const genre = params.get("genre");
    const borrowedBy = params.get("borrowedBy");

    const filtered = sortBooks(
      books.filter(
        (book) =>
          (!contains || book.title.toLowerCase().includes(contains)) &&
          (!genre || book.genre === genre) &&
          (!borrowedBy || book.borrowedBy === borrowedBy),
      ),
      params.get("_sort"),
    );

    const page = params.get("_page");
    if (!page) return HttpResponse.json(filtered);

    const perPage = Number(params.get("_per_page") ?? 10);
    const pages = Math.max(1, Math.ceil(filtered.length / perPage));
    const current = Math.min(Math.max(1, Number(page)), pages);
    return HttpResponse.json({
      first: 1,
      prev: current > 1 ? current - 1 : null,
      next: current < pages ? current + 1 : null,
      last: pages,
      pages,
      items: filtered.length,
      data: filtered.slice((current - 1) * perPage, current * perPage),
    });
  }),

  http.get("*/api/books/:id", ({ params }) => {
    const book = books.find((b) => b.id === params.id);
    return book ? HttpResponse.json(book) : HttpResponse.json({}, { status: 404 });
  }),

  http.post("*/api/books", async ({ request }) => {
    const body = (await request.json()) as Omit<Book, "id" | "borrowedBy" | "dueDate">;
    if (books.some((b) => b.isbn === body.isbn)) {
      return HttpResponse.json({ error: "isbn_taken" }, { status: 409 });
    }
    const book: Book = { ...body, id: String(nextId++), borrowedBy: null, dueDate: null };
    books.push(book);
    return HttpResponse.json(book, { status: 201 });
  }),

  http.patch("*/api/books/:id", async ({ params, request }) => {
    const body = (await request.json()) as Partial<Book>;
    const book = books.find((b) => b.id === params.id);
    if (!book) return HttpResponse.json({ error: "not_found" }, { status: 404 });
    if (body.borrowedBy) {
      if (book.borrowedBy) return HttpResponse.json({ error: "already_borrowed" }, { status: 409 });
      if (books.filter((b) => b.borrowedBy === body.borrowedBy).length >= 3) {
        return HttpResponse.json({ error: "loan_limit" }, { status: 409 });
      }
    }
    Object.assign(book, body, { id: book.id });
    return HttpResponse.json(book);
  }),

  http.post("*/api/login", async ({ request }) => {
    const { email, password } = (await request.json()) as { email: string; password: string };
    const account = PASSWORDS[email];
    return account && account.password === password
      ? HttpResponse.json(account.user)
      : HttpResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }),
];
