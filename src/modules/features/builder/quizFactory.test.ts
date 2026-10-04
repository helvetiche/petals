import { describe, expect, it } from "vitest";
import {
  createQuestion,
  createQuizDraft,
  isQuestionComplete,
  quizTotals,
} from "@/modules/features/builder/quizFactory";

describe("quizFactory", () => {
  it("creates one starter slide per new draft", () => {
    const draft = createQuizDraft();
    expect(draft.title).toBe("Untitled garden quiz");
    expect(draft.questions).toHaveLength(1);
    expect(draft.questions[0]?.type).toBe("multiple-choice");
  });

  it("creates blank payloads per question type", () => {
    expect(createQuestion("multiple-choice")).toMatchObject({
      type: "multiple-choice",
    });
    const mc = createQuestion("multiple-choice");
    if (mc.type === "multiple-choice") {
      expect(mc.options).toHaveLength(4);
      expect(mc.correctOptionId).toBeNull();
    }
    const tf = createQuestion("true-false");
    if (tf.type === "true-false") expect(tf.correctAnswer).toBeNull();
    const match = createQuestion("matching");
    if (match.type === "matching") expect(match.pairs.length).toBeGreaterThanOrEqual(2);
  });

  it("validates completeness per type", () => {
    const mc = createQuestion("multiple-choice");
    expect(isQuestionComplete(mc)).toBe(false);
    if (mc.type === "multiple-choice") {
      mc.prompt = "Which organelle is the post office?";
      mc.options[0]!.text = "Golgi";
      mc.options[1]!.text = "Ribosome";
      expect(isQuestionComplete(mc)).toBe(false);
      mc.correctOptionId = mc.options[0]!.id;
      expect(isQuestionComplete(mc)).toBe(true);
    }
    const idq = createQuestion("identification");
    if (idq.type === "identification") {
      idq.prompt = "Powerhouse of the cell?";
      expect(isQuestionComplete(idq)).toBe(false);
      idq.acceptedAnswers = ["Mitochondria"];
      expect(isQuestionComplete(idq)).toBe(true);
    }
  });

  it("sums points and ready count", () => {
    const draft = createQuizDraft();
    const { totalPoints, complete } = quizTotals(draft);
    expect(totalPoints).toBe(1);
    expect(complete).toBe(0);
  });
});
