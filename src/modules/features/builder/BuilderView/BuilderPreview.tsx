import { useState } from "react";
import { ArrowRight, ArrowCounterClockwise, Eye } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useAssetUrl } from "@/modules/features/builder/assetUrls";
import type { QuizDraft } from "@/modules/core/types";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function BuilderPreview({ draft }: { draft: QuizDraft }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const q = draft.questions[idx];
  // Called unconditionally, before the guard below — hooks can't be skipped.
  const imageUrl = useAssetUrl(q?.imageId ?? "");
  const last = idx === draft.questions.length - 1;

  if (!q) return null;

  return (
    <div className="min-w-0 flex-1 overflow-y-auto bg-transparent p-3 sm:p-6">
      <div className="mx-auto w-full max-w-[560px]">
        <p className="mb-3 flex items-center justify-center gap-1.5 text-center text-[11px] font-medium uppercase tracking-[0.08em] text-ink-300">
          <Eye size={12} weight="bold" aria-hidden="true" />
          Learner preview · slide {idx + 1} of {draft.questions.length}
        </p>
        <div
          key={q.id}
          className="rounded-[20px] border border-blush-200 bg-white p-5 shadow-[0_8px_30px_rgba(90,112,96,0.10)] sm:p-7"
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={q.prompt.trim() || "Question image"}
              className="mb-4 max-h-[240px] w-full rounded-2xl object-contain bg-blush-50"
            />
          ) : null}
          <p className="text-[19px] font-semibold leading-snug text-ink-900">
            {q.prompt.trim() || "Untitled question…"}
          </p>
          <div className="mt-4">
            <PreviewBody
              q={q}
              picked={picked[q.id] ?? ""}
              onPick={(v) => setPicked((p) => ({ ...p, [q.id]: v }))}
            />
          </div>
          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              className="inline-flex h-9 items-center rounded-xl border border-blush-200 px-3.5 text-[13px] font-medium text-ink-700 transition hover:bg-blush-50 disabled:opacity-40"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (last) {
                  setIdx(0);
                  setPicked({});
                } else {
                  setIdx((i) => i + 1);
                }
              }}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-sage-700 px-3.5 text-[13px] font-medium text-white transition hover:bg-sage-800 active:scale-[0.98]"
            >
              {last ? (
                <>
                  <ArrowCounterClockwise size={14} weight="bold" /> Restart
                  preview
                </>
              ) : (
                <>
                  Next slide <ArrowRight size={14} weight="bold" />
                </>
              )}
            </button>
          </div>
        </div>
        <div className="mt-3 flex justify-center gap-1.5">
          {draft.questions.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Go to preview slide ${i + 1}`}
              onClick={() => setIdx(i)}
              className={cn(
                "h-1.5 rounded-full transition",
                i === idx ? "w-6 bg-sage-700" : "w-1.5 bg-blush-300",
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function PreviewBody({
  q,
  picked,
  onPick,
}: {
  q: QuizDraft["questions"][number];
  picked: string;
  onPick: (v: string) => void;
}) {
  switch (q.type) {
    case "multiple-choice":
      return (
        <ul className="space-y-2">
          {q.options.map((o, i) => (
            <li key={o.id}>
              <button
                type="button"
                onClick={() => onPick(o.id)}
                aria-pressed={picked === o.id}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-2xl border p-2.5 text-left text-sm transition active:scale-[0.99]",
                  picked === o.id
                    ? "border-sage-500 bg-sage-50 font-medium text-ink-900"
                    : "border-blush-200 bg-white text-ink-700 hover:border-sage-300",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-lg text-[12px] font-bold",
                    picked === o.id
                      ? "bg-sage-700 text-white"
                      : "bg-blush-100 text-ink-500",
                  )}
                >
                  {LETTERS[i] ?? i + 1}
                </span>
                {o.text.trim() || (
                  <span className="italic text-ink-300">Empty option…</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      );
    case "identification":
      return (
        <input
          value={picked}
          onChange={(e) => onPick(e.target.value)}
          placeholder="Type your answer…"
          aria-label="Your answer"
          className="w-full rounded-xl border border-blush-200 bg-white px-3.5 py-3 text-sm text-ink-900 placeholder:text-ink-300 focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
        />
      );
    case "true-false":
      return (
        <div className="grid grid-cols-2 gap-2">
          {(["True", "False"] as const).map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => onPick(label)}
              aria-pressed={picked === label}
              className={cn(
                "rounded-2xl border py-4 text-[15px] font-semibold transition active:scale-[0.98]",
                picked === label
                  ? "border-sage-500 bg-sage-700 text-white"
                  : "border-blush-200 bg-white text-ink-500 hover:text-ink-900",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      );
    case "matching":
      return (
        <ul className="space-y-2">
          {q.pairs.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-2 rounded-2xl border border-blush-200 bg-white px-3.5 py-3 text-sm"
            >
              <span className="flex-1 font-medium text-ink-900">
                {p.left.trim() || "…"}
              </span>
              <span aria-hidden="true" className="text-ink-300">
                →
              </span>
              <span className="flex-1 text-right text-ink-500">
                {p.right.trim() || "…"}
              </span>
            </li>
          ))}
        </ul>
      );
  }
}
