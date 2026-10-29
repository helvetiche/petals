import { useEffect, useState } from "react";
import { Hammer, ImageSquare, Plus } from "@phosphor-icons/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { useAssetUrl } from "@/modules/features/builder/assetUrls";
import { hashForMaterial } from "@/modules/features/builder/materialId";
import {
  listDraftSummaries,
  type DraftSummary,
} from "@/modules/features/builder/quizDb";

type Props = {
  reduce: boolean | null;
  /** Re-read the shelf when the route changes (e.g. back from the builder). */
  refreshKey?: string;
};

/**
 * ContinueCard — the learner's most recent material, pulled from the real
 * shelf rather than a placeholder lesson. The cover, copy and counts are all
 * whatever actually exists in the draft; if nothing exists yet, it becomes the
 * front door to the builder instead of pretending there is work to resume.
 */
export function ContinueCard({ reduce, refreshKey }: Props) {
  const [summary, setSummary] = useState<DraftSummary | null | undefined>(
    undefined,
  );
  const coverUrl = useAssetUrl(summary?.coverImageId ?? "");

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [latest] = await listDraftSummaries();
        if (!cancelled) setSummary(latest ?? null);
      } catch {
        if (!cancelled) setSummary(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  if (summary === undefined) return null;

  const enterBuilder = (id?: string) => {
    window.location.hash = id ? hashForMaterial(id) : "#/builder";
  };

  if (summary === null) {
    return (
      <m.article
        initial={reduce ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.05 }}
        aria-label="Start a material card"
        className="shelf-card col-span-12 overflow-hidden rounded-[24px] bg-white p-5 sm:p-7 lg:p-8"
      >
        <h2 className="max-w-[25ch] font-serif text-[22px] font-semibold leading-[1.18] tracking-[-0.02em] text-ink-900 sm:text-[24px]">
          Your first material starts here
        </h2>
        <p className="mt-2 max-w-[45ch] text-[13px] leading-relaxed text-ink-500">
          Build a quiz and it will wait for you on this card, exactly where you
          left it.
        </p>
        <button
          type="button"
          onClick={() => enterBuilder()}
          className="mt-6 inline-flex h-9 w-fit items-center gap-2 rounded-xl bg-sage-700 px-4 text-[13px] font-medium text-white transition hover:bg-sage-800 active:scale-[0.98]"
        >
          <Plus size={13} weight="bold" aria-hidden="true" />
          Create material
        </button>
      </m.article>
    );
  }

  const title = summary.title.trim() || "Untitled material";
  const blurb =
    summary.description.trim() ||
    summary.preview.trim() ||
    "Pick up where you left off.";
  const hasCover = Boolean(summary.coverImageId);

  return (
    <m.article
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: 0.05 }}
      aria-label="Recent material card"
      className="shelf-card col-span-12 overflow-hidden rounded-[24px] bg-white"
    >
      <figure
        className={cn(
          "relative w-full overflow-hidden bg-blush-50",
          hasCover ? "h-[210px] sm:h-[250px]" : "p-4",
        )}
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={`${title} cover`}
            className="h-full w-full object-cover"
            width={1200}
            height={600}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        ) : hasCover ? (
          <span
            aria-hidden="true"
            className="block h-full w-full animate-pulse bg-blush-100 motion-reduce:animate-none"
          />
        ) : (
          <span className="flex h-full min-h-[168px] w-full items-center justify-center rounded-2xl border-2 border-dashed border-[#b8c9b5] bg-blush-50 text-ink-300">
            <ImageSquare size={26} weight="regular" aria-hidden="true" />
          </span>
        )}
      </figure>

      <section className="flex flex-col p-5 sm:p-7 lg:p-8">
        <h2 className="max-w-[25ch] font-serif text-[22px] font-semibold leading-[1.18] tracking-[-0.02em] text-ink-900 sm:text-[24px]">
          {title}
        </h2>
        <p className="mt-2 line-clamp-3 max-w-[55ch] text-[13px] leading-relaxed text-ink-500">
          {blurb}
        </p>

        <div className="mt-6">
          <button
            type="button"
            onClick={() => enterBuilder(summary.id)}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-sage-700 px-4 text-[13px] font-medium text-white transition hover:bg-sage-800 active:scale-[0.98]"
          >
            <Hammer size={13} weight="bold" aria-hidden="true" />
            Continue building
          </button>
        </div>
      </section>
    </m.article>
  );
}
