import { inputClassName } from "@/shared/ui/Field";
import { GENRES, GENRE_LABELS } from "../api/schemas";
import { SORTS, SORT_LABELS, type CatalogSearch, type CatalogSearchChanges } from "../search";

type CatalogFiltersProps = {
  search: CatalogSearch;
  onChange: (changes: CatalogSearchChanges, options?: { replace?: boolean }) => void;
};

/**
 * Composant CONTRÔLÉ : il n'a pas de state, il affiche `search` et signale les changements.
 * Il écrit des chaînes ; la page les revalide en relisant l'URL.
 * Tout changement de filtre ramène à la page 1.
 */
export function CatalogFilters({ search, onChange }: CatalogFiltersProps) {
  return (
    <form role="search" className="glass grid gap-4 rounded-2xl p-4 sm:grid-cols-3" onSubmit={(event) => event.preventDefault()}>
      <label className="text-foreground/80 grid gap-1.5 text-sm font-medium">
        Titre
        <input
          type="search"
          className={inputClassName}
          value={search.q}
          onChange={(event) => onChange({ q: event.target.value, page: "1" }, { replace: true })}
        />
      </label>

      <label className="text-foreground/80 grid gap-1.5 text-sm font-medium">
        Genre
        <select
          className={inputClassName}
          value={search.genre}
          onChange={(event) => onChange({ genre: event.target.value, page: "1" })}
        >
          <option value="tous">Tous les genres</option>
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {GENRE_LABELS[genre]}
            </option>
          ))}
        </select>
      </label>

      <label className="text-foreground/80 grid gap-1.5 text-sm font-medium">
        Tri
        <select
          className={inputClassName}
          value={search.sort}
          onChange={(event) => onChange({ sort: event.target.value, page: "1" })}
        >
          {SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {SORT_LABELS[sort]}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}
