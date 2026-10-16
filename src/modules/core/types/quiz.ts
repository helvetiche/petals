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
  /** Id of an image in the asset store. Empty string = no image. */
  imageId: string;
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
  questions: QuizQuestion[];
  createdAt: number;
  updatedAt: number;
}
