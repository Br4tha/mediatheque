import { useQuery } from "@tanstack/react-query";
import { bookQueries } from "@/features/books";

type LoanCountProps = {
  userId: string;
};

/** Le nombre d'emprunts est une donnée SERVEUR : il vient du cache de TanStack Query, pas d'un store. */
export function LoanCount({ userId }: LoanCountProps) {
  const { data } = useQuery(bookQueries.borrowedBy(userId));
  if (data === undefined) return null;

  return (
    <span className="bg-primary text-primary-foreground ml-1.5 inline-grid min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums" aria-label={`${data.length} en cours`}>
      {data.length}
    </span>
  );
}
