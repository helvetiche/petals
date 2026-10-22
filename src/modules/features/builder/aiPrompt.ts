/**
 * Prompt helpers behind the AI menu.
 *
 * These are deterministic, offline drafts — no request leaves the browser. The
 * menu deliberately calls small pure functions so a real model call can be
 * swapped in here later without touching the UI.
 */

const WORDY: Array<[RegExp, string]> = [
  [/\bin order to\b/gi, "to"],
  [/\bdue to the fact that\b/gi, "because"],
  [/\bat this point in time\b/gi, "now"],
  [/\bin the event that\b/gi, "if"],
  [/\bprior to\b/gi, "before"],
  [/\bsubsequent to\b/gi, "after"],
  [/\bthe majority of\b/gi, "most"],
  [/\ba large number of\b/gi, "many"],
  [/\bis able to\b/gi, "can"],
  [/\bhas the ability to\b/gi, "can"],
  [/\bmake a decision\b/gi, "decide"],
];

const INTERROGATIVE =
  /^(who|what|when|where|why|how|which|whose|is|are|was|were|do|does|did|can|could|should|would|will|has|have)\b/i;

function tidy(input: string): string {
  let text = input.replace(/\s+/g, " ").trim();
  if (!text) return "";
  text = text.replace(/\s+([,.;:!?])/g, "$1");
  text = text.replace(/\bi\b/g, "I");
  text = text.replace(/^([a-z])/, (letter) => letter.toUpperCase());
  return text;
}

function finish(text: string): string {
  const hadQuestionMark = /\?\s*$/.test(text);
  const trimmed = text.replace(/[\s,;:.!?…]+$/, "");
  if (!trimmed) return "";
  return `${trimmed}${hadQuestionMark || INTERROGATIVE.test(trimmed) ? "?" : "."}`;
}

/** Clearer wording, same meaning. */
export function rewritePrompt(input: string): string {
  const text = tidy(input);
  if (!text) return "";
  const plain = WORDY.reduce(
    (current, [pattern, replacement]) => current.replace(pattern, replacement),
    text,
  );
  return finish(tidy(plain));
}

/** Same idea, cut down to the essentials. */
export function shortenPrompt(input: string): string {
  const text = rewritePrompt(input);
  if (!text) return "";

  // Drop asides before resorting to a hard trim.
  const withoutAsides = text
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const source = withoutAsides || text;
  if (source.length <= 90) return source;

  const firstStop = source.search(/[.?!]\s/);
  if (firstStop !== -1 && firstStop <= 90) {
    return source.slice(0, firstStop + 1);
  }

  const cut = source.slice(0, 90);
  const lastSpace = cut.lastIndexOf(" ");
  const body = (lastSpace > 50 ? cut.slice(0, lastSpace) : cut).replace(
    /[\s,;:.-]+$/,
    "",
  );
  return `${body}…`;
}
