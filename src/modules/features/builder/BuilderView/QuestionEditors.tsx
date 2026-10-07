import type { QuizQuestion } from "@/modules/core/types";
import { IdentificationEditor } from "./QuestionEditors/IdentificationEditor";
import { MatchingEditor } from "./QuestionEditors/MatchingEditor";
import { MultipleChoiceEditor } from "./QuestionEditors/MultipleChoiceEditor";
import { TrueFalseEditor } from "./QuestionEditors/TrueFalseEditor";
import type { Update } from "./QuestionEditors/editorShared";

export type { Update };

export function QuestionEditors({
  question,
  onUpdate,
}: {
  question: QuizQuestion;
  onUpdate: Update;
}) {
  switch (question.type) {
    case "multiple-choice":
      return <MultipleChoiceEditor q={question} onUpdate={onUpdate} />;
    case "identification":
      return <IdentificationEditor q={question} onUpdate={onUpdate} />;
    case "true-false":
      return <TrueFalseEditor q={question} onUpdate={onUpdate} />;
    case "matching":
      return <MatchingEditor q={question} onUpdate={onUpdate} />;
  }
}
