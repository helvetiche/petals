import { useCallback, useMemo, useState } from "react";
import type {
  QuestionType,
  QuizDraft,
  QuizQuestion,
} from "@/modules/core/types";
import { createQuestion, createQuizDraft } from "./quizFactory";
import { quizTotals } from "./quizValidation";
import { uid } from "./quizIds";

type Patch = Partial<QuizQuestion> & { id: string };

export function useQuizBuilder(initial?: QuizDraft) {
  const [draft, setDraft] = useState<QuizDraft>(
    () => initial ?? createQuizDraft(),
  );
  const [activeId, setActiveId] = useState<string>(
    () => (initial ?? draft).questions[0]?.id ?? "",
  );

  const activeIndex = useMemo(
    () => draft.questions.findIndex((q) => q.id === activeId),
    [draft.questions, activeId],
  );
  const active: QuizQuestion | null =
    activeIndex >= 0 ? draft.questions[activeIndex] : null;

  const totals = useMemo(() => quizTotals(draft), [draft]);

  const touch = useCallback((next: QuizDraft) => {
    setDraft({ ...next, updatedAt: Date.now() });
  }, []);

  const setTitle = useCallback(
    (title: string) => touch({ ...draft, title }),
    [draft, touch],
  );

  const setDescription = useCallback(
    (description: string) => touch({ ...draft, description }),
    [draft, touch],
  );

  const addQuestion = useCallback(
    (type: QuestionType) => {
      const q = createQuestion(type);
      touch({ ...draft, questions: [...draft.questions, q] });
      setActiveId(q.id);
    },
    [draft, touch],
  );

  const updateQuestion = useCallback(
    (patch: Patch) => {
      touch({
        ...draft,
        questions: draft.questions.map((q) =>
          q.id === patch.id ? ({ ...q, ...patch } as QuizQuestion) : q,
        ),
      });
    },
    [draft, touch],
  );

  const duplicateQuestion = useCallback(
    (id: string) => {
      const src = draft.questions.find((q) => q.id === id);
      if (!src) return;
      const copy = structuredClone(src) as QuizQuestion;
      const copyId = uid("q");
      (copy as { id: string }).id = copyId;
      if (copy.type === "multiple-choice") {
        const oldToNew = new Map<string, string>();
        copy.options = copy.options.map((o) => {
          const nid = uid("opt");
          oldToNew.set(o.id, nid);
          return { ...o, id: nid };
        });
        if (copy.correctOptionId) {
          copy.correctOptionId = oldToNew.get(copy.correctOptionId) ?? null;
        }
      }
      if (copy.type === "matching") {
        copy.pairs = copy.pairs.map((p) => ({ ...p, id: uid("pair") }));
      }
      const idx = draft.questions.findIndex((q) => q.id === id);
      const questions = [...draft.questions];
      questions.splice(idx + 1, 0, copy);
      touch({ ...draft, questions });
      setActiveId(copyId);
    },
    [draft, touch],
  );

  const deleteQuestion = useCallback(
    (id: string) => {
      if (draft.questions.length <= 1) return;
      const idx = draft.questions.findIndex((q) => q.id === id);
      const questions = draft.questions.filter((q) => q.id !== id);
      touch({ ...draft, questions });
      const fallback = questions[Math.max(0, idx - 1)] ?? questions[0];
      if (fallback) setActiveId(fallback.id);
    },
    [draft, touch],
  );

  const moveQuestion = useCallback(
    (id: string, dir: -1 | 1) => {
      const idx = draft.questions.findIndex((q) => q.id === id);
      const next = idx + dir;
      if (idx < 0 || next < 0 || next >= draft.questions.length) return;
      const questions = [...draft.questions];
      const [item] = questions.splice(idx, 1);
      questions.splice(next, 0, item);
      touch({ ...draft, questions });
    },
    [draft, touch],
  );

  const moveQuestionTo = useCallback(
    (id: string, to: number) => {
      const from = draft.questions.findIndex((q) => q.id === id);
      if (from < 0) return;
      const clamped = Math.max(0, Math.min(draft.questions.length - 1, to));
      if (clamped === from) return;
      const questions = [...draft.questions];
      const [item] = questions.splice(from, 1);
      questions.splice(clamped, 0, item);
      touch({ ...draft, questions });
    },
    [draft, touch],
  );

  const reset = useCallback(() => {
    const fresh = createQuizDraft();
    setDraft(fresh);
    setActiveId(fresh.questions[0]?.id ?? "");
  }, []);

  return {
    draft,
    active,
    activeId,
    activeIndex,
    totals,
    setActiveId,
    setTitle,
    setDescription,
    addQuestion,
    updateQuestion,
    duplicateQuestion,
    deleteQuestion,
    moveQuestion,
    moveQuestionTo,
    reset,
  };
}
