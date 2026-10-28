import type { QuizQuestion } from "@/modules/core/types";

export type DifficultyLevel = 1 | 2 | 3;

export type QuestionDifficulty = {
  level: DifficultyLevel;
  label: "Easy" | "Medium" | "Hard";
  /** Short reason, shown as a title tooltip and to assistive tech. */
  detail: string;
};

const LABELS: Record<DifficultyLevel, QuestionDifficulty["label"]> = {
  1: "Easy",
  2: "Medium",
  3: "Hard",
};

function levelFor(value: number, easyMax: number, mediumMax: number) {
  const level: DifficultyLevel =
    value <= easyMax ? 1 : value <= mediumMax ? 2 : 3;
  return { level, label: LABELS[level] };
}

function words(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function filled(text: string): boolean {
  return text.trim().length > 0;
}

function longestAnswer(answers: ReadonlyArray<{ text: string }>): number {
  return answers.reduce((max, answer) => {
    const length = answer.text.trim().length;
    return length > max ? length : max;
  }, 0);
}

/**
 * questionDifficulty — a fast, explainable hint for the builder.
 *
 * It is deliberately a rule of thumb, not a psychometric model: the shelf and
 * the slide canvas just need to show whether a question asks more of the
 * learner. The rule mirrors how each format gets harder:
 *  - choice: more options, fewer correct answers
 *  - identification: a longer target word
 *  - true/false: a longer stem
 *  - matching: more pairs
 *  - essay/reflection: a longer expected response
 *  - enumeration: more required items
 *  - sequence: more steps
 */
export function questionDifficulty(q: QuizQuestion): QuestionDifficulty {
  switch (q.type) {
    case "multiple-choice": {
      const options = q.options.filter((o) => filled(o.text)).length;
      const correct = Math.max(
        1,
        q.correctOptionIds.filter((id) =>
          q.options.some((o) => o.id === id && filled(o.text)),
        ).length,
      );
      const score = Math.max(1, options - correct);
      const { level, label } = levelFor(score, 2, 4);
      return {
        level,
        label,
        detail: `${options} options · ${correct} correct`,
      };
    }
    case "identification": {
      const length = longestAnswer(q.acceptedAnswers);
      const { level, label } = levelFor(length, 8, 16);
      return { level, label, detail: `${length}-character answer` };
    }
    case "true-false": {
      const count = words(q.prompt);
      const { level, label } = levelFor(count, 10, 20);
      return { level, label, detail: `${count}-word stem` };
    }
    case "matching": {
      const count = q.pairs.filter(
        (p) => filled(p.left) && filled(p.right),
      ).length;
      const { level, label } = levelFor(count, 3, 5);
      return { level, label, detail: `${count} pairs` };
    }
    case "essay":
    case "reflection": {
      const target = q.minWords > 0 ? q.minWords : words(q.prompt);
      const { level, label } = levelFor(target, 50, 120);
      return {
        level,
        label,
        detail:
          q.minWords > 0 ? `${target}-word target` : `${target}-word prompt`,
      };
    }
    case "enumeration": {
      const count = Math.max(1, q.requiredCount);
      const { level, label } = levelFor(count, 3, 5);
      return { level, label, detail: `${count} required items` };
    }
    case "sequence": {
      const count = q.steps.filter((step) => filled(step.text)).length;
      const { level, label } = levelFor(count, 3, 5);
      return { level, label, detail: `${count} steps` };
    }
  }
}
