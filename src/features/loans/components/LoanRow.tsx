import { Link } from "react-router";
import { GenreBadge, type Book } from "@/features/books";
import { cn } from "cn";
import { daysUntil, formatDate, formatDueIn } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";

type LoanRowProps = {
  book: Book;
  onReturn: () => void;
};

export function LoanRow({ book, onReturn }: LoanRowProps) {
  const late = book.dueDate !== null && daysUntil(book.dueDate) < 0;

  return (
    <li className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
      <div className="grid gap-1.5">
        <Link to={`/catalogue/${book.id}`} className="font-semibold underline-offset-4 hover:underline">
          {book.title}
        </Link>
        <GenreBadge genre={book.genre} />
        {book.dueDate && (
          <p className={cn("text-sm", late ? "text-destructive font-medium" : "text-muted-foreground")}>
            {late ? "En retard : " : "À rendre "}
            {formatDueIn(book.dueDate)} ({formatDate(book.dueDate)})
          </p>
        )}
      </div>
      <Button variant="outline" onClick={onReturn}>
        Rendre
      </Button>
    </li>
  );
}
