"use client";

import { MagnifyingGlass, X } from "@phosphor-icons/react";
import type { LibraryCategory } from "@/modules/core/types";
import { SubjectFilter } from "./SubjectFilter";

type Props = {
  query: string;
  onQueryChange: (value: string) => void;
  category: LibraryCategory;
  onCategoryChange: (value: LibraryCategory) => void;
  reduce: boolean | null;
  resultCount: number;
  savedCount: number;
};

export function LibraryShelfSearch({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  reduce,
  resultCount,
  savedCount,
}: Props) {
  return (
    <section
      aria-label="My Shelf search and filters"
      className="mt-8 rounded-[20px] border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(26,30,29,0.03)] sm:p-5"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <label
            htmlFor="shelf-search"
            className="text-sm font-medium tracking-[-0.01em] text-ink-900"
          >
            Search your shelf
          </label>
          <p id="shelf-search-help" className="mt-0.5 text-xs text-ink-500">
            Find a title, subject, or resource type.
          </p>
        </div>
        <p aria-live="polite" className="text-xs font-medium text-ink-500">
          {resultCount} of {savedCount} saved
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <MagnifyingGlass
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-300"
          />
          <input
            id="shelf-search"
            type="search"
            aria-describedby="shelf-search-help"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search saved resources"
            className="h-11 w-full rounded-2xl border border-black/[0.08] bg-blush-50/45 pl-11 pr-11 text-base text-ink-900 placeholder:text-ink-500 focus:border-sage-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sage-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear shelf search"
              className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-black/[0.05] hover:text-ink-700 active:scale-[0.96]"
            >
              <X size={14} weight="bold" />
            </button>
          )}
        </div>

        <SubjectFilter
          value={category}
          onChange={onCategoryChange}
          reduce={reduce}
        />
      </div>
    </section>
  );
}
