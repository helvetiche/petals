import { beforeEach, describe, expect, it } from "vitest";
import {
  createQuestion,
  createQuizDraft,
  isQuestionComplete,
  loadQuizDrafts,
  persistQuizDraft,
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
    if (match.type === "matching")
      expect(match.pairs.length).toBeGreaterThanOrEqual(2);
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
      idq.acceptedAnswers = [{ id: "ans_test", text: "Mitochondria" }];
      expect(isQuestionComplete(idq)).toBe(true);
    }
  });

  it("sums points and ready count", () => {
    const draft = createQuizDraft();
    const { totalPoints, complete } = quizTotals(draft);
    expect(totalPoints).toBe(1);
    expect(complete).toBe(0);
  });

  it("gives each accepted answer a stable id for list keys", () => {
    const idq = createQuestion("identification");
    if (idq.type !== "identification") throw new Error("wrong type");
    expect(idq.acceptedAnswers).toHaveLength(1);
    expect(idq.acceptedAnswers[0]?.id).toMatch(/^ans_/);
  });
});

describe("quizDraftStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("round-trips drafts through the versioned key", () => {
    const draft = createQuizDraft();
    persistQuizDraft(draft);
    expect(localStorage.getItem("petals:quiz-drafts:v1")).not.toBeNull();
    const loaded = loadQuizDrafts();
    expect(loaded.map((d) => d.id)).toContain(draft.id);
  });

  it("migrates legacy unversioned drafts with string answers", () => {
    const draft = createQuizDraft();
    const legacy = [
      {
        ...draft,
        questions: [
          {
            id: "q_legacy",
            prompt: "Powerhouse?",
            description: "",
            points: 1,
            explanation: "",
            type: "identification",
            acceptedAnswers: ["Mitochondria", ""],
            caseSensitive: false,
          },
        ],
      },
    ];
    localStorage.setItem("petals:quiz-drafts", JSON.stringify(legacy));
    const loaded = loadQuizDrafts();
    expect(loaded).toHaveLength(1);
    const q = loaded[0]?.questions[0];
    if (q?.type !== "identification") throw new Error("wrong type");
    expect(q.acceptedAnswers).toHaveLength(2);
    expect(q.acceptedAnswers[0]).toMatchObject({ text: "Mitochondria" });
    expect(typeof q.acceptedAnswers[0]?.id).toBe("string");
    // Migration writes through to :v1 and clears the legacy key.
    expect(localStorage.getItem("petals:quiz-drafts:v1")).not.toBeNull();
    expect(localStorage.getItem("petals:quiz-drafts")).toBeNull();
  });
});
