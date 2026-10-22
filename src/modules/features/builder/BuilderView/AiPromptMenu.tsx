import { useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  ArrowsInSimple,
  CrownSimple,
  PencilSimpleLine,
  Sparkle,
} from "@phosphor-icons/react";
import {
  rewritePrompt,
  shortenPrompt,
} from "@/modules/features/builder/aiPrompt";
import { usePopoverDismiss } from "@/modules/hooks/usePopoverDismiss";
import { Mascot } from "@/modules/ui/primitives/Mascot";

type Props = {
  prompt: string;
  onChange: (next: string) => void;
  /** Called after an action lands, e.g. to put focus back in the prompt. */
  onApplied?: () => void;
};

const ITEM_CLASS =
  "flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-blush-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

/** Flip to true once the premium gate has a real entitlement behind it. */
const PREMIUM_LOCKED = true;

/**
 * AiPromptButton — the compact AI trigger that sits beside the image button.
 *
 * Rewrite and Shorten edit the current prompt, but the feature is premium, so
 * both actions render disabled for now. The handlers stay wired so unlocking
 * is a one-flag change.
 */
export function AiPromptButton({ prompt, onChange, onApplied }: Props) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const close = () => setOpen(false);

  usePopoverDismiss({ open, onClose: close, ref: wrapRef });

  const run = (make: (current: string) => string) => {
    const next = make(prompt);
    if (!next) return;
    onChange(next);
    setOpen(false);
    onApplied?.();
  };

  const blank = prompt.trim() === "";

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-1.5 -top-1.5 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-sage-100 text-sage-700 ring-2 ring-white"
      >
        <CrownSimple size={9} weight="fill" />
      </span>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="ai-prompt-menu"
        aria-label="AI actions"
        title="AI actions — premium"
        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-blush-200 bg-white px-2 text-[11px] font-semibold text-ink-500 transition hover:bg-blush-50 hover:text-sage-700 active:scale-[0.96]"
      >
        <Sparkle
          size={13}
          weight="fill"
          aria-hidden="true"
          className="text-sage-600"
        />
        AI
      </button>
      <AnimatePresence>
        {open ? (
          <m.div
            key="ai-menu"
            initial={reduce ? false : { opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
            transition={
              reduce ? { duration: 0 } : { duration: 0.16, ease: "easeOut" }
            }
            className="absolute right-0 top-full z-40 mt-1.5 w-60 origin-top-right"
          >
            {/* Thinking mascot peeks over the top edge — the card crops her
                waist, same as the create dialog. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-full left-1/2 z-0 -translate-x-1/2 translate-y-3"
            >
              <Mascot expression="thinking" width={68} />
            </span>
            <div
              id="ai-prompt-menu"
              aria-label="AI actions"
              className="relative z-10 rounded-xl border border-blush-200 bg-white p-1 shadow-[0_16px_40px_-16px_rgba(26,30,29,0.35)]"
            >
              <div className="flex items-center justify-between px-2 pb-1 pt-1.5">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ink-300">
                  AI assist
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-sage-50 px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.06em] text-sage-700 ring-1 ring-sage-100">
                  <CrownSimple size={8} weight="fill" aria-hidden="true" />
                  Premium
                </span>
              </div>
              <button
                type="button"
                disabled={PREMIUM_LOCKED || blank}
                onClick={() => run(rewritePrompt)}
                className={ITEM_CLASS}
              >
                <PencilSimpleLine
                  size={14}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-sage-700"
                />
                <span className="min-w-0">
                  <span className="block text-[12px] font-semibold text-ink-900">
                    Rewrite
                  </span>
                  <span className="block text-[10.5px] leading-snug text-ink-500">
                    Clearer wording, same meaning
                  </span>
                </span>
              </button>
              <button
                type="button"
                disabled={PREMIUM_LOCKED || blank}
                onClick={() => run(shortenPrompt)}
                className={ITEM_CLASS}
              >
                <ArrowsInSimple
                  size={14}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-sage-700"
                />
                <span className="min-w-0">
                  <span className="block text-[12px] font-semibold text-ink-900">
                    Shorten
                  </span>
                  <span className="block text-[10.5px] leading-snug text-ink-500">
                    Trim it to the essentials
                  </span>
                </span>
              </button>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
