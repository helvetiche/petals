import { beforeEach, describe, expect, it } from "vitest";
import {
  createQuestion,
  createQuizDraft,
  duplicateOptionIds,
  isQuestionComplete,
  quizTotals,
} from "@/modules/features/builder/quizFactory";
import {
  clearLegacyDrafts,
  coerceDrafts,
  hasLegacyDrafts,
  readLegacyDraftsRaw,
  sanitizeDraft,
} from "@/modules/features/builder/quizStorage";
import { QUIZ_LIMITS } from "@/modules/features/builder/quizValidation";
import { MATERIAL_ID_PATTERN } from "@/modules/features/builder/materialId";
import {
  clampOffset,
  coverScale,
  outputSize,
  scaledSize,
} from "@/modules/features/builder/quizImage";

describe("quizFactory", () => {
  it("creates one starter slide per new draft", () => {
    const draft = createQuizDraft();
    expect(draft.id).toMatch(MATERIAL_ID_PATTERN);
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
      expect(mc.options).toHaveLength(2);
      expect(mc.correctOptionIds).toEqual([]);
    }
    const tf = createQuestion("true-false");
    if (tf.type === "true-false") expect(tf.correctAnswer).toBeNull();
    const match = createQuestion("matching");
    if (match.type === "matching")
      expect(match.pairs.length).toBeGreaterThanOrEqual(2);
    const essay = createQuestion("essay");
    if (essay.type === "essay") {
      expect(essay.sampleAnswer).toBe("");
      expect(essay.minWords).toBeGreaterThan(0);
    }
    const reflection = createQuestion("reflection");
    if (reflection.type === "reflection")
      expect(reflection.guidingQuestions).toHaveLength(1);
    const enumeration = createQuestion("enumeration");
    if (enumeration.type === "enumeration") {
      expect(enumeration.items).toHaveLength(3);
      expect(enumeration.requiredCount).toBe(3);
    }
    const sequence = createQuestion("sequence");
    if (sequence.type === "sequence") expect(sequence.steps).toHaveLength(3);
  });

  it("validates completeness per type", () => {
    const mc = createQuestion("multiple-choice");
    expect(isQuestionComplete(mc)).toBe(false);
    if (mc.type === "multiple-choice") {
      mc.prompt = "Which organelle is the post office?";
      mc.options[0]!.text = "Golgi";
      mc.options[1]!.text = "Ribosome";
      expect(isQuestionComplete(mc)).toBe(false);
      mc.correctOptionIds = [mc.options[0]!.id];
      expect(isQuestionComplete(mc)).toBe(true);
      // Multi-answer is allowed, as long as every marked id is a filled option.
      mc.correctOptionIds = [mc.options[0]!.id, mc.options[1]!.id];
      expect(isQuestionComplete(mc)).toBe(true);
    }
    const idq = createQuestion("identification");
    if (idq.type === "identification") {
      idq.prompt = "Powerhouse of the cell?";
      expect(isQuestionComplete(idq)).toBe(false);
      idq.acceptedAnswers = [{ id: "ans_test", text: "Mitochondria" }];
      expect(isQuestionComplete(idq)).toBe(true);
    }
    const enumeration = createQuestion("enumeration");
    enumeration.prompt = "Name the three states of matter.";
    expect(isQuestionComplete(enumeration)).toBe(false);
    if (enumeration.type === "enumeration") {
      enumeration.items[0]!.text = "Solid";
      expect(isQuestionComplete(enumeration)).toBe(true);
    }
    const sequence = createQuestion("sequence");
    sequence.prompt = "Order the brewing steps.";
    if (sequence.type === "sequence") {
      sequence.steps[0]!.text = "Boil water";
      expect(isQuestionComplete(sequence)).toBe(false);
      sequence.steps[1]!.text = "Add leaves";
      expect(isQuestionComplete(sequence)).toBe(true);
    }
    // Open-response slides are complete with a prompt alone.
    const essay = createQuestion("essay");
    expect(isQuestionComplete(essay)).toBe(false);
    essay.prompt = "Explain why leaves change colour.";
    expect(isQuestionComplete(essay)).toBe(true);
  });

  it("flags duplicate option text and blocks readiness", () => {
    const mc = createQuestion("multiple-choice");
    if (mc.type !== "multiple-choice") throw new Error("wrong type");
    mc.prompt = "Which organelle ships proteins?";
    mc.options[0]!.text = "Golgi";
    mc.options[1]!.text = "Ribosome";
    mc.options.push({ id: "opt_test_third", text: "  golgi " });
    mc.correctOptionIds = [mc.options[0]!.id];

    expect([...duplicateOptionIds(mc.options)].sort()).toEqual(
      [mc.options[0]!.id, mc.options[2]!.id].sort(),
    );
    // A clashing duplicate keeps the slide from counting as ready.
    expect(isQuestionComplete(mc)).toBe(false);

    mc.options[2]!.text = "Nucleus";
    expect(duplicateOptionIds(mc.options).size).toBe(0);
    expect(isQuestionComplete(mc)).toBe(true);
  });

  it("treats blank options as empty, not duplicates", () => {
    const mc = createQuestion("multiple-choice");
    if (mc.type !== "multiple-choice") throw new Error("wrong type");
    expect(duplicateOptionIds(mc.options).size).toBe(0);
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

describe("quizImage", () => {
  it("sizes automatically from the aspect within a long-edge budget", () => {
    expect(outputSize(16 / 9, 1280)).toEqual({ width: 1280, height: 720 });
    expect(outputSize(1, 1280)).toEqual({ width: 1280, height: 1280 });
    expect(outputSize(9 / 16, 1280)).toEqual({ width: 720, height: 1280 });
    // Nonsense aspects fall back to square instead of dividing by zero.
    expect(outputSize(0, 1280)).toEqual({ width: 1280, height: 1280 });
  });

  it("covers the frame without letterboxing", () => {
    // A wide image in a squarer frame: the short edge drives the cover scale.
    expect(
      coverScale({ width: 1000, height: 500 }, { width: 400, height: 300 }),
    ).toBe(0.6);
    // Degenerate sizes must not divide by zero.
    expect(
      coverScale({ width: 0, height: 0 }, { width: 400, height: 300 }),
    ).toBe(1);
  });

  it("swaps the displayed bounds on a quarter turn", () => {
    const natural = { width: 1000, height: 500 };
    const frame = { width: 200, height: 200 };
    expect(scaledSize(natural, frame, 1, 0)).toEqual({
      width: 400,
      height: 200,
    });
    expect(scaledSize(natural, frame, 1, 90)).toEqual({
      width: 200,
      height: 400,
    });
  });

  it("clamps pan so the frame can never show a gap", () => {
    const frame = { width: 100, height: 100 };
    expect(
      clampOffset({ x: 100, y: -100 }, { width: 200, height: 200 }, frame),
    ).toEqual({ x: 50, y: -50 });
    // Already smaller than the frame → snapped back to centre.
    expect(
      clampOffset({ x: 10, y: 10 }, { width: 50, height: 50 }, frame),
    ).toEqual({ x: 0, y: 0 });
  });
});

describe("quizStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("keeps a well-formed image reference and drops anything else", () => {
    const draft = createQuizDraft();
    const question = draft.questions[0]!;
    const valid = "img_3f2a1b0c-9d4e-4a11-b2c3-4d5e6f708192";

    question.imageId = valid;
    expect(sanitizeDraft(draft).questions[0]?.imageId).toBe(valid);

    question.imageId = "https://example.com/cat.png";
    expect(sanitizeDraft(draft).questions[0]?.imageId).toBe("");

    question.imageId = "data:image/png;base64,AAAA";
    expect(sanitizeDraft(draft).questions[0]?.imageId).toBe("");

    question.imageId = "img_" + "x".repeat(200);
    expect(sanitizeDraft(draft).questions[0]?.imageId).toBe("");
  });

  it("lifts a legacy single correct option into the multi-answer list", () => {
    const draft = createQuizDraft();
    const mc = draft.questions[0]!;
    if (mc.type !== "multiple-choice") throw new Error("wrong type");
    mc.options[0]!.text = "Golgi";
    mc.options[1]!.text = "Ribosome";
    const legacy = {
      ...draft,
      questions: [
        {
          ...mc,
          correctOptionId: mc.options[1]!.id,
          correctOptionIds: undefined,
        },
      ],
    };

    const stored = sanitizeDraft(legacy as never).questions[0]!;
    if (stored.type !== "multiple-choice") throw new Error("wrong type");
    expect(stored.correctOptionIds).toEqual([mc.options[1]!.id]);
    expect("correctOptionId" in stored).toBe(false);
  });

  it("keeps several correct options and drops ids that no longer exist", () => {
    const draft = createQuizDraft();
    const mc = draft.questions[0]!;
    if (mc.type !== "multiple-choice") throw new Error("wrong type");
    mc.options[0]!.text = "Golgi";
    mc.options[1]!.text = "Ribosome";
    mc.correctOptionIds = [mc.options[0]!.id, mc.options[1]!.id, "opt_gone"];

    const stored = sanitizeDraft(draft).questions[0]!;
    if (stored.type !== "multiple-choice") throw new Error("wrong type");
    expect(stored.correctOptionIds).toEqual([
      mc.options[0]!.id,
      mc.options[1]!.id,
    ]);
  });

  it("strips a legacy inline image instead of carrying it forward", () => {
    const draft = createQuizDraft();
    const legacy = {
      ...draft,
      questions: [
        { ...draft.questions[0]!, image: "data:image/png;base64,iVBORw0KGgo=" },
      ],
    };
    const stored = sanitizeDraft(legacy as never);
    expect("image" in stored.questions[0]!).toBe(false);
    expect(stored.questions[0]?.imageId).toBe("");
  });

  it("truncates over-long text instead of trusting the caller", () => {
    const draft = createQuizDraft();
    const stored = sanitizeDraft({ ...draft, title: "x".repeat(500) });
    expect(stored.title).toHaveLength(QUIZ_LIMITS.title);
    expect(stored.questions).toHaveLength(1);
  });

  it("keeps a valid cover asset and caps the description", () => {
    const draft = createQuizDraft();
    const stored = sanitizeDraft({
      ...draft,
      description: "x".repeat(500),
      coverImageId: "img_abc-123",
    });
    expect(stored.description).toHaveLength(QUIZ_LIMITS.description);
    expect(stored.coverImageId).toBe("img_abc-123");

    expect(
      sanitizeDraft({ ...draft, coverImageId: "https://example.com/bg.png" })
        .coverImageId,
    ).toBe("");
  });

  it("reads legacy drafts with the pre-v1 string answer shape", () => {
    const draft = createQuizDraft();
    const legacy = [
      {
        ...draft,
        questions: [
          {
            id: "q_legacy",
            prompt: "Powerhouse?",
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

    const loaded = coerceDrafts(readLegacyDraftsRaw());
    expect(loaded).toHaveLength(1);
    const q = loaded[0]?.questions[0];
    if (q?.type !== "identification") throw new Error("wrong type");
    expect(q.acceptedAnswers).toHaveLength(2);
    expect(q.acceptedAnswers[0]).toMatchObject({ text: "Mitochondria" });
    expect(typeof q.acceptedAnswers[0]?.id).toBe("string");
  });

  it("never destroys legacy data on read — migration must be retryable", () => {
    const draft = createQuizDraft();
    localStorage.setItem("petals:quiz-drafts:v1", JSON.stringify([draft]));
    localStorage.setItem("petals:quiz-drafts", JSON.stringify([draft]));

    expect(hasLegacyDrafts()).toBe(true);
    expect(coerceDrafts(readLegacyDraftsRaw())).toHaveLength(1);
    // Reading is non-destructive: only an explicit clear removes the source.
    expect(localStorage.getItem("petals:quiz-drafts")).not.toBeNull();

    clearLegacyDrafts();
    expect(hasLegacyDrafts()).toBe(false);
  });

  it("returns nothing for unparseable legacy payloads", () => {
    localStorage.setItem("petals:quiz-drafts:v1", "{not json");
    expect(coerceDrafts(readLegacyDraftsRaw())).toEqual([]);
    localStorage.setItem("petals:quiz-drafts:v1", JSON.stringify("nope"));
    expect(coerceDrafts(readLegacyDraftsRaw())).toEqual([]);
  });
});
