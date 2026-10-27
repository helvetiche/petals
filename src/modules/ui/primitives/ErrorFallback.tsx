import { useEffect, useId, useRef } from "react";
import { ArrowClockwise } from "@phosphor-icons/react";
import { Mascot } from "./Mascot";

type Props = {
  /** `page` fills the viewport (root boundary); `section` sits in the shell. */
  variant?: "page" | "section";
  onRetry: () => void;
  /** Full reload escape hatch. Only offered on the page variant. */
  onReload?: () => void;
};

/**
 * ErrorFallback — the human side of a crash.
 *
 * The thrown error is deliberately never rendered: learners get a calm,
 * branded recovery screen, while the boundary still reports the technical
 * details to the logger. Two sizes keep the same voice whether the whole app
 * failed to mount or a single page module threw.
 */
export function ErrorFallback({
  variant = "section",
  onRetry,
  onReload,
}: Props) {
  const titleId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isPage = variant === "page";

  // Move focus to the message so keyboard and screen-reader users land on the
  // explanation instead of the inert page behind the failed boundary.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  if (isPage) {
    return (
      <div className="error-fallback flex min-h-dvh flex-col items-center justify-center bg-[var(--background)] px-5 py-12 text-ink-900">
        <div className="flex w-full max-w-[480px] flex-col items-center">
          <Mascot
            expression="shock"
            width={172}
            glow
            className="relative z-10 -mb-7"
          />

          <section
            role="alert"
            aria-labelledby={titleId}
            className="relative w-full rounded-[28px] border border-blush-200 bg-white px-6 pb-7 pt-10 text-center shadow-[0_24px_64px_-24px_rgba(26,30,29,0.28)] sm:px-8"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-sage-700">
              Petal pause
            </p>
            <h1
              ref={headingRef}
              id={titleId}
              tabIndex={-1}
              style={{ outline: "none" }}
              className="mt-3 font-serif text-[29px] font-semibold leading-[1.12] tracking-[-0.02em] sm:text-[33px]"
            >
              This page hit a snag
            </h1>
            <p className="mx-auto mt-3 max-w-[34ch] text-sm leading-relaxed text-ink-500">
              Something unexpected interrupted this page. Nothing you saved was
              lost — take a breath and try again.
            </p>

            <div className="mt-6 flex flex-col-reverse items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() =>
                  onReload ? onReload() : window.location.reload()
                }
                className="inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-medium text-ink-700 ring-1 ring-blush-200 transition hover:bg-blush-50 active:scale-[0.98]"
              >
                Reload app
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-sage-700 px-6 text-sm font-medium text-white create-glow transition hover:bg-sage-800 active:scale-[0.98]"
              >
                <ArrowClockwise size={16} weight="bold" aria-hidden="true" />
                Try again
              </button>
            </div>

            <p className="mt-5 text-[11px] leading-relaxed text-ink-300">
              If this keeps happening, reloading usually gets things growing
              again.
            </p>
          </section>
        </div>
      </div>
    );
  }

  return (
    <section
      role="alert"
      aria-labelledby={titleId}
      className="mx-auto my-6 w-full max-w-[620px] rounded-[24px] border border-blush-200 bg-white p-6 shadow-[0_18px_48px_-28px_rgba(26,30,29,0.3)] sm:p-7"
    >
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
        <Mascot expression="confused" width={92} glow className="shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-sage-700">
            Petal pause
          </p>
          <h2
            ref={headingRef}
            id={titleId}
            tabIndex={-1}
            style={{ outline: "none" }}
            className="mt-2 font-serif text-[24px] font-semibold leading-[1.15] tracking-[-0.02em]"
          >
            This section needs a moment
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            It couldn't finish loading, but the rest of Petals is still here.
            Try again when you're ready.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-sage-700 px-5 text-sm font-medium text-white transition hover:bg-sage-800 active:scale-[0.98]"
          >
            <ArrowClockwise size={15} weight="bold" aria-hidden="true" />
            Try again
          </button>
        </div>
      </div>
    </section>
  );
}
