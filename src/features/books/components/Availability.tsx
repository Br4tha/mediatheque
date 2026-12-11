import { formatDate } from "@/shared/lib/format";
import type { Book } from "../api/schemas";

type AvailabilityProps = {
  // Pick : le composant ne demande que ce dont il a besoin.
  book: Pick<Book, "borrowedBy" | "dueDate">;
};

export function Availability({ book }: AvailabilityProps) {
  if (!book.borrowedBy) {
    return (
      <p className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />
        Disponible
      </p>
    );
  }
  return (
    <p className="text-muted-foreground flex items-center gap-2 text-sm">
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-amber-500" />
      {book.dueDate ? `Emprunté, retour prévu le ${formatDate(book.dueDate)}` : "Emprunté"}
    </p>
  );
}
