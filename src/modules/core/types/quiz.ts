export type QuestionType =
  "multiple-choice" | "identification" | "true-false" | "matching";

export interface ChoiceOption {
  id: string;
  text: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

interface BaseQuestion {
  id: string;
  prompt: string;
  description: string;
  points: number;
  explanation: string;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: "multiple-choice";
  options: ChoiceOption[];
  correctOptionId: string | null;
}

export interface AcceptedAnswer {
  id: string;
  text: string;
}

export interface IdentificationQuestion extends BaseQuestion {
  type: "identification";
  acceptedAnswers: AcceptedAnswer[];
  caseSensitive: boolean;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: "true-false";
  correctAnswer: boolean | null;
}

export interface MatchingQuestion extends BaseQuestion {
  type: "matching";
  pairs: MatchingPair[];
}

export type QuizQuestion =
  | MultipleChoiceQuestion
  | IdentificationQuestion
  | TrueFalseQuestion
  | MatchingQuestion;

export interface QuizDraft {
  id: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  createdAt: number;
  updatedAt: number;
}

export const QUESTION_TYPES: Array<{
  value: QuestionType;
  label: string;
  hint: string;
}> = [
  {
    value: "multiple-choice",
    label: "Multiple choice",
    hint: "4 options, 1 answer",
  },
  {
    value: "identification",
    label: "Identification",
    hint: "Short written answer",
  },
  { value: "true-false", label: "True or False", hint: "Binary pick" },
  { value: "matching", label: "Matching", hint: "Pair this & that" },
];
