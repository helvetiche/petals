export type QuestionType =
  | "multiple-choice"
  | "identification"
  | "true-false"
  | "matching"
  | "essay"
  | "reflection"
  | "enumeration"
  | "sequence";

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
  /** One or more correct option ids — multi-answer is supported. */
  correctOptionIds: string[];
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

/** One expected item in an enumeration answer. */
export interface EnumerationItem {
  id: string;
  text: string;
}

/** One step in a sequence — stored in the correct order. */
export interface SequenceStep {
  id: string;
  text: string;
}

export interface EssayQuestion extends BaseQuestion {
  type: "essay";
  /** Soft target for the response, in words. 0 = no target. */
  minWords: number;
  /** Author-only model answer — never shown in the learner preview. */
  sampleAnswer: string;
}

/** One short prompt shown above a reflection response. */
export interface ReflectionGuide {
  id: string;
  text: string;
}

export interface ReflectionQuestion extends BaseQuestion {
  type: "reflection";
  /** Soft target for the response, in words. 0 = no target. */
  minWords: number;
  /** Short prompts shown above the response box. */
  guidingQuestions: ReflectionGuide[];
}

export interface EnumerationQuestion extends BaseQuestion {
  type: "enumeration";
  /** The items a complete answer should contain. */
  items: EnumerationItem[];
  /** How many items a learner is expected to list. */
  requiredCount: number;
  /**
   * "partial" splits the points across the required items; "perfect" is
   * all-or-nothing — only a complete enumeration earns the full score.
   * Older drafts omit it, which reads as "partial".
   */
  scoring?: "partial" | "perfect";
}

export interface SequenceQuestion extends BaseQuestion {
  type: "sequence";
  /** Authored in the correct order. */
  steps: SequenceStep[];
}

export type QuizQuestion =
  | MultipleChoiceQuestion
  | IdentificationQuestion
  | TrueFalseQuestion
  | MatchingQuestion
  | EssayQuestion
  | ReflectionQuestion
  | EnumerationQuestion
  | SequenceQuestion;

export interface QuizDraft {
  id: string;
  title: string;
  /** Short blurb shown with the cover in the learner preview. */
  description: string;
  /** Id of the quiz's background image in the asset store. Empty = none. */
  coverImageId: string;
  questions: QuizQuestion[];
  createdAt: number;
  updatedAt: number;
}
