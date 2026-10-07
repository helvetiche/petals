// Reading this as: a student learning library, with a calm minimalist language,
// leaning into the existing sage, blush, and editorial visual system.
"use client";

import { LibraryCurrentResource } from "./LibraryCurrentResource";
import { LibrarySavedResources } from "./LibrarySavedResources";
import { LibraryShelfSearch } from "./LibraryShelfSearch";
import { useLibraryShelf } from "./useLibraryShelf";

type Props = {
  reduce: boolean | null;
};

export function LibraryView({ reduce }: Props) {
  const {
    query,
    setQuery,
    category,
    setCategory,
    savedIds,
    filteredResources,
    hasActiveFilters,
    hasSavedResources,
    removeSavedResource,
    restoreSavedResources,
    clearFilters,
  } = useLibraryShelf();

  return (
    <div className="w-full">
      <LibraryCurrentResource reduce={reduce} />
      <LibraryShelfSearch
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        reduce={reduce}
        resultCount={filteredResources.length}
        savedCount={savedIds.size}
      />
      <LibrarySavedResources
        resources={filteredResources}
        hasActiveFilters={hasActiveFilters}
        hasSavedResources={hasSavedResources}
        reduce={reduce}
        onRemove={removeSavedResource}
        onClearFilters={clearFilters}
        onRestore={restoreSavedResources}
      />
    </div>
  );
}
