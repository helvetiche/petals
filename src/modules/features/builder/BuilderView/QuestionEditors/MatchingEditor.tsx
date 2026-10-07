import { ArrowsLeftRight, Plus, Trash } from "@phosphor-icons/react";
import type { MatchingQuestion } from "@/modules/core/types";
import { uid } from "@/modules/features/builder/quizIds";
import type { Update } from "./editorShared";

export function MatchingEditor({
  q,
  onUpdate,
}: {
  q: MatchingQuestion;
  onUpdate: Update;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
          <ArrowsLeftRight size={13} weight="bold" aria-hidden="true" />
          Pairs · left matches right
        </p>
        {q.pairs.length < 6 && (
          <button
            type="button"
            onClick={() =>
              onUpdate({
                id: q.id,
                pairs: [...q.pairs, { id: uid("pair"), left: "", right: "" }],
              } as Partial<MatchingQuestion> & { id: string })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-sage-50 px-2 py-1 text-[12px] font-medium text-sage-700 ring-1 ring-sage-100 transition hover:bg-sage-100"
          >
            <Plus size={12} weight="bold" /> Add pair
          </button>
        )}
      </div>
      <ul className="space-y-2">
        {q.pairs.map((p, i) => (
          <li
            key={p.id}
            className="flex items-center gap-2 rounded-2xl border border-blush-200 bg-white p-2"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blush-100 text-[12px] font-bold text-ink-500">
              {i + 1}
            </span>
            <label htmlFor={`pair-l-${p.id}`} className="sr-only">
              Pair {i + 1} left
            </label>
            <input
              id={`pair-l-${p.id}`}
              value={p.left}
              onChange={(e) =>
                onUpdate({
                  id: q.id,
                  pairs: q.pairs.map((x) =>
                    x.id === p.id ? { ...x, left: e.target.value } : x,
                  ),
                } as Partial<MatchingQuestion> & { id: string })
              }
              placeholder="This…"
              maxLength={60}
              className="min-w-0 flex-1 rounded-xl bg-blush-50 px-2.5 py-2 text-sm text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
            <span aria-hidden="true" className="shrink-0 text-ink-300">
              →
            </span>
            <label htmlFor={`pair-r-${p.id}`} className="sr-only">
              Pair {i + 1} right
            </label>
            <input
              id={`pair-r-${p.id}`}
              value={p.right}
              onChange={(e) =>
                onUpdate({
                  id: q.id,
                  pairs: q.pairs.map((x) =>
                    x.id === p.id ? { ...x, right: e.target.value } : x,
                  ),
                } as Partial<MatchingQuestion> & { id: string })
              }
              placeholder="…that"
              maxLength={60}
              className="min-w-0 flex-1 rounded-xl bg-blush-50 px-2.5 py-2 text-sm text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
            {q.pairs.length > 2 && (
              <button
                type="button"
                aria-label={`Remove pair ${i + 1}`}
                onClick={() =>
                  onUpdate({
                    id: q.id,
                    pairs: q.pairs.filter((x) => x.id !== p.id),
                  } as Partial<MatchingQuestion> & { id: string })
                }
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-300 transition hover:bg-red-50 hover:text-red-600"
              >
                <Trash size={14} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
