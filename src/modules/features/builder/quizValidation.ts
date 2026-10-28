import type {
  QuestionType,
  QuizDraft,
  QuizQuestion,
} from "@/modules/core/types";

/**
 * Ids of options whose answer text repeats another option. Comparison is
 * trimmed + case-insensitive ("Golgi" and " golgi " clash); blank options are
 * ignored — an empty option is a different problem, handled by its own state.
 */
export function duplicateOptionIds(
  options: ReadonlyArray<{ id: string; text: string }>,
): Set<string> {
  const byText = new Map<string, string[]>();
  for (const option of options) {
    const key = option.text.trim().toLowerCase();
    if (!key) continue;
    const ids = byText.get(key);
    if (ids) ids.push(option.id);
    else byText.set(key, [option.id]);
  }
  const duplicates = new Set<string>();
  for (const ids of byText.values()) {
    if (ids.length > 1) for (const id of ids) duplicates.add(id);
  }
  return duplicates;
}

/** A question counts as complete when a learner could actually answer it. */
export function isQuestionComplete(q: QuizQuestion): boolean {
  if (!q.prompt.trim()) return false;
  switch (q.type) {
    case "multiple-choice": {
      const correctOptionIds = new Set(q.correctOptionIds);
      const correct = new Set<string>();
      let filled = 0;
      for (const option of q.options) {
        if (!option.text.trim()) continue;
        filled += 1;
        if (correctOptionIds.has(option.id)) correct.add(option.id);
      }
      return (
        filled >= 2 &&
        correct.size > 0 &&
        correct.size === q.correctOptionIds.length &&
        duplicateOptionIds(q.options).size === 0
      );
    }
    case "identification":
      return q.acceptedAnswers.some((a) => a.text.trim());
    case "true-false":
      return q.correctAnswer !== null;
    case "matching": {
      const filled = q.pairs.filter((p) => p.left.trim() && p.right.trim());
      return filled.length >= 2;
    }
    // Open-response slides are complete once there is a prompt; the word target
    // is guidance for the learner, never a gate.
    case "essay":
    case "reflection":
      return true;
    case "enumeration":
      return q.items.some((item) => item.text.trim());
    case "sequence":
      return q.steps.filter((step) => step.text.trim()).length >= 2;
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
  description: 280,
  prompt: 2000,
  explanation: 1000,
  option: 500,
  /** Stored image budget per question, in bytes (the asset store, not base64). */
  imageBytes: 300_000,
  questionsPerQuiz: 50,
  optionsPerQuestion: 10,
  pairsPerQuestion: 20,
  /** Enumeration items and ordered steps share the pair budget shape. */
  itemsPerQuestion: 20,
  stepsPerQuestion: 20,
  /** Guiding prompts on a reflection slide. */
  guidingQuestions: 6,
  /** Upper bound for the "target words" field, not a storage cap. */
  minWords: 2000,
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
    case "essay":
      return "Essay";
    case "reflection":
      return "Reflection";
    case "enumeration":
      return "Enumeration";
    case "sequence":
      return "Sequence";
  }
}
