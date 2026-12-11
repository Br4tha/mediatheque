import type { Book } from "../api/schemas";
import { BookCard } from "./BookCard";

type BookGridProps = {
  books: readonly Book[];
};

export function BookGrid({ books }: BookGridProps) {
  if (books.length === 0) {
    return <p className="text-muted-foreground">Aucun livre ne correspond.</p>;
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
