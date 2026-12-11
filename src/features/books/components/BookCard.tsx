import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/shared/ui/button";
import { bookQueries } from "../api/queries";
import type { Book } from "../api/schemas";
import { Availability } from "./Availability";
import { GenreBadge } from "./GenreBadge";

type BookCardProps = {
  book: Book;
};

export function BookCard({ book }: BookCardProps) {
  // State local : seule cette carte a besoin de savoir si ses détails sont ouverts.
  const [showDetails, setShowDetails] = useState(false);
  const queryClient = useQueryClient();

  // Préchargement « à l'intention » : dès le survol (ou le focus clavier) du lien.
  function prefetch() {
    void queryClient.prefetchQuery(bookQueries.detail(book.id));
  }

  return (
    <article className="glass grid grid-rows-[auto_auto_auto_1fr_auto] gap-2.5 rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <h2 className="text-base leading-snug font-semibold">{book.title}</h2>
      <GenreBadge genre={book.genre} />
      <p className="text-muted-foreground text-sm">{book.author}</p>
      <Availability book={book} />

      {showDetails && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-xl bg-black/[0.03] p-3 text-sm dark:bg-white/5">
          <dt className="text-muted-foreground">Année</dt>
          <dd>{book.year}</dd>
          <dt className="text-muted-foreground">ISBN</dt>
          <dd>{book.isbn}</dd>
        </dl>
      )}

      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-white/50 pt-3 dark:border-white/10">
        <Button variant="ghost" size="sm" aria-expanded={showDetails} onClick={() => setShowDetails((shown) => !shown)}>
          {showDetails ? "Moins d'infos" : "Plus d'infos"}
        </Button>
        <Link
          to={`/catalogue/${book.id}`}
          onMouseEnter={prefetch}
          onFocus={prefetch}
          className="text-primary text-sm font-medium underline-offset-4 hover:underline focus-visible:underline"
        >
          Voir la fiche
        </Link>
      </div>
    </article>
  );
}
