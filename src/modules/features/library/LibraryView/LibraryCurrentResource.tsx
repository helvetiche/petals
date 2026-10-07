"use client";

import * as m from "motion/react-m";
import { CURRENT_LIBRARY_RESOURCE } from "@/modules/core/data/library";
import { LIBRARY_CATEGORY_ICONS } from "./libraryCategoryIcons";
import { unsplashImageSrcSet } from "./libraryImage";

type Props = {
  reduce: boolean | null;
};

export function LibraryCurrentResource({ reduce }: Props) {
  const CurrentSubjectIcon =
    LIBRARY_CATEGORY_ICONS[CURRENT_LIBRARY_RESOURCE.subject];

  return (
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
          {CURRENT_LIBRARY_RESOURCE.subject} · {CURRENT_LIBRARY_RESOURCE.format}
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
  );
}
