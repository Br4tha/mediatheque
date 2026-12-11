import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router";
import { useAuthStore } from "@/features/auth";
import { HttpError } from "@/shared/api/http";
import { formatDueIn } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { useBorrowBook } from "../api/mutations";
import { bookQueries } from "../api/queries";
import { Availability } from "../components/Availability";
import { GenreBadge } from "../components/GenreBadge";

const BORROW_ERRORS: Record<string, string> = {
  already_borrowed: "Quelqu'un vient d'emprunter ce livre.",
  loan_limit: "Vous avez déjà 3 emprunts : rendez un livre d'abord.",
};

function borrowErrorMessage(error: Error): string {
  if (error instanceof HttpError && error.code && error.code in BORROW_ERRORS) {
    return BORROW_ERRORS[error.code];
  }
  return "L'emprunt a échoué, réessayez.";
}

export function BookPage() {
  const { bookId = "" } = useParams();
  // Le loader a déjà rempli le cache : data est toujours défini (pas de return anticipé).
  const { data: book } = useSuspenseQuery(bookQueries.detail(bookId));
  const user = useAuthStore((state) => state.user);
  const borrow = useBorrowBook();
  const location = useLocation();

  const borrowedByMe = user !== null && book.borrowedBy === user.id;

  return (
    <article className="glass grid max-w-2xl gap-4 rounded-3xl p-8">
      <Link to="/catalogue" className="text-primary w-fit text-sm underline-offset-4 hover:underline">
        ← Retour au catalogue
      </Link>
      <h1 className="text-4xl font-semibold tracking-tight">{book.title}</h1>
      <GenreBadge genre={book.genre} />
      <p className="text-muted-foreground text-lg">
        {book.author}, {book.year}
      </p>

      {borrowedByMe && book.dueDate ? (
        <p className="font-medium text-emerald-700 dark:text-emerald-400">
          Vous avez emprunté ce livre : à rendre {formatDueIn(book.dueDate)}.
        </p>
      ) : (
        <Availability book={book} />
      )}

      {!book.borrowedBy &&
        (user ? (
          <Button
            size="lg"
            className="w-fit px-5"
            disabled={borrow.isPending}
            onClick={() => borrow.mutate({ bookId: book.id, userId: user.id })}
          >
            {borrow.isPending ? "Emprunt…" : "Emprunter"}
          </Button>
        ) : (
          <Link
            to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
            className="text-primary w-fit font-medium underline-offset-4 hover:underline"
          >
            Se connecter pour emprunter
          </Link>
        ))}

      {borrow.isError && (
        <p role="alert" className="text-destructive">
          {borrowErrorMessage(borrow.error)}
        </p>
      )}
    </article>
  );
}
