import { describe, expect, it } from "vitest";
import { rewritePrompt, shortenPrompt } from "./aiPrompt";

describe("rewritePrompt", () => {
  it("tidies spacing, capitalisation and the question mark", () => {
    expect(rewritePrompt("  what is  the capital of the united states  ")).toBe(
      "What is the capital of the united states?",
    );
  });

  it("replaces wordy phrasing without losing the question", () => {
    expect(rewritePrompt("In order to pass, what is able to help?")).toBe(
      "To pass, what can help?",
    );
  });

  it("leaves an empty prompt empty", () => {
    expect(rewritePrompt("   ")).toBe("");
  });
});

describe("shortenPrompt", () => {
  it("drops asides and keeps the sentence whole", () => {
    expect(
      shortenPrompt("Which organelle (the one with the folds) ships proteins?"),
    ).toBe("Which organelle ships proteins?");
  });

  it("caps a long prompt at a word boundary", () => {
    const long = `Explain ${"why ".repeat(40)}it matters?`;
    const short = shortenPrompt(long);
    expect(short.length).toBeLessThanOrEqual(91);
    expect(short.endsWith("…")).toBe(true);
  });
});
