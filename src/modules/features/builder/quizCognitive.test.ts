import { describe, expect, it } from "vitest";
import type { QuestionType } from "@/modules/core/types";
import { cognitiveProfile, questionCognitive } from "./quizCognitive";
import { createQuestion } from "./quizFactory";

function q(type: QuestionType, prompt = "") {
  const question = createQuestion(type);
  question.prompt = prompt;
  return question;
}

describe("questionCognitive", () => {
  it("reads a true/false item as recall-heavy", () => {
    const weights = questionCognitive(q("true-false"));
    expect(weights.memorization).toBeGreaterThan(0.8);
  });

  it("lifts critical thinking when the prompt asks why or to compare", () => {
    const base = questionCognitive(q("multiple-choice"));
    const prompted = questionCognitive(
      q("multiple-choice", "Compare these two processes and explain why."),
    );
    expect(prompted.critical).toBeGreaterThan(base.critical);
  });

  it("lifts creativity for design prompts on open responses", () => {
    const essay = questionCognitive(
      q("essay", "Design a plan for a balanced ecosystem."),
    );
    const reflection = questionCognitive(
      q("reflection", "Imagine a different ending and write it."),
    );
    expect(essay.creative).toBeGreaterThan(essay.memorization);
    expect(reflection.creative).toBeGreaterThan(reflection.memorization);
  });

  it("normalises every question to one", () => {
    for (const type of [
      "multiple-choice",
      "identification",
      "true-false",
      "matching",
      "sequence",
      "enumeration",
      "essay",
      "reflection",
    ] as QuestionType[]) {
      const weights = questionCognitive(q(type, "Explain why this matters."));
      const total = weights.memorization + weights.critical + weights.creative;
      expect(total).toBeCloseTo(1, 5);
    }
  });
});

describe("cognitiveProfile", () => {
  it("keeps a deck of recall questions recall-heavy", () => {
    const profile = cognitiveProfile([
      q("true-false", "What is the capital of France?"),
      q("identification", "Define photosynthesis."),
    ]);
    expect(profile.memorization).toBeGreaterThan(55);
    expect(profile.label).toBe("Recall-heavy");
    expect(profile.memorization + profile.critical + profile.creative).toBe(
      100,
    );
  });

  it("labels a reasoning-and-design deck as stretch-heavy", () => {
    const profile = cognitiveProfile([
      q("essay", "Design a solution and justify your choices."),
      q("reflection", "Imagine a different ending and write it."),
      q("matching", "Compare the causes and consequences."),
    ]);
    expect(profile.memorization).toBeLessThanOrEqual(35);
    expect(profile.critical + profile.creative).toBeGreaterThanOrEqual(65);
    expect(profile.label).toBe("Stretch-heavy");
  });
});
