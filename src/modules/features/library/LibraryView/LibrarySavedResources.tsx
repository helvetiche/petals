"use client";

import { BookmarkSimple, Books } from "@phosphor-icons/react";
import * as m from "motion/react-m";
import type { LibraryResource } from "@/modules/core/types";
import { LIBRARY_CATEGORY_ICONS } from "./libraryCategoryIcons";
import { unsplashImageSrcSet } from "./libraryImage";

type Props = {
  resources: readonly LibraryResource[];
  hasActiveFilters: boolean;
  hasSavedResources: boolean;
  reduce: boolean | null;
  onRemove: (resourceId: string) => void;
  onClearFilters: () => void;
  onRestore: () => void;
};

export function LibrarySavedResources({
  resources,
  hasActiveFilters,
  hasSavedResources,
  reduce,
  onRemove,
  onClearFilters,
  onRestore,
}: Props) {
  return (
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
            onClick={onClearFilters}
            className="shrink-0 text-xs font-medium text-sage-700 transition-colors hover:text-sage-900 active:scale-[0.98]"
          >
            Clear filters
          </button>
        )}
      </div>

      {resources.length > 0 ? (
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {resources.map((resource, index) => {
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
                        onClick={() => onRemove(resource.id)}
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
            onClick={hasSavedResources ? onClearFilters : onRestore}
            className="mt-5 rounded-full bg-sage-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-sage-800 active:scale-[0.98]"
          >
            {hasSavedResources ? "Clear filters" : "Restore shelf"}
          </button>
        </div>
      )}
    </section>
  );
}
