import type { QuizDraft, QuizQuestion } from "@/modules/core/types";
import { uid } from "./quizIds";
import { createMaterialId } from "./materialId";
import { QUIZ_LIMITS, truncateText } from "./quizValidation";

/**
 * Draft sanitising + legacy localStorage reading.
 *
 * The live store is IndexedDB (`quizDb`); this module owns two things it still
 * needs: making any parsed draft safe to render, and reading the drafts written
 * by earlier versions so they can be migrated across once.
 */

const V1_STORAGE_KEY = "petals:quiz-drafts:v1";
const LEGACY_STORAGE_KEY = "petals:quiz-drafts";

/**
 * Cap the raw JSON we are willing to parse. Drafts can hold inline images, so
 * this is far larger than a text-only shelf would need — still bounded enough
 * to reject a hostile/corrupt payload before `JSON.parse`.
 */
const MAX_DRAFTS_JSON = 4_000_000;

type StoredAnswer = string | { id?: unknown; text?: unknown };

/**
 * Asset ids only. Images live in the asset store as Blobs, so a draft holds a
 * reference rather than a payload — a malformed or hand-edited id simply means
 * "no image" instead of a broken render.
 */
function sanitizeImageId(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!/^img_[A-Za-z0-9_-]{1,80}$/.test(trimmed)) return "";
  return trimmed;
}

function normalizeAcceptedAnswers(
  value: unknown,
): { id: string; text: string }[] {
  if (!Array.isArray(value)) return [{ id: uid("ans"), text: "" }];
  const next: { id: string; text: string }[] = [];
  for (const item of value as StoredAnswer[]) {
    if (typeof item === "string") {
      next.push({
        id: uid("ans"),
        text: truncateText(item, QUIZ_LIMITS.option),
      });
    } else if (
      item &&
      typeof item === "object" &&
      typeof item.text === "string"
    ) {
      next.push({
        id: typeof item.id === "string" && item.id ? item.id : uid("ans"),
        text: truncateText(item.text, QUIZ_LIMITS.option),
      });
    }
    if (next.length >= QUIZ_LIMITS.optionsPerQuestion) break;
  }
  return next.length > 0 ? next : [{ id: uid("ans"), text: "" }];
}

/** Shared sanitiser for enumeration items and sequence steps. */
function normalizeTextItems(
  value: unknown,
  prefix: "item" | "step",
  max: number,
): { id: string; text: string }[] {
  const next: { id: string; text: string }[] = [];
  if (!Array.isArray(value)) return next;
  for (const item of value as Array<{ id?: unknown; text?: unknown }>) {
    if (!item || typeof item !== "object" || typeof item.text !== "string") {
      continue;
    }
    next.push({
      id:
        typeof item.id === "string" && item.id
          ? item.id.slice(0, 64)
          : uid(prefix),
      text: truncateText(item.text, QUIZ_LIMITS.option),
    });
    if (next.length >= max) break;
  }
  return next;
}

function clampNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function sanitizeQuestion(raw: QuizQuestion): QuizQuestion {
  // Legacy drafts stored the picture inline on the question; the asset
  // reference replaces it, so the old field is dropped rather than carried.
  const { image: _legacyImage, ...q } = raw as QuizQuestion & {
    image?: unknown;
  };
  const base = {
    prompt: truncateText(q.prompt, QUIZ_LIMITS.prompt),
    imageId: sanitizeImageId((q as { imageId?: unknown }).imageId),
    explanation: truncateText(
      (q as { explanation?: unknown }).explanation,
      QUIZ_LIMITS.explanation,
    ),
    points:
      typeof q.points === "number" && Number.isFinite(q.points)
        ? Math.max(0, Math.min(1000, Math.round(q.points)))
        : 0,
  };
  switch (q.type) {
    case "multiple-choice": {
      const options = Array.isArray(q.options)
        ? q.options.slice(0, QUIZ_LIMITS.optionsPerQuestion).map((o) => ({
            id: typeof o.id === "string" ? o.id.slice(0, 64) : uid("opt"),
            text: truncateText(o.text, QUIZ_LIMITS.option),
          }))
        : [];
      // Multi-answer is the current shape; a single `correctOptionId` from an
      // earlier session is lifted into a one-item list.
      const legacy = q as {
        correctOptionId?: unknown;
        correctOptionIds?: unknown;
      };
      const rawIds = Array.isArray(legacy.correctOptionIds)
        ? legacy.correctOptionIds
        : typeof legacy.correctOptionId === "string"
          ? [legacy.correctOptionId]
          : [];
      const existing = new Set(options.map((o) => o.id));
      const correctOptionIds = [
        ...new Set(
          rawIds.filter(
            (id): id is string => typeof id === "string" && existing.has(id),
          ),
        ),
      ];
      const { correctOptionId: _legacy, ...rest } = q as typeof q & {
        correctOptionId?: unknown;
      };
      return { ...rest, ...base, options, correctOptionIds };
    }
    case "identification":
      return {
        ...q,
        ...base,
        acceptedAnswers: normalizeAcceptedAnswers(
          (q as { acceptedAnswers?: unknown }).acceptedAnswers,
        ),
      };
    case "matching":
      return {
        ...q,
        ...base,
        pairs: Array.isArray(q.pairs)
          ? q.pairs.slice(0, QUIZ_LIMITS.pairsPerQuestion).map((p) => ({
              id: typeof p.id === "string" ? p.id.slice(0, 64) : uid("pair"),
              left: truncateText(p.left, QUIZ_LIMITS.option),
              right: truncateText(p.right, QUIZ_LIMITS.option),
            }))
          : [],
      };
    case "essay":
      return {
        ...q,
        ...base,
        minWords: clampNumber(
          (q as { minWords?: unknown }).minWords,
          0,
          QUIZ_LIMITS.minWords,
          0,
        ),
        sampleAnswer: truncateText(
          (q as { sampleAnswer?: unknown }).sampleAnswer,
          QUIZ_LIMITS.explanation,
        ),
      };
    case "reflection": {
      const raw = (q as { guidingQuestions?: unknown }).guidingQuestions;
      const guidingQuestions = Array.isArray(raw)
        ? raw.slice(0, QUIZ_LIMITS.guidingQuestions).flatMap((guide) => {
            // Older drafts stored bare strings; keep them readable and give
            // each one an id so the editor can key rows stably.
            if (typeof guide === "string") {
              return [
                {
                  id: uid("guide"),
                  text: truncateText(guide, QUIZ_LIMITS.option),
                },
              ];
            }
            if (guide && typeof guide === "object") {
              const value = guide as { id?: unknown; text?: unknown };
              return [
                {
                  id:
                    typeof value.id === "string" && value.id
                      ? value.id
                      : uid("guide"),
                  text: truncateText(value.text, QUIZ_LIMITS.option),
                },
              ];
            }
            return [];
          })
        : [];
      return {
        ...q,
        ...base,
        minWords: clampNumber(
          (q as { minWords?: unknown }).minWords,
          0,
          QUIZ_LIMITS.minWords,
          0,
        ),
        guidingQuestions,
      };
    }
    case "enumeration": {
      const items = normalizeTextItems(
        (q as { items?: unknown }).items,
        "item",
        QUIZ_LIMITS.itemsPerQuestion,
      );
      const ceiling = Math.max(1, items.length);
      return {
        ...q,
        ...base,
        items,
        requiredCount: clampNumber(
          (q as { requiredCount?: unknown }).requiredCount,
          1,
          ceiling,
          ceiling,
        ),
        scoring:
          (q as { scoring?: unknown }).scoring === "perfect"
            ? "perfect"
            : "partial",
      };
    }
    case "sequence":
      return {
        ...q,
        ...base,
        steps: normalizeTextItems(
          (q as { steps?: unknown }).steps,
          "step",
          QUIZ_LIMITS.stepsPerQuestion,
        ),
      };
    default:
      return { ...q, ...base };
  }
}

/** Make one draft safe to store or render, whatever came in from outside. */
export function sanitizeDraft(draft: QuizDraft): QuizDraft {
  return {
    ...draft,
    id:
      typeof draft.id === "string" && draft.id
        ? draft.id.slice(0, 64)
        : createMaterialId(),
    title: truncateText(draft.title, QUIZ_LIMITS.title),
    description: truncateText(
      (draft as { description?: unknown }).description,
      QUIZ_LIMITS.description,
    ),
    coverImageId: sanitizeImageId(
      (draft as { coverImageId?: unknown }).coverImageId,
    ),
    questions: Array.isArray(draft.questions)
      ? draft.questions
          .slice(0, QUIZ_LIMITS.questionsPerQuiz)
          .filter(
            (q): q is QuizQuestion =>
              !!q && typeof q === "object" && "type" in q,
          )
          .map((q) =>
            q.type === "identification"
              ? sanitizeQuestion({
                  ...q,
                  acceptedAnswers: normalizeAcceptedAnswers(
                    (q as { acceptedAnswers?: unknown }).acceptedAnswers,
                  ),
                } as QuizQuestion)
              : sanitizeQuestion(q),
          )
      : [],
  };
}

/** Sanitise a parsed array of drafts, capped at the shelf limit. */
export function coerceDrafts(value: unknown): QuizDraft[] {
  if (!Array.isArray(value)) return [];
  return (value as QuizDraft[])
    .slice(0, QUIZ_LIMITS.drafts)
    .map((d) => sanitizeDraft(d));
}

function parseStored(key: string): unknown[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    // Guard against a multi-MB hostile value before JSON.parse.
    if (raw.length > MAX_DRAFTS_JSON) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.slice(0, QUIZ_LIMITS.drafts) : [];
  } catch {
    return null;
  }
}

/**
 * Drafts left in localStorage by earlier versions, raw and unsanitised, ready
 * to migrate. The versioned key wins over the unversioned one so a cleared
 * shelf is never resurrected from older data. Read-only — clearing is a
 * separate step so a failed migration stays retryable — and deliberately not
 * sanitised, so the migration can lift inline images into the asset store
 * before the sanitiser drops the legacy `image` field.
 */
export function readLegacyDraftsRaw(): unknown[] {
  return parseStored(V1_STORAGE_KEY) ?? parseStored(LEGACY_STORAGE_KEY) ?? [];
}

/** True when either legacy key still holds something to migrate. */
export function hasLegacyDrafts(): boolean {
  try {
    return (
      localStorage.getItem(V1_STORAGE_KEY) !== null ||
      localStorage.getItem(LEGACY_STORAGE_KEY) !== null
    );
  } catch {
    return false;
  }
}

/** Called only after a successful migration — never on its own. */
export function clearLegacyDrafts(): void {
  try {
    localStorage.removeItem(V1_STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // storage unavailable — nothing to clear
  }
}
