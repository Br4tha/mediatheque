import { Button } from "@/shared/ui/button";

type PaginationProps = {
  page: number;
  pages: number;
  onChange: (page: number) => void;
};

export function Pagination({ page, pages, onChange }: PaginationProps) {
  if (pages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-4 pt-2">
      <Button variant="outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Précédente
      </Button>
      <p className="text-muted-foreground text-sm tabular-nums">
        Page {page} sur {pages}
      </p>
      <Button variant="outline" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Suivante
      </Button>
    </nav>
  );
}
