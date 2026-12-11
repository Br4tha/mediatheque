import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { cn } from "cn";
import { formatCount } from "@/shared/lib/format";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";
import { Spinner } from "@/shared/ui/Spinner";
import { bookQueries } from "../api/queries";
import { BookGrid } from "../components/BookGrid";
import { CatalogFilters } from "../components/CatalogFilters";
import { Pagination } from "../components/Pagination";
import { DEFAULT_PARAMS, parseCatalogSearch, type CatalogSearchChanges } from "../search";

export function CatalogPage() {
  // L'URL EST l'état des filtres : pas de useState ici.
  const [params, setParams] = useSearchParams();
  const search = parseCatalogSearch(params);
  const { data, error, isPending, isError, refetch, isPlaceholderData } = useQuery(bookQueries.list(search));

  function changeSearch(changes: CatalogSearchChanges, { replace = false }: { replace?: boolean } = {}) {
    setParams(
      (prev) => {
        for (const [key, value] of Object.entries(changes)) {
          if (value === undefined) continue;
          // Les valeurs vides ou par défaut ne sont pas écrites dans l'URL.
          if (value === "" || value === DEFAULT_PARAMS[key]) prev.delete(key);
          else prev.set(key, value);
        }
        return prev;
      },
      { replace },
    );
  }

  return (
    <Panel title="Catalogue">
      {/* Le schéma « trim » la recherche : on affiche la saisie brute, pour pouvoir taper un espace. */}
      <CatalogFilters search={{ ...search, q: params.get("q") ?? "" }} onChange={changeSearch} />

      {isPending ? (
        <Spinner />
      ) : isError ? (
        <ErrorView message={error.message} onRetry={() => void refetch()} />
      ) : (
        <>
          <p className="text-muted-foreground -mb-2 text-sm">{formatCount(data.items, "livre", "livres")}</p>
          <div className={cn("transition-opacity", isPlaceholderData && "opacity-50")}>
            <BookGrid books={data.data} />
          </div>
          <Pagination
            page={Math.min(search.page, data.pages)}
            pages={data.pages}
            onChange={(page) => changeSearch({ page: String(page) })}
          />
        </>
      )}
    </Panel>
  );
}
