import { describe, expect, it } from "vitest";
import type { QuizDraft } from "@/modules/core/types";
import { sanitizeDraft } from "./quizStorage";

function draftWith(question: unknown): QuizDraft {
  return {
    id: "draft-1",
    title: "Draft",
    description: "",
    coverImageId: "",
    questions: [question],
    createdAt: 1,
    updatedAt: 2,
  } as unknown as QuizDraft;
}

describe("sanitizeDraft", () => {
  it("upgrades legacy reflection guide strings to keyed guides", () => {
    const draft = sanitizeDraft(
      draftWith({
        id: "q-1",
        type: "reflection",
        prompt: "Think back",
        imageId: "",
        points: 1,
        explanation: "",
        minWords: 40,
        guidingQuestions: ["What surprised you?", "What would you change?"],
      }),
    );

    const question = draft.questions[0];
    if (question.type !== "reflection") throw new Error("expected reflection");
    expect(question.guidingQuestions.map((guide) => guide.text)).toEqual([
      "What surprised you?",
      "What would you change?",
    ]);
    expect(
      question.guidingQuestions.every((guide) => guide.id.length > 0),
    ).toBe(true);
  });

  it("preserves ids on guides that already have them", () => {
    const draft = sanitizeDraft(
      draftWith({
        id: "q-2",
        type: "reflection",
        prompt: "Think back",
        imageId: "",
        points: 1,
        explanation: "",
        minWords: 40,
        guidingQuestions: [{ id: "guide-keep", text: "What stayed?" }],
      }),
    );

    const question = draft.questions[0];
    if (question.type !== "reflection") throw new Error("expected reflection");
    expect(question.guidingQuestions[0]).toEqual({
      id: "guide-keep",
      text: "What stayed?",
    });
  });
});
