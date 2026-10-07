"use client";

import { useMemo, useState } from "react";
import {
  CURRENT_LIBRARY_RESOURCE,
  LIBRARY_RESOURCES,
} from "@/modules/core/data/library";
import type { LibraryCategory } from "@/modules/core/types";

const INITIAL_SAVED_IDS = LIBRARY_RESOURCES.filter(
  (resource) => resource.id !== CURRENT_LIBRARY_RESOURCE.id,
).map((resource) => resource.id);

export function useLibraryShelf() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<LibraryCategory>("All");
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(INITIAL_SAVED_IDS),
  );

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
    setSavedIds((current) => {
      const next = new Set(current);
      next.delete(resourceId);
      return next;
    });
  }

  function restoreSavedResources() {
    setSavedIds(new Set(INITIAL_SAVED_IDS));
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
