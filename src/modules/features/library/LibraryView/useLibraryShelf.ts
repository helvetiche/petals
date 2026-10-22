import { useMemo, useState } from "react";
import {
  CURRENT_LIBRARY_RESOURCE,
  LIBRARY_RESOURCES,
} from "@/modules/core/data/library";
import type { LibraryCategory } from "@/modules/core/types";
import {
  DEFAULT_SAVED_IDS,
  readSavedIds,
  writeSavedIds,
} from "./libraryShelfStorage";

export function useLibraryShelf() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<LibraryCategory>("All");
  const [savedIds, setSavedIds] = useState<Set<string>>(() => readSavedIds());

  const filteredResources = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return LIBRARY_RESOURCES.filter((resource) => {
      if (resource.id === CURRENT_LIBRARY_RESOURCE.id) return false;
      if (!savedIds.has(resource.id)) return false;
      if (category !== "All" && resource.subject !== category) return false;
      if (!normalizedQuery) return true;

      return [
        resource.title,
        resource.subject,
        resource.format,
        resource.source,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [category, query, savedIds]);

  const hasActiveFilters = query.trim().length > 0 || category !== "All";
  const hasSavedResources = savedIds.size > 0;

  function removeSavedResource(resourceId: string) {
    const next = new Set(savedIds);
    next.delete(resourceId);
    writeSavedIds(next);
    setSavedIds(next);
  }

  function restoreSavedResources() {
    const next = new Set(DEFAULT_SAVED_IDS);
    writeSavedIds(next);
    setSavedIds(next);
  }

  function clearFilters() {
    setQuery("");
    setCategory("All");
  }

  return {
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
  };
}
