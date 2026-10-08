import type {
  QuestionType,
  QuizDraft,
  QuizQuestion,
} from "@/modules/core/types";

/** A question counts as complete when a learner could actually answer it. */
export function isQuestionComplete(q: QuizQuestion): boolean {
  if (!q.prompt.trim()) return false;
  switch (q.type) {
    case "multiple-choice": {
      const filled = q.options.filter((o) => o.text.trim());
      return filled.length >= 2 && q.correctOptionId !== null;
    }
    case "identification":
      return q.acceptedAnswers.some((a) => a.text.trim());
    case "true-false":
      return q.correctAnswer !== null;
    case "matching": {
      const filled = q.pairs.filter((p) => p.left.trim() && p.right.trim());
      return filled.length >= 2;
    }
  }
}

export function quizTotals(draft: QuizDraft): {
  totalPoints: number;
  complete: number;
} {
  return {
    totalPoints: draft.questions.reduce(
      (sum, q) => sum + (Number.isFinite(q.points) ? q.points : 0),
      0,
    ),
    complete: draft.questions.filter(isQuestionComplete).length,
  };
}

/** Hard caps so a hostile / corrupt localStorage payload can't bloat memory or quota. */
export const QUIZ_LIMITS = {
  title: 120,
  description: 500,
  prompt: 2000,
  explanation: 1000,
  option: 500,
  questionsPerQuiz: 50,
  optionsPerQuestion: 10,
  pairsPerQuestion: 20,
  drafts: 20,
} as const;

export function truncateText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.length > max ? value.slice(0, max) : value;
}

export function questionLabel(type: QuestionType): string {
  switch (type) {
    case "multiple-choice":
      return "Multiple choice";
    case "identification":
      return "Identification";
    case "true-false":
      return "True or False";
    case "matching":
      return "Matching";
  }
}
