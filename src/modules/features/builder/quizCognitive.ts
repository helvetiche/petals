import type { QuestionType, QuizQuestion } from "@/modules/core/types";

export type CognitiveBand = "memorization" | "critical" | "creative";

export type CognitiveWeights = Record<CognitiveBand, number>;

export type CognitiveProfile = {
  /** Percentages, 0–100, summing to 100. */
  memorization: number;
  critical: number;
  creative: number;
  label: "Recall-heavy" | "Balanced" | "Stretch-heavy";
  insight: string;
  nextMove: string;
};

export const COGNITIVE_META: Record<
  CognitiveBand,
  { label: string; short: string; description: string; color: string }
> = {
  memorization: {
    label: "Memorization",
    short: "Memory",
    description: "Recall, recognition, and definitions",
    color: "var(--color-sage-500, #8fa98b)",
  },
  critical: {
    label: "Critical thinking",
    short: "Critical",
    description: "Compare, analyze, justify, evaluate",
    color: "var(--color-orange-400, #fb923c)",
  },
  creative: {
    label: "Creativity",
    short: "Creative",
    description: "Generate, design, compose, plan",
    color: "#9b8ac4",
  },
};

/**
 * Format is the first signal. A true/false item is mostly recognition; an
 * essay or reflection is mostly reasoning/creation. Prompt verbs then nudge
 * the mix, following the Revised Bloom's Taxonomy and Webb's DOK traditions:
 *
 *   Remember/Understand (DOK 1)        → memorization
 *   Apply/Analyze/Evaluate (DOK 2–3)   → critical thinking
 *   Create (DOK 4)                     → creativity
 *
 * This is deliberately a heuristic, not a grade: Webb stresses that verbs
 * alone do not set cognitive demand — what students must do with the content
 * does. The UI says so.
 */
const TYPE_BASE: Record<QuestionType, CognitiveWeights> = {
  "multiple-choice": { memorization: 0.55, critical: 0.35, creative: 0.1 },
  identification: { memorization: 0.75, critical: 0.2, creative: 0.05 },
  "true-false": { memorization: 0.85, critical: 0.1, creative: 0.05 },
  matching: { memorization: 0.45, critical: 0.45, creative: 0.1 },
  sequence: { memorization: 0.5, critical: 0.35, creative: 0.15 },
  enumeration: { memorization: 0.55, critical: 0.3, creative: 0.15 },
  essay: { memorization: 0.1, critical: 0.55, creative: 0.35 },
  reflection: { memorization: 0.05, critical: 0.45, creative: 0.5 },
};

const MEMORY_VERBS =
  /\b(define|list|name|identify|label|recall|state|match|select|choose|locate|recite|quote|reproduce|who|when|where)\b/i;

const CRITICAL_VERBS =
  /\b(analy[sz]e|compare|contrast|evaluate|justify|explain|infer|critique|examine|distinguish|argue|defend|solve|apply|interpret|predict|prioriti[sz]e|recommend|assess|test|prove|support|why|how)\b/i;

const CREATIVE_VERBS =
  /\b(create|design|compose|invent|imagine|plan|propose|construct|develop|formulate|write|produce|generate|adapt|model|story|poem|build|devise)\b/i;

const VERB_BOOST = 0.22;

/** Per-question weights, normalised to 1. */
export function questionCognitive(q: QuizQuestion): CognitiveWeights {
  const weights = { ...TYPE_BASE[q.type] };
  const prompt = q.prompt.toLowerCase();

  if (MEMORY_VERBS.test(prompt)) weights.memorization += VERB_BOOST;
  if (CRITICAL_VERBS.test(prompt)) weights.critical += VERB_BOOST;
  if (CREATIVE_VERBS.test(prompt)) weights.creative += VERB_BOOST;

  const total = weights.memorization + weights.critical + weights.creative || 1;
  return {
    memorization: weights.memorization / total,
    critical: weights.critical / total,
    creative: weights.creative / total,
  };
}

export function cognitiveProfile(questions: QuizQuestion[]): CognitiveProfile {
  if (questions.length === 0) {
    return {
      memorization: 0,
      critical: 0,
      creative: 0,
      label: "Balanced",
      insight: "Add a slide to see the cognitive mix.",
      nextMove: "Start with a recall check, then add a reasoning prompt.",
    };
  }

  const totals = questions.reduce(
    (sum, q) => {
      const weights = questionCognitive(q);
      sum.memorization += weights.memorization;
      sum.critical += weights.critical;
      sum.creative += weights.creative;
      return sum;
    },
    { memorization: 0, critical: 0, creative: 0 },
  );

  const raw = {
    memorization: (totals.memorization / questions.length) * 100,
    critical: (totals.critical / questions.length) * 100,
    creative: (totals.creative / questions.length) * 100,
  };

  // Round while keeping the three bands at exactly 100.
  const rounded = {
    memorization: Math.round(raw.memorization),
    critical: Math.round(raw.critical),
    creative: Math.round(raw.creative),
  };
  const drift =
    100 - (rounded.memorization + rounded.critical + rounded.creative);
  if (drift !== 0) {
    const largest = (Object.keys(rounded) as CognitiveBand[]).reduce((a, b) =>
      rounded[a] >= rounded[b] ? a : b,
    );
    rounded[largest] += drift;
  }

  const label: CognitiveProfile["label"] =
    rounded.memorization >= 55
      ? "Recall-heavy"
      : rounded.memorization <= 35 && rounded.critical + rounded.creative >= 65
        ? "Stretch-heavy"
        : "Balanced";

  const insight =
    label === "Recall-heavy"
      ? "Most of the deck asks learners to retrieve and recognise."
      : label === "Stretch-heavy"
        ? "The deck leans on reasoning and original thinking."
        : "Recall and higher-order thinking are both present.";

  const moves: string[] = [];
  if (rounded.memorization >= 55) {
    moves.push("add a compare or justify prompt");
  }
  if (rounded.critical < 30) {
    moves.push("ask a why or how question");
  }
  if (rounded.creative < 20) {
    moves.push("add a design or plan task");
  }

  return {
    ...rounded,
    label,
    insight,
    nextMove:
      moves.length > 0
        ? `To stretch it, ${moves.slice(0, 2).join(" and ")}.`
        : "Keep this balance as the deck grows.",
  };
}
