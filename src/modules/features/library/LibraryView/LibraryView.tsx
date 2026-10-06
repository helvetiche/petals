// Reading this as: a student learning library, with a calm minimalist language,
// leaning into the existing sage, blush, and editorial visual system.
"use client";

import { useMemo, useState } from "react";
import {
  BookmarkSimple,
  Books,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import * as m from "motion/react-m";
import {
  CURRENT_LIBRARY_RESOURCE,
  LIBRARY_RESOURCES,
} from "@/modules/core/data/library";
import type { LibraryCategory } from "@/modules/core/types";
import { SubjectFilter } from "./SubjectFilter";
import { LIBRARY_CATEGORY_ICONS } from "./libraryCategoryIcons";

type Props = {
  reduce: boolean | null;
};

function unsplashImageSrcSet(url: string, widths: number[]): string {
  return widths
    .map((width) => `${url.replace(/w=\d+/, `w=${width}`)} ${width}w`)
    .join(", ");
}

const INITIAL_SAVED_IDS = LIBRARY_RESOURCES.filter(
  (resource) => resource.id !== CURRENT_LIBRARY_RESOURCE.id,
).map((resource) => resource.id);

export function LibraryView({ reduce }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<LibraryCategory>("All");
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(INITIAL_SAVED_IDS),
  );
  const CurrentSubjectIcon =
    LIBRARY_CATEGORY_ICONS[CURRENT_LIBRARY_RESOURCE.subject];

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
            srcSet={unsplashImageSrcSet(
              CURRENT_LIBRARY_RESOURCE.image,
              [480, 900, 1400],
            )}
            sizes="(min-width: 768px) 55vw, 100vw"
            alt="Biology study materials in a bright lab"
            className="absolute inset-0 object-cover"
            loading="eager"
            decoding="async"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent md:bg-linear-to-r md:from-transparent md:to-black/10" />
          <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-ink-700 shadow-sm">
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
              <p className="mt-3 text-xs text-ink-500">
                Shared by a fellow learner
              </p>
            </div>
          )}
        </div>
      </m.section>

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
              id="shelf-search"
              type="search"
              aria-describedby="shelf-search-help"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search saved resources"
              className="h-11 w-full rounded-2xl border border-black/[0.08] bg-blush-50/45 pl-11 pr-11 text-base text-ink-900 placeholder:text-ink-500 focus:border-sage-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sage-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear shelf search"
                className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-black/[0.05] hover:text-ink-700 active:scale-[0.96]"
              >
                <X size={14} weight="bold" />
              </button>
            )}
          </div>

          <SubjectFilter
            value={category}
            onChange={setCategory}
            reduce={reduce}
          />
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
              const SubjectIcon = LIBRARY_CATEGORY_ICONS[resource.subject];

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
                        srcSet={unsplashImageSrcSet(resource.image, [360, 700])}
                        sizes="(min-width: 640px) 112px, 96px"
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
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
                : "Restore the sample resources to continue exploring your shelf."}
            </p>
            <button
              type="button"
              onClick={hasSavedResources ? clearFilters : restoreSavedResources}
              className="mt-5 rounded-full bg-sage-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-sage-800 active:scale-[0.98]"
            >
              {hasSavedResources ? "Clear filters" : "Restore shelf"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
