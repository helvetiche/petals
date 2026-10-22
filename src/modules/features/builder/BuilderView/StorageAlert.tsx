import {
  ArrowClockwise,
  DownloadSimple,
  WarningCircle,
} from "@phosphor-icons/react";

type Props = {
  /** `unavailable` = nothing can be stored; `failed` = the last save didn't land. */
  kind: "unavailable" | "failed";
  /** What went wrong, in one line. */
  title: string;
  /** What it means for the work, and what to do about it. */
  detail: string;
  onDownload: () => void;
  downloading?: boolean;
  onRetry?: () => void;
};

/**
 * StorageAlert — the banner that makes a broken store impossible to miss.
 *
 * A silent save failure is the one bug that costs a learner real work, so this
 * sits directly under the top bar and always offers the escape hatch: download
 * the draft that is currently in memory.
 */
export function StorageAlert({
  kind,
  title,
  detail,
  onDownload,
  downloading = false,
  onRetry,
}: Props) {
  return (
    <div
      role="alert"
      className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-red-500/30 bg-ink-900 px-4 py-2.5 text-white sm:px-5"
    >
      <WarningCircle
        size={16}
        weight="fill"
        aria-hidden="true"
        className={
          kind === "unavailable"
            ? "shrink-0 text-amber-300"
            : "shrink-0 text-red-300"
        }
      />
      <p className="min-w-0 flex-1 text-[12px] leading-snug">
        <span className="font-semibold">{title} </span>
        <span className="text-white/70">{detail}</span>
      </p>
      <div className="flex shrink-0 items-center gap-1.5">
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-[12px] font-medium text-white/80 ring-1 ring-white/20 transition hover:bg-white/10 hover:text-white active:scale-[0.98]"
          >
            <ArrowClockwise size={13} weight="bold" aria-hidden="true" />
            Retry
          </button>
        ) : null}
        <button
          type="button"
          onClick={onDownload}
          disabled={downloading}
          className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-white px-3 text-[12px] font-semibold text-ink-900 transition hover:bg-blush-100 active:scale-[0.98] disabled:opacity-60"
        >
          <DownloadSimple size={13} weight="bold" aria-hidden="true" />
          {downloading ? "Preparing…" : "Download a copy"}
        </button>
      </div>
    </div>
  );
}
