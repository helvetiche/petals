import { Plus, TextAa, X } from "@phosphor-icons/react";
import type { IdentificationQuestion } from "@/modules/core/types";
import { uid } from "@/modules/features/builder/quizIds";
import { fieldClass, type Update } from "./editorShared";

export function IdentificationEditor({
  q,
  onUpdate,
}: {
  q: IdentificationQuestion;
  onUpdate: Update;
}) {
  return (
    <div>
      <p className="mb-2 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
        <TextAa size={13} weight="bold" aria-hidden="true" />
        Accepted answers
      </p>
      <ul className="space-y-2">
        {q.acceptedAnswers.map((ans, i) => (
          <li key={ans.id} className="flex items-center gap-2">
            <input
              value={ans.text}
              onChange={(e) => {
                const next = q.acceptedAnswers.map((a) =>
                  a.id === ans.id ? { ...a, text: e.target.value } : a,
                );
                onUpdate({
                  id: q.id,
                  acceptedAnswers: next,
                } as Partial<IdentificationQuestion> & {
                  id: string;
                });
              }}
              placeholder={
                i === 0 ? "e.g. Mitochondria" : "Alternate spelling…"
              }
              maxLength={80}
              aria-label={`Accepted answer ${i + 1}`}
              className={fieldClass()}
            />
            {q.acceptedAnswers.length > 1 && (
              <button
                type="button"
                aria-label={`Remove accepted answer ${i + 1}`}
                onClick={() =>
                  onUpdate({
                    id: q.id,
                    acceptedAnswers: q.acceptedAnswers.filter(
                      (a) => a.id !== ans.id,
                    ),
                  } as Partial<IdentificationQuestion> & { id: string })
                }
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink-300 transition hover:bg-red-50 hover:text-red-600"
              >
                <X size={15} weight="bold" />
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() =>
            onUpdate({
              id: q.id,
              acceptedAnswers: [
                ...q.acceptedAnswers,
                { id: uid("ans"), text: "" },
              ],
            } as Partial<IdentificationQuestion> & { id: string })
          }
          className="inline-flex items-center gap-1 rounded-lg bg-sage-50 px-2.5 py-1.5 text-[12px] font-medium text-sage-700 ring-1 ring-sage-100 transition hover:bg-sage-100"
        >
          <Plus size={12} weight="bold" /> Accept another answer
        </button>
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-[12px] text-ink-500">
          <input
            type="checkbox"
            checked={q.caseSensitive}
            onChange={(e) =>
              onUpdate({
                id: q.id,
                caseSensitive: e.target.checked,
              } as Partial<IdentificationQuestion> & { id: string })
            }
            className="h-4 w-4 accent-[#6b8470]"
          />
          Case sensitive
        </label>
      </div>
    </div>
  );
}
