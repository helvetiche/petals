import { describe, expect, it } from "vitest";
import type {
  EnumerationQuestion,
  EssayQuestion,
  IdentificationQuestion,
  MatchingQuestion,
  MultipleChoiceQuestion,
  SequenceQuestion,
  TrueFalseQuestion,
} from "@/modules/core/types";
import { questionDifficulty } from "./quizDifficulty";
import { createQuestion } from "./quizFactory";

function choice(): MultipleChoiceQuestion {
  const q = createQuestion("multiple-choice");
  if (q.type !== "multiple-choice") throw new Error("wrong type");
  return q;
}

function identification(): IdentificationQuestion {
  const q = createQuestion("identification");
  if (q.type !== "identification") throw new Error("wrong type");
  return q;
}

function trueFalse(): TrueFalseQuestion {
  const q = createQuestion("true-false");
  if (q.type !== "true-false") throw new Error("wrong type");
  return q;
}

function matching(): MatchingQuestion {
  const q = createQuestion("matching");
  if (q.type !== "matching") throw new Error("wrong type");
  return q;
}

function essay(): EssayQuestion {
  const q = createQuestion("essay");
  if (q.type !== "essay") throw new Error("wrong type");
  return q;
}

function enumeration(): EnumerationQuestion {
  const q = createQuestion("enumeration");
  if (q.type !== "enumeration") throw new Error("wrong type");
  return q;
}

function sequence(): SequenceQuestion {
  const q = createQuestion("sequence");
  if (q.type !== "sequence") throw new Error("wrong type");
  return q;
}

describe("questionDifficulty", () => {
  it("makes choice questions harder with more options and fewer correct answers", () => {
    const q = choice();
    q.options = [
      { id: "a", text: "A" },
      { id: "b", text: "B" },
    ];
    q.correctOptionIds = ["a"];
    expect(questionDifficulty(q).level).toBe(1);

    q.options = Array.from({ length: 6 }, (_, i) => ({
      id: `o${i}`,
      text: `Option ${i}`,
    }));
    q.correctOptionIds = ["o0"];
    expect(questionDifficulty(q).level).toBe(3);

    q.correctOptionIds = ["o0", "o1", "o2"];
    expect(questionDifficulty(q).level).toBe(2);
  });

  it("uses the longest identification answer", () => {
    const q = identification();
    q.acceptedAnswers = [{ id: "a", text: "cell" }];
    expect(questionDifficulty(q).level).toBe(1);
    q.acceptedAnswers = [{ id: "a", text: "endoplasmic reticulum" }];
    expect(questionDifficulty(q).level).toBe(3);
  });

  it("uses the true/false stem length", () => {
    const q = trueFalse();
    q.prompt = "The mitochondria is the powerhouse of the cell.";
    expect(questionDifficulty(q).level).toBe(1);
    q.prompt = Array.from({ length: 24 }, () => "word").join(" ");
    expect(questionDifficulty(q).level).toBe(3);
  });

  it("uses matching pair count", () => {
    const q = matching();
    q.pairs = Array.from({ length: 6 }, (_, i) => ({
      id: `p${i}`,
      left: `L${i}`,
      right: `R${i}`,
    }));
    expect(questionDifficulty(q).level).toBe(3);
  });

  it("uses the essay word target", () => {
    const q = essay();
    q.minWords = 40;
    expect(questionDifficulty(q).level).toBe(1);
    q.minWords = 150;
    expect(questionDifficulty(q).level).toBe(3);
  });

  it("uses the enumeration required count", () => {
    const q = enumeration();
    q.requiredCount = 2;
    expect(questionDifficulty(q).level).toBe(1);
    q.requiredCount = 6;
    expect(questionDifficulty(q).level).toBe(3);
  });

  it("uses the sequence step count", () => {
    const q = sequence();
    q.steps = Array.from({ length: 6 }, (_, i) => ({
      id: `s${i}`,
      text: `Step ${i}`,
    }));
    expect(questionDifficulty(q).level).toBe(3);
  });
});
