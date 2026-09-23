// Reading this as: a student learning library, with a calm minimalist language,
// leaning into the existing sage, blush, and editorial visual system.
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpenText,
  BookmarkSimple,
  Books,
  CaretDown,
  ChalkboardTeacher,
  Check,
  Dna,
  FunnelSimple,
  MagnifyingGlass,
  MathOperations,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import {
  CURRENT_LIBRARY_RESOURCE,
  LIBRARY_CATEGORIES,
  LIBRARY_RESOURCES,
} from "@/modules/core/data/library";
import type { LibraryCategory } from "@/modules/core/types";

type Props = {
  reduce: boolean | null;
};

const INITIAL_SAVED_IDS = LIBRARY_RESOURCES.filter(
  (resource) => resource.id !== CURRENT_LIBRARY_RESOURCE.id,
).map((resource) => resource.id);

const CATEGORY_ICONS = {
  All: Books,
  Biology: Dna,
  Mathematics: MathOperations,
  Literature: BookOpenText,
  "Study skills": ChalkboardTeacher,
};

export function LibraryView({ reduce }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<LibraryCategory>("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(INITIAL_SAVED_IDS),
  );
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const CurrentSubjectIcon = CATEGORY_ICONS[CURRENT_LIBRARY_RESOURCE.subject];

  useEffect(() => {
    if (!filterOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setFilterOpen(false);
      filterButtonRef.current?.focus();
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [filterOpen]);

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

  function selectCategory(nextCategory: LibraryCategory) {
    setCategory(nextCategory);
    setFilterOpen(false);
    filterButtonRef.current?.focus();
  }

  function clearFilters() {
    setQuery("");
    setCategory("All");
    setFilterOpen(false);
  }

  return (
    <div className="w-full">
      <m.section
        aria-labelledby="current-resource-title"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="grid overflow-hidden rounded-[24px] border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(26,30,29,0.04)] md:grid-cols-[1.08fr_0.92fr]"
      >
        <div className="relative min-h-64 overflow-hidden bg-sage-50 md:min-h-[330px]">
          <img
            src={CURRENT_LIBRARY_RESOURCE.image}
            alt="Biology study materials in a bright lab"
            className="absolute inset-0 object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent md:bg-linear-to-r md:from-transparent md:to-black/10" />
          <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-ink-700 shadow-sm backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-sage-600" />
            Currently reading
          </span>
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-sage-700">
            <CurrentSubjectIcon size={13} weight="regular" aria-hidden="true" />
            {CURRENT_LIBRARY_RESOURCE.subject} ·{" "}
            {CURRENT_LIBRARY_RESOURCE.format}
          </p>
          <h2
            id="current-resource-title"
            className="mt-2 max-w-[18ch] text-2xl font-semibold leading-[1.12] tracking-[-0.035em] text-ink-900 sm:text-3xl"
          >
            {CURRENT_LIBRARY_RESOURCE.title}
          </h2>
          <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-ink-500">
            {CURRENT_LIBRARY_RESOURCE.summary}
          </p>

          {CURRENT_LIBRARY_RESOURCE.progress !== undefined && (
            <div className="mt-7">
              <div className="mb-2.5 flex items-center justify-between gap-4 text-xs text-ink-500">
                <span>{CURRENT_LIBRARY_RESOURCE.progressLabel}</span>
                <span className="font-mono font-medium text-ink-700">
                  {CURRENT_LIBRARY_RESOURCE.progress}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Reading progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={CURRENT_LIBRARY_RESOURCE.progress}
                className="h-1.5 overflow-hidden rounded-full bg-black/[0.07]"
              >
                <div
                  className="h-full rounded-full bg-sage-700"
                  style={{
                    width: `${CURRENT_LIBRARY_RESOURCE.progress}%`,
                  }}
                />
              </div>
              <p className="mt-3 text-xs text-ink-500">About 12 minutes left</p>
            </div>
          )}
        </div>
      </m.section>

      <section
        aria-label="Library search and filters"
        className="mt-8 rounded-[20px] border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(26,30,29,0.03)] sm:p-5"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <label
              htmlFor="library-search"
              className="text-sm font-medium tracking-[-0.01em] text-ink-900"
            >
              Search your library
            </label>
            <p id="library-search-help" className="mt-0.5 text-xs text-ink-500">
              Find a title, subject, or resource type.
            </p>
          </div>
          <p aria-live="polite" className="text-xs font-medium text-ink-500">
            {filteredResources.length} of {savedIds.size} saved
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
              id="library-search"
              type="search"
              aria-describedby="library-search-help"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search saved resources"
              className="h-11 w-full rounded-2xl border border-black/[0.08] bg-blush-50/45 pl-11 pr-11 text-base text-ink-900 placeholder:text-ink-500 focus:border-sage-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sage-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear library search"
                className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-black/[0.05] hover:text-ink-700 active:scale-[0.96]"
              >
                <X size={14} weight="bold" />
              </button>
            )}
          </div>

          <div className="relative self-end">
            <button
              ref={filterButtonRef}
              id="library-filter-trigger"
              type="button"
              aria-haspopup="menu"
              aria-expanded={filterOpen}
              aria-controls="library-filter-menu"
              onClick={() => setFilterOpen((open) => !open)}
              className={cn(
                "inline-flex h-11 items-center gap-2.5 rounded-full border px-4 text-sm font-medium transition-colors active:scale-[0.98]",
                filterOpen || category !== "All"
                  ? "border-sage-700 bg-sage-700 text-white"
                  : "border-black/[0.08] bg-white text-ink-700 hover:border-black/15 hover:bg-blush-50",
              )}
            >
              <FunnelSimple
                size={15}
                weight="regular"
                aria-hidden="true"
                className={cn(
                  filterOpen || category !== "All"
                    ? "text-white/75"
                    : "text-ink-500",
                )}
              />
              <span>{category === "All" ? "Filter" : category}</span>
              <CaretDown
                size={12}
                weight="bold"
                aria-hidden="true"
                className={cn(
                  "transition-transform duration-200",
                  filterOpen ? "rotate-180" : "rotate-0",
                  filterOpen || category !== "All"
                    ? "text-white/65"
                    : "text-ink-300",
                )}
              />
            </button>

            {filterOpen && (
              <button
                type="button"
                className="fixed inset-0 z-10 cursor-default"
                onClick={() => setFilterOpen(false)}
                aria-label="Close subject filter"
                tabIndex={-1}
              />
            )}

            <AnimatePresence>
              {filterOpen && (
                <m.div
                  id="library-filter-menu"
                  role="menu"
                  aria-labelledby="library-filter-trigger"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.18 }}
                  className="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-[20px] border border-black/[0.08] bg-white p-1.5 shadow-[0_16px_40px_rgba(26,30,29,0.10)]"
                >
                  <p className="px-3 pb-1.5 pt-2 text-xs font-medium text-ink-500">
                    Filter by subject
                  </p>
                  <div className="flex flex-col gap-0.5">
                    {LIBRARY_CATEGORIES.map((item) => {
                      const active = item === category;
                      const CategoryIcon = CATEGORY_ICONS[item];

                      return (
                        <button
                          key={item}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => selectCategory(item)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-full px-3 py-2.5 text-left text-sm transition-colors active:scale-[0.98]",
                            active
                              ? "bg-sage-700 text-white"
                              : "text-ink-700 hover:bg-blush-50",
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <CategoryIcon
                              size={15}
                              weight="regular"
                              aria-hidden="true"
                              className={cn(
                                "shrink-0",
                                active ? "text-white/75" : "text-ink-500",
                              )}
                            />
                            <span>{item}</span>
                          </span>
                          {active && <Check size={14} weight="bold" />}
                        </button>
                      );
                    })}
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section aria-labelledby="saved-resources-title" className="mt-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2
              id="saved-resources-title"
              className="text-lg font-semibold tracking-[-0.025em] text-ink-900"
            >
              Saved resources
            </h2>
            <p className="mt-1 text-xs text-ink-500">
              Your notes, readings, and quick references.
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="shrink-0 text-xs font-medium text-sage-700 transition-colors hover:text-sage-900 active:scale-[0.98]"
            >
              Clear filters
            </button>
          )}
        </div>

        {filteredResources.length > 0 ? (
          <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredResources.map((resource, index) => {
              const SubjectIcon = CATEGORY_ICONS[resource.subject];

              return (
                <m.li
                  key={resource.id}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{
                    duration: 0.36,
                    delay: reduce ? 0 : index * 0.035,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <article className="flex h-full min-h-40 gap-4 rounded-[20px] border border-black/[0.06] bg-white p-3 shadow-[0_1px_2px_rgba(26,30,29,0.03)] transition-[border-color,box-shadow] hover:border-black/10 hover:shadow-[0_10px_28px_rgba(26,30,29,0.06)]">
                    <div className="relative h-32 w-24 shrink-0 overflow-hidden rounded-[14px] bg-sage-50 sm:h-36 sm:w-28">
                      <img
                        src={resource.image}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col py-1 pr-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-sage-700">
                          <SubjectIcon
                            size={13}
                            weight="regular"
                            aria-hidden="true"
                          />
                          {resource.subject}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeSavedResource(resource.id)}
                          aria-label={`Remove ${resource.title} from saved resources`}
                          className="-mr-1 -mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-ink-300 transition-colors hover:bg-blush-50 hover:text-ink-700 active:scale-[0.96]"
                        >
                          <BookmarkSimple size={17} weight="fill" />
                        </button>
                      </div>

                      <h3 className="mt-1.5 line-clamp-2 text-base font-semibold leading-[1.25] tracking-[-0.02em] text-ink-900">
                        {resource.title}
                      </h3>
                      <p className="mt-1.5 truncate text-xs text-ink-500">
                        {resource.source}
                      </p>

                      <div className="mt-auto flex items-center gap-2 pt-3 text-xs text-ink-500">
                        <span>{resource.format}</span>
                        <span aria-hidden="true">·</span>
                        <span>{resource.length}</span>
                      </div>
                    </div>
                  </article>
                </m.li>
              );
            })}
          </ul>
        ) : (
          <div className="rounded-[20px] border border-dashed border-blush-200 bg-white px-6 py-12 text-center">
            <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-blush-50 text-sage-700 ring-1 ring-blush-200">
              <Books size={20} weight="regular" />
            </span>
            <h3 className="mt-4 text-sm font-semibold tracking-[-0.01em] text-ink-900">
              {hasSavedResources
                ? "No resources match"
                : "Your saved shelf is empty"}
            </h3>
            <p className="mx-auto mt-1.5 max-w-[38ch] text-xs leading-relaxed text-ink-500">
              {hasSavedResources
                ? "Try another search or choose a different subject."
                : "Restore the sample resources to continue exploring your library."}
            </p>
            <button
              type="button"
              onClick={hasSavedResources ? clearFilters : restoreSavedResources}
              className="mt-5 rounded-full bg-sage-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-sage-800 active:scale-[0.98]"
            >
              {hasSavedResources ? "Clear filters" : "Restore library"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
