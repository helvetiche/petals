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

/** One removed question, kept until its toast retires or Undo restores it. */
export type DeletedQuestion = {
  id: string;
  question: QuizQuestion;
  index: number;
};

/** Match the toast stack: four level-deep undo, no silent pile-up. */
const MAX_DELETED = 4;

export function useQuizBuilder(initial?: QuizDraft) {
  const [draft, setDraft] = useState<QuizDraft>(() =>
    initial
      ? {
          ...initial,
          // Drafts stored before covers existed still open cleanly.
          description: initial.description ?? "",
          coverImageId: initial.coverImageId ?? "",
        }
      : createQuizDraft(),
  );
  const [activeId, setActiveId] = useState<string>(
    () => (initial ?? draft).questions[0]?.id ?? "",
  );
  const [deleted, setDeleted] = useState<DeletedQuestion[]>([]);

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

  const setCoverImageId = useCallback(
    (coverImageId: string) => touch({ ...draft, coverImageId }),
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
        copy.correctOptionIds = copy.correctOptionIds
          .map((id) => oldToNew.get(id))
          .filter((id): id is string => Boolean(id));
      }
      if (copy.type === "matching") {
        copy.pairs = copy.pairs.map((p) => ({ ...p, id: uid("pair") }));
      }
      if (copy.type === "enumeration") {
        copy.items = copy.items.map((item) => ({ ...item, id: uid("item") }));
      }
      if (copy.type === "sequence") {
        copy.steps = copy.steps.map((step) => ({ ...step, id: uid("step") }));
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
      if (idx < 0) return;
      const removed = draft.questions[idx]!;
      const questions = draft.questions.filter((q) => q.id !== id);
      touch({ ...draft, questions });
      const fallback = questions[Math.max(0, idx - 1)] ?? questions[0];
      if (fallback) setActiveId(fallback.id);
      // Autosave makes deletion durable within a second, so removed slides are
      // held in a small stack for undo. The oldest falls out once the stack is
      // full, and it becomes a permanent deletion.
      setDeleted((prev) =>
        [...prev, { id: uid("undo"), question: removed, index: idx }].slice(
          -MAX_DELETED,
        ),
      );
    },
    [draft, touch],
  );

  const undoDelete = useCallback(
    (id: string) => {
      const entry = deleted.find((d) => d.id === id);
      if (!entry) return;
      const questions = [...draft.questions];
      const at = Math.max(0, Math.min(entry.index, questions.length));
      questions.splice(at, 0, entry.question);
      touch({ ...draft, questions });
      setActiveId(entry.question.id);
      setDeleted((prev) => prev.filter((d) => d.id !== id));
    },
    [draft, deleted, touch],
  );

  const dismissDelete = useCallback((id: string) => {
    setDeleted((prev) => prev.filter((d) => d.id !== id));
  }, []);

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
    setDeleted([]);
  }, []);

  /** Swap in a stored draft — opening one from the shelf. */
  const loadDraft = useCallback((next: QuizDraft) => {
    setDraft(next);
    setActiveId(next.questions[0]?.id ?? "");
    setDeleted([]);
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
    setCoverImageId,
    addQuestion,
    updateQuestion,
    duplicateQuestion,
    deleteQuestion,
    undoDelete,
    dismissDelete,
    deleted,
    moveQuestion,
    moveQuestionTo,
    reset,
    loadDraft,
  };
}
