import type {
  ChoiceOption,
  MatchingPair,
  QuestionType,
  QuizDraft,
  QuizQuestion,
} from "@/modules/core/types";
import { uid } from "./quizIds";

function blankOptions(): ChoiceOption[] {
  return [
    { id: uid("opt"), text: "" },
    { id: uid("opt"), text: "" },
    { id: uid("opt"), text: "" },
    { id: uid("opt"), text: "" },
  ];
}

function blankPairs(): MatchingPair[] {
  return [
    { id: uid("pair"), left: "", right: "" },
    { id: uid("pair"), left: "", right: "" },
    { id: uid("pair"), left: "", right: "" },
  ];
}

export function createQuestion(type: QuestionType): QuizQuestion {
  const id = uid("q");
  const base = { id, prompt: "", description: "", points: 1, explanation: "" };
  switch (type) {
    case "multiple-choice": {
      const options = blankOptions();
      return {
        ...base,
        type: "multiple-choice",
        options,
        correctOptionId: null,
      };
    }
    case "identification":
      return {
        ...base,
        type: "identification",
        acceptedAnswers: [{ id: uid("ans"), text: "" }],
        caseSensitive: false,
      };
    case "true-false":
      return { ...base, type: "true-false", correctAnswer: null };
    case "matching":
      return { ...base, type: "matching", pairs: blankPairs() };
  }
}

export function createQuizDraft(): QuizDraft {
  const now = Date.now();
  return {
    id: uid("quiz"),
    title: "Untitled garden quiz",
    description: "",
    questions: [createQuestion("multiple-choice")],
    createdAt: now,
    updatedAt: now,
  };
}

// Re-exports so existing `quizFactory` imports keep working.
export { uid } from "./quizIds";
export {
  isQuestionComplete,
  quizTotals,
  questionLabel,
} from "./quizValidation";
export { loadQuizDrafts, persistQuizDraft } from "./quizStorage";
