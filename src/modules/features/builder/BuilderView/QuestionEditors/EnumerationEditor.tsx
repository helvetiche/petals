import { ListNumbers, Plus, Trash } from "@phosphor-icons/react";
import type { EnumerationQuestion } from "@/modules/core/types";
import { uid } from "@/modules/features/builder/quizIds";
import { QUIZ_LIMITS } from "@/modules/features/builder/quizValidation";
import { fieldClass, type Update } from "./editorShared";

export function EnumerationEditor({
  q,
  onUpdate,
}: {
  q: EnumerationQuestion;
  onUpdate: Update;
}) {
  const maxItems = QUIZ_LIMITS.itemsPerQuestion;
  const perfectOnly = q.scoring === "perfect";
  const perItem = q.requiredCount > 0 ? q.points / q.requiredCount : q.points;
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
          <ListNumbers size={13} weight="bold" aria-hidden="true" />
          Expected items
        </p>
        <label className="inline-flex items-center gap-1.5 text-[12px] text-ink-500">
          Learner lists
          <input
            type="number"
            min={1}
            max={Math.max(1, q.items.length)}
            value={q.requiredCount}
            aria-label="Required item count"
            onChange={(e) => {
              const parsed = Number.parseInt(e.target.value, 10);
              const ceiling = Math.max(1, q.items.length);
              const next = Number.isFinite(parsed)
                ? Math.min(ceiling, Math.max(1, parsed))
                : 1;
              onUpdate({
                id: q.id,
                requiredCount: next,
              } as Partial<EnumerationQuestion> & { id: string });
            }}
            className="h-8 w-14 rounded-lg border border-blush-200 bg-white px-2 text-center text-[12px] tabular-nums text-ink-900 focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
          items
        </label>
      </div>
      <ul className="space-y-2">
        {q.items.map((item, i) => (
          <li key={item.id} className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blush-100 text-[12px] font-bold text-ink-500">
              {i + 1}
            </span>
            <label htmlFor={`enum-${item.id}`} className="sr-only">
              Expected item {i + 1}
            </label>
            <input
              id={`enum-${item.id}`}
              value={item.text}
              onChange={(e) =>
                onUpdate({
                  id: q.id,
                  items: q.items.map((x) =>
                    x.id === item.id ? { ...x, text: e.target.value } : x,
                  ),
                } as Partial<EnumerationQuestion> & { id: string })
              }
              placeholder={i === 0 ? "e.g. Photosynthesis" : "Another item…"}
              maxLength={QUIZ_LIMITS.option}
              className={fieldClass("text-[13px]")}
            />
            {q.items.length > 1 && (
              <button
                type="button"
                aria-label={`Remove item ${i + 1}`}
                onClick={() =>
                  onUpdate({
                    id: q.id,
                    items: q.items.filter((x) => x.id !== item.id),
                    requiredCount: Math.max(
                      1,
                      Math.min(q.requiredCount, q.items.length - 1),
                    ),
                  } as Partial<EnumerationQuestion> & { id: string })
                }
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink-300 transition hover:bg-red-50 hover:text-red-600"
              >
                <Trash size={15} />
              </button>
            )}
          </li>
        ))}
      </ul>
      {q.items.length < maxItems && (
        <button
          type="button"
          onClick={() =>
            onUpdate({
              id: q.id,
              items: [...q.items, { id: uid("item"), text: "" }],
              requiredCount: Math.min(
                Math.max(1, q.items.length + 1),
                q.requiredCount + 1,
              ),
            } as Partial<EnumerationQuestion> & { id: string })
          }
          className="mt-2 inline-flex items-center gap-1 rounded-lg bg-sage-50 px-2.5 py-1.5 text-[12px] font-medium text-sage-700 ring-1 ring-sage-100 transition hover:bg-sage-100"
        >
          <Plus size={12} weight="bold" /> Add item
        </button>
      )}

      <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl border border-blush-200 bg-white p-2.5 transition hover:border-blush-300">
        <input
          type="checkbox"
          checked={perfectOnly}
          onChange={(e) =>
            onUpdate({
              id: q.id,
              scoring: e.target.checked ? "perfect" : "partial",
            } as Partial<EnumerationQuestion> & { id: string })
          }
          className="mt-0.5 size-4 shrink-0 accent-sage-700"
        />
        <span className="min-w-0">
          <span className="block text-[12px] font-medium text-ink-900">
            Perfect answer only
          </span>
          <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-500">
            {perfectOnly
              ? `All ${q.points} ${q.points === 1 ? "pt" : "pts"} only when all ${q.requiredCount} required items are listed — anything less earns 0.`
              : `${q.points} ${q.points === 1 ? "pt" : "pts"} split across ${q.requiredCount} required ${q.requiredCount === 1 ? "item" : "items"} (${perItem.toFixed(2)} each).`}
          </span>
        </span>
      </label>
    </div>
  );
}
