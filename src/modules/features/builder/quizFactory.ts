import type {
  ChoiceOption,
  MatchingPair,
  QuestionType,
  QuizDraft,
  QuizQuestion,
} from "@/modules/core/types";
import { uid } from "./quizIds";
import { createMaterialId } from "./materialId";

function blankOptions(): ChoiceOption[] {
  return [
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

function blankItems() {
  return [
    { id: uid("item"), text: "" },
    { id: uid("item"), text: "" },
    { id: uid("item"), text: "" },
  ];
}

function blankSteps() {
  return [
    { id: uid("step"), text: "" },
    { id: uid("step"), text: "" },
    { id: uid("step"), text: "" },
  ];
}

export function createQuestion(type: QuestionType): QuizQuestion {
  const id = uid("q");
  const base = {
    id,
    prompt: "",
    imageId: "",
    points: 1,
    explanation: "",
  };
  switch (type) {
    case "multiple-choice": {
      const options = blankOptions();
      return {
        ...base,
        type: "multiple-choice",
        options,
        correctOptionIds: [],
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
    case "essay":
      return { ...base, type: "essay", minWords: 80, sampleAnswer: "" };
    case "reflection":
      return {
        ...base,
        type: "reflection",
        minWords: 40,
        guidingQuestions: [{ id: uid("guide"), text: "" }],
      };
    case "enumeration":
      return {
        ...base,
        type: "enumeration",
        items: blankItems(),
        requiredCount: 3,
        scoring: "partial",
      };
    case "sequence":
      return { ...base, type: "sequence", steps: blankSteps() };
  }
}

export function createQuizDraft(id?: string): QuizDraft {
  const now = Date.now();
  return {
    id: id ?? createMaterialId(),
    title: "Untitled garden quiz",
    description: "",
    coverImageId: "",
    questions: [createQuestion("multiple-choice")],
    createdAt: now,
    updatedAt: now,
  };
}

// Re-exports so existing `quizFactory` imports keep working.
export { uid } from "./quizIds";
export {
  duplicateOptionIds,
  isQuestionComplete,
  quizTotals,
  questionLabel,
} from "./quizValidation";
