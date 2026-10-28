import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle,
  ClockCountdown,
  Eye,
  Hourglass,
  Pause,
  Play,
  Question,
  Star,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useAssetUrl } from "@/modules/features/builder/assetUrls";
import { questionLabel } from "@/modules/features/builder/quizValidation";
import { Mascot, type MascotExpression } from "@/modules/ui/primitives/Mascot";
import type {
  EssayQuestion,
  EnumerationQuestion,
  IdentificationQuestion,
  MatchingQuestion,
  MultipleChoiceQuestion,
  QuizDraft,
  QuizQuestion,
  ReflectionQuestion,
  SequenceQuestion,
  TrueFalseQuestion,
} from "@/modules/core/types";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

/** Preview pacing: 45s per slide, but a short quiz still gets a full minute. */
const SECONDS_PER_SLIDE = 45;
const MIN_PREVIEW_SECONDS = 60;

export function BuilderPreview({ draft }: { draft: QuizDraft }) {
  const reduce = useReducedMotion();
  const totalSeconds = Math.max(
    MIN_PREVIEW_SECONDS,
    draft.questions.length * SECONDS_PER_SLIDE,
  );
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  const [remaining, setRemaining] = useState(totalSeconds);
  const [running, setRunning] = useState(true);
  const [finished, setFinished] = useState(false);

  const q = draft.questions[idx];
  // Called unconditionally, before the guard below — hooks can't be skipped.
  const imageUrl = useAssetUrl(q?.imageId ?? "");
  const coverUrl = useAssetUrl(draft.coverImageId ?? "");
  const timeUp = remaining === 0;

  // Tick only while the preview is live. Flipping `ticking` clears the
  // interval at 0, on pause and on the results screen.
  const ticking = running && !finished && remaining > 0;
  useEffect(() => {
    if (!ticking) return;
    const timer = window.setInterval(
      () => setRemaining((s) => Math.max(0, s - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [ticking]);

  if (!q) return <EmptyPreview />;

  const answered = draft.questions.filter((question) =>
    isAnswered(question, picked[question.id] ?? []),
  ).length;
  const answerable = draft.questions.filter(
    (question) => question.type !== "matching",
  ).length;
  const totalPoints = draft.questions.reduce(
    (sum, question) => sum + question.points,
    0,
  );
  const allAnswered = answerable > 0 && answered === answerable;
  const timeCritical = remaining > 0 && remaining <= 10;
  const last = idx === draft.questions.length - 1;

  const resetSession = () => {
    setIdx(0);
    setPicked({});
    setRemaining(totalSeconds);
    setRunning(true);
    setFinished(false);
  };

  const resetTimer = () => {
    setRemaining(totalSeconds);
    setRunning(true);
  };

  const toggleTimer = () => {
    if (timeUp) resetTimer();
    else setRunning((value) => !value);
  };

  const expression: MascotExpression = timeUp
    ? "shock"
    : allAnswered
      ? "thumbs-up"
      : "thinking";

  return (
    <div className="relative min-w-0 flex-1 overflow-y-auto bg-transparent p-3 sm:p-6">
      {coverUrl ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url("${coverUrl}")`,
            opacity: 0.26,
          }}
        />
      ) : null}
      <div className="relative mx-auto w-full max-w-[720px]">
        {finished ? (
          <PreviewResults
            slides={draft.questions.length}
            answered={answered}
            answerable={answerable}
            totalPoints={totalPoints}
            timeTaken={totalSeconds - remaining}
            reduce={reduce ?? false}
            onRestart={resetSession}
          />
        ) : (
          <>
            <PreviewHeading draft={draft} />
            <PreviewSessionBar
              questions={draft.questions}
              idx={idx}
              onSelect={setIdx}
              expression={expression}
              remaining={remaining}
              totalSeconds={totalSeconds}
              running={running}
              onToggleTimer={toggleTimer}
              timeUp={timeUp}
              timeCritical={timeCritical}
              answered={answered}
              answerable={answerable}
              totalPoints={totalPoints}
            />
            {timeUp ? <TimeUpNotice onReset={resetTimer} /> : null}
            <PreviewQuestionCard
              q={q}
              imageUrl={imageUrl}
              picked={picked[q.id] ?? []}
              onPick={(value) =>
                setPicked((previous) => ({ ...previous, [q.id]: value }))
              }
              reduce={reduce ?? false}
              idx={idx}
              last={last}
              onBack={() => setIdx((index) => Math.max(0, index - 1))}
              onNext={() => {
                if (last) setFinished(true);
                else setIdx((index) => index + 1);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

function PreviewHeading({ draft }: { draft: QuizDraft }) {
  return (
    <header className="mb-3 px-1">
      <h2 className="font-serif text-[24px] font-semibold leading-tight tracking-[-0.01em] text-ink-900">
        {draft.title.trim() || "Untitled quiz"}
      </h2>
      {draft.description.trim() ? (
        <p className="mt-1 max-w-[60ch] text-[13px] leading-relaxed text-ink-500">
          {draft.description}
        </p>
      ) : null}
    </header>
  );
}

type PreviewSessionBarProps = {
  questions: QuizQuestion[];
  idx: number;
  onSelect: (index: number) => void;
  expression: MascotExpression;
  remaining: number;
  totalSeconds: number;
  running: boolean;
  onToggleTimer: () => void;
  timeUp: boolean;
  timeCritical: boolean;
  answered: number;
  answerable: number;
  totalPoints: number;
};

function PreviewSessionBar({
  questions,
  idx,
  onSelect,
  expression,
  remaining,
  totalSeconds,
  running,
  onToggleTimer,
  timeUp,
  timeCritical,
  answered,
  answerable,
  totalPoints,
}: PreviewSessionBarProps) {
  return (
    <section
      aria-label="Preview session"
      className="mb-3 overflow-hidden rounded-[20px] border border-blush-200 bg-white shadow-[0_8px_30px_rgba(90,112,96,0.10)]"
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <Mascot
          expression={expression}
          width={44}
          glow
          className="shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-300">
            <Eye size={11} weight="bold" aria-hidden="true" />
            Learner preview
          </p>
          <p className="mt-0.5 truncate text-[13px] font-medium text-ink-700">
            Slide {idx + 1} of {questions.length}
          </p>
        </div>
        <PreviewTimer
          remaining={remaining}
          running={running}
          timeUp={timeUp}
          timeCritical={timeCritical}
          onToggle={onToggleTimer}
        />
      </div>
      <PreviewProgress
        questions={questions}
        idx={idx}
        onSelect={onSelect}
        answered={answered}
        answerable={answerable}
        totalPoints={totalPoints}
        remaining={remaining}
        totalSeconds={totalSeconds}
        timeCritical={timeCritical || timeUp}
      />
    </section>
  );
}

function PreviewTimer({
  remaining,
  running,
  timeUp,
  timeCritical,
  onToggle,
}: {
  remaining: number;
  running: boolean;
  timeUp: boolean;
  timeCritical: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <span
        role="timer"
        aria-label={`${formatClock(remaining)} remaining`}
        title={`Preview timer · ${SECONDS_PER_SLIDE}s per slide`}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-xl px-2.5 ring-1 transition-colors",
          timeUp || timeCritical
            ? "bg-blush-50 text-ink-900 ring-blush-300"
            : "bg-sage-50 text-ink-700 ring-sage-200",
        )}
      >
        <ClockCountdown
          size={14}
          weight="bold"
          aria-hidden="true"
          className={
            timeUp || timeCritical ? "text-ink-500" : "text-sage-700"
          }
        />
        <span
          aria-hidden="true"
          className="font-mono text-[13px] font-medium tabular-nums leading-none"
        >
          {formatClock(remaining)}
        </span>
      </span>
      <button
        type="button"
        onClick={onToggle}
        aria-label={
          timeUp
            ? "Reset preview timer"
            : running
              ? "Pause preview timer"
              : "Resume preview timer"
        }
        className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white text-ink-500 ring-1 ring-blush-200 transition hover:bg-blush-50 hover:text-ink-900 active:scale-95"
      >
        {timeUp ? (
          <ArrowCounterClockwise size={14} weight="bold" />
        ) : running ? (
          <Pause size={14} weight="bold" />
        ) : (
          <Play size={14} weight="bold" />
        )}
      </button>
    </div>
  );
}

function PreviewProgress({
  questions,
  idx,
  onSelect,
  answered,
  answerable,
  totalPoints,
  remaining,
  totalSeconds,
  timeCritical,
}: {
  questions: QuizQuestion[];
  idx: number;
  onSelect: (index: number) => void;
  answered: number;
  answerable: number;
  totalPoints: number;
  remaining: number;
  totalSeconds: number;
  timeCritical: boolean;
}) {
  return (
    <>
      <div className="flex items-center gap-2 px-4 pb-3">
        <div
          role="group"
          aria-label="Slide progress"
          className="flex min-w-0 flex-1 gap-1"
        >
          {questions.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Go to preview slide ${index + 1}`}
              aria-current={index === idx ? "step" : undefined}
              onClick={() => onSelect(index)}
              className={cn(
                "h-1.5 flex-1 rounded-full transition hover:bg-sage-400",
                index === idx
                  ? "bg-sage-700"
                  : index < idx
                    ? "bg-sage-300"
                    : "bg-blush-200",
              )}
            />
          ))}
        </div>
        <span className="shrink-0 text-[11px] font-medium text-ink-500">
          {answerable > 0
            ? `${answered} of ${answerable} answered`
            : `${totalPoints} pts`}
        </span>
      </div>

      <div aria-hidden="true" className="h-[3px] bg-blush-100">
        <div
          className={cn(
            "h-full origin-left transition-transform duration-1000 ease-linear motion-reduce:transition-none",
            timeCritical ? "bg-blush-400" : "bg-sage-700",
          )}
          style={{
            transform: `scaleX(${Math.max(0, remaining / totalSeconds)})`,
          }}
        />
      </div>
    </>
  );
}

function TimeUpNotice({ onReset }: { onReset: () => void }) {
  return (
    <div
      role="status"
      className="mb-3 flex items-center gap-2 rounded-2xl border border-blush-300 bg-blush-50 px-3 py-2 text-[12px] text-ink-700"
    >
      <Hourglass
        size={14}
        weight="bold"
        aria-hidden="true"
        className="shrink-0 text-ink-500"
      />
      <p className="flex-1">
        Time&apos;s up. A live quiz would submit the answers now.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="shrink-0 font-semibold text-ink-900 underline underline-offset-2"
      >
        Reset
      </button>
    </div>
  );
}

type PreviewQuestionCardProps = {
  q: QuizQuestion;
  imageUrl: string | null;
  picked: string[];
  onPick: (value: string[]) => void;
  reduce: boolean;
  idx: number;
  last: boolean;
  onBack: () => void;
  onNext: () => void;
};

function PreviewQuestionCard({
  q,
  imageUrl,
  picked,
  onPick,
  reduce,
  idx,
  last,
  onBack,
  onNext,
}: PreviewQuestionCardProps) {
  return (
    <m.article
      key={q.id}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden rounded-[20px] border border-blush-200 bg-white shadow-[0_8px_30px_rgba(90,112,96,0.10)]"
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={q.prompt.trim() || "Question image"}
          className="max-h-[220px] w-full border-b border-blush-100 bg-blush-50 object-contain"
        />
      ) : null}
      <div className="p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-sage-50 px-2.5 py-1 text-[11px] font-medium text-sage-700 ring-1 ring-sage-200">
            <Question size={11} weight="bold" aria-hidden="true" />
            {questionLabel(q.type)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-blush-50 px-2.5 py-1 text-[11px] font-medium text-ink-500 ring-1 ring-blush-200">
            <Star size={11} weight="fill" aria-hidden="true" />
            {q.points} {q.points === 1 ? "pt" : "pts"}
          </span>
        </div>
        <p className="text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink-900">
          {q.prompt.trim() || (
            <span className="italic text-ink-300">Untitled question…</span>
          )}
        </p>
        <div className="mt-4">
          <PreviewBody q={q} picked={picked} onPick={onPick} />
        </div>
      </div>
      <PreviewNav idx={idx} last={last} onBack={onBack} onNext={onNext} />
    </m.article>
  );
}

function PreviewNav({
  idx,
  last,
  onBack,
  onNext,
}: {
  idx: number;
  last: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center gap-2 border-t border-blush-100 px-5 py-4 sm:px-6">
      <button
        type="button"
        disabled={idx === 0}
        onClick={onBack}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-blush-200 px-3.5 text-[13px] font-medium text-ink-700 transition hover:bg-blush-50 disabled:opacity-40"
      >
        <ArrowLeft size={14} weight="bold" aria-hidden="true" />
        Back
      </button>
      <button
        type="button"
        onClick={onNext}
        className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-sage-700 px-3.5 text-[13px] font-medium text-white transition hover:bg-sage-800 active:scale-[0.98]"
      >
        {last ? (
          <>
            <CheckCircle size={15} weight="bold" aria-hidden="true" />
            Finish preview
          </>
        ) : (
          <>
            Next slide
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </>
        )}
      </button>
    </div>
  );
}

function PreviewResults({
  slides,
  answered,
  answerable,
  totalPoints,
  timeTaken,
  reduce,
  onRestart,
}: {
  slides: number;
  answered: number;
  answerable: number;
  totalPoints: number;
  timeTaken: number;
  reduce: boolean;
  onRestart: () => void;
}) {
  return (
    <m.section
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Preview results"
      className="overflow-hidden rounded-[20px] border border-blush-200 bg-white p-6 text-center shadow-[0_8px_30px_rgba(90,112,96,0.10)] sm:p-8"
    >
      <div className="flex justify-center">
        <Mascot expression="cheerful" width={112} glow />
      </div>
      <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.01em] text-ink-900">
        Preview complete
      </h2>
      <p className="mx-auto mt-1.5 max-w-[38ch] text-[13px] leading-relaxed text-ink-500">
        Nothing is graded here. Use this run to check pacing and layout.
      </p>

      <dl className="mt-5 grid grid-cols-3 gap-2">
        <ResultStat label="Slides" value={String(slides)} />
        <ResultStat
          label={answerable > 0 ? "Answered" : "Points"}
          value={
            answerable > 0 ? `${answered}/${answerable}` : String(totalPoints)
          }
        />
        <ResultStat label="Time" value={formatClock(timeTaken)} />
      </dl>

      <button
        type="button"
        onClick={onRestart}
        className="mt-5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-sage-700 px-3.5 text-[13px] font-medium text-white transition hover:bg-sage-800 active:scale-[0.98]"
      >
        <ArrowCounterClockwise size={15} weight="bold" aria-hidden="true" />
        Restart preview
      </button>
    </m.section>
  );
}

function ResultStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-blush-50 px-2 py-2.5 ring-1 ring-blush-200">
      <dt className="text-[10px] font-medium uppercase tracking-[0.08em] text-ink-300">
        {label}
      </dt>
      <dd className="mt-0.5 font-mono text-[17px] font-semibold tabular-nums text-ink-900">
        {value}
      </dd>
    </div>
  );
}

function EmptyPreview() {
  return (
    <div className="min-w-0 flex-1 overflow-y-auto bg-transparent p-3 sm:p-6">
      <div className="mx-auto w-full max-w-[720px]">
        <div className="flex flex-col items-center rounded-[20px] border border-blush-200 bg-white px-6 py-10 text-center shadow-[0_8px_30px_rgba(90,112,96,0.10)]">
          <Mascot expression="sleeping" width={112} glow />
          <h2 className="mt-2 text-[18px] font-semibold text-ink-900">
            No slides yet
          </h2>
          <p className="mt-1 max-w-[34ch] text-[13px] leading-relaxed text-ink-500">
            Add a question and it will show up here, exactly how a learner would
            see it.
          </p>
        </div>
      </div>
    </div>
  );
}

/** Matching is view-only in this preview, so it never counts as answered. */
function isAnswered(question: QuizQuestion, picked: string[]): boolean {
  switch (question.type) {
    case "matching":
      return false;
    case "sequence":
      return (
        question.steps.length > 0 && picked.length === question.steps.length
      );
    case "identification":
    case "essay":
    case "reflection":
    case "enumeration":
      return (picked[0] ?? "").trim().length > 0;
    default:
      return picked.length > 0;
  }
}

/** Words are whitespace-separated runs — good enough for a live target hint. */
function countWords(value: string): number {
  const trimmed = value.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/** Stable pseudo-shuffle so the sequence order never jumps between renders. */
function scrambleSteps<T extends { id: string }>(steps: readonly T[]): T[] {
  const rank = (id: string) => {
    let hash = 2166136261;
    for (let i = 0; i < id.length; i += 1) {
      hash ^= id.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  };
  return steps.toSorted((a, b) => rank(a.id) - rank(b.id));
}

function formatClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function PreviewBody({
  q,
  picked,
  onPick,
}: {
  q: QuizQuestion;
  picked: string[];
  onPick: (value: string[]) => void;
}) {
  switch (q.type) {
    case "multiple-choice":
      return <MultipleChoicePreview q={q} picked={picked} onPick={onPick} />;
    case "identification":
      return <IdentificationPreview picked={picked} onPick={onPick} />;
    case "true-false":
      return <TrueFalsePreview picked={picked} onPick={onPick} />;
    case "matching":
      return <MatchingPreview q={q} />;
    case "essay":
      return <EssayPreview q={q} picked={picked} onPick={onPick} />;
    case "reflection":
      return <ReflectionPreview q={q} picked={picked} onPick={onPick} />;
    case "enumeration":
      return <EnumerationPreview q={q} picked={picked} onPick={onPick} />;
    case "sequence":
      return <SequencePreview q={q} picked={picked} onPick={onPick} />;
  }
}

function MultipleChoicePreview({
  q,
  picked,
  onPick,
}: {
  q: MultipleChoiceQuestion;
  picked: string[];
  onPick: (value: string[]) => void;
}) {
  const pickedIds = new Set(picked);
  return (
    <>
      {q.correctOptionIds.length > 1 ? (
        <p className="mb-2 text-[11px] font-medium text-ink-400">
          Select all that apply.
        </p>
      ) : null}
      <ul className="space-y-2">
        {q.options.map((option, index) => {
          const active = pickedIds.has(option.id);
          return (
            <li key={option.id}>
              <button
                type="button"
                onClick={() =>
                  onPick(
                    active
                      ? picked.filter((id) => id !== option.id)
                      : [...picked, option.id],
                  )
                }
                aria-pressed={active}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-2xl border p-2.5 text-left text-sm transition active:scale-[0.99]",
                  active
                    ? "border-sage-500 bg-sage-50 font-medium text-ink-900"
                    : "border-blush-200 bg-white text-ink-700 hover:border-sage-300",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold",
                    active
                      ? "bg-sage-700 text-white"
                      : "bg-blush-100 text-ink-500",
                  )}
                >
                  {LETTERS[index] ?? index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  {option.text.trim() || (
                    <span className="italic text-ink-300">Empty option…</span>
                  )}
                </span>
                {active ? (
                  <CheckCircle
                    size={17}
                    weight="fill"
                    aria-hidden="true"
                    className="shrink-0 text-sage-700"
                  />
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function IdentificationPreview({
  picked,
  onPick,
}: {
  picked: string[];
  onPick: (value: string[]) => void;
}) {
  return (
    <input
      value={picked[0] ?? ""}
      onChange={(event) => onPick([event.target.value])}
      placeholder="Type your answer…"
      aria-label="Your answer"
      className="w-full rounded-xl border border-blush-200 bg-white px-3.5 py-3 text-sm text-ink-900 placeholder:text-ink-300 focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
    />
  );
}

function TrueFalsePreview({
  picked,
  onPick,
}: {
  picked: string[];
  onPick: (value: string[]) => void;
}) {
  const pickedIds = new Set(picked);
  return (
    <div className="grid grid-cols-2 gap-2">
      {(["True", "False"] as const).map((label) => {
        const active = pickedIds.has(label);
        return (
          <button
            key={label}
            type="button"
            onClick={() => onPick([label])}
            aria-pressed={active}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-2xl border py-4 text-[15px] font-semibold transition active:scale-[0.98]",
              active
                ? "border-sage-500 bg-sage-700 text-white"
                : "border-blush-200 bg-white text-ink-500 hover:text-ink-900",
            )}
          >
            {label === "True" ? (
              <Check size={15} weight="bold" aria-hidden="true" />
            ) : (
              <X size={15} weight="bold" aria-hidden="true" />
            )}
            {label}
          </button>
        );
      })}
    </div>
  );
}

function MatchingPreview({ q }: { q: MatchingQuestion }) {
  return (
    <>
      <ul className="space-y-2">
        {q.pairs.map((pair) => (
          <li
            key={pair.id}
            className="flex items-center gap-2 rounded-2xl border border-blush-200 bg-white px-3.5 py-3 text-sm"
          >
            <span className="flex-1 font-medium text-ink-900">
              {pair.left.trim() || "…"}
            </span>
            <ArrowRight
              size={14}
              weight="bold"
              aria-hidden="true"
              className="shrink-0 text-ink-300"
            />
            <span className="flex-1 text-right text-ink-500">
              {pair.right.trim() || "…"}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] text-ink-300">
        Matching is view-only in this preview.
      </p>
    </>
  );
}

function EssayPreview({
  q,
  picked,
  onPick,
}: {
  q: EssayQuestion;
  picked: string[];
  onPick: (value: string[]) => void;
}) {
  const response = picked[0] ?? "";
  const words = countWords(response);
  return (
    <div>
      <textarea
        value={response}
        onChange={(event) => onPick([event.target.value])}
        placeholder="Write your response…"
        aria-label="Your response"
        rows={6}
        className="w-full resize-y rounded-xl border border-blush-200 bg-white px-3.5 py-3 text-sm leading-relaxed text-ink-900 placeholder:text-ink-300 focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
      />
      <p className="mt-1.5 text-[11px] text-ink-300">
        {words} {words === 1 ? "word" : "words"}
        {q.minWords > 0 ? ` · target ${q.minWords}` : ""}
      </p>
    </div>
  );
}

function ReflectionPreview({
  q,
  picked,
  onPick,
}: {
  q: ReflectionQuestion;
  picked: string[];
  onPick: (value: string[]) => void;
}) {
  const response = picked[0] ?? "";
  const words = countWords(response);
  const guiding = keyedGuidingQuestions(q.guidingQuestions);
  return (
    <div>
      {guiding.length > 0 ? (
        <ul className="mb-2 space-y-1 rounded-2xl bg-sage-50 px-3 py-2 ring-1 ring-sage-100">
          {guiding.map(({ key, text }) => (
            <li
              key={key}
              className="flex gap-1.5 text-[12px] leading-snug text-ink-700"
            >
              <span aria-hidden="true" className="text-sage-700">
                •
              </span>
              {text}
            </li>
          ))}
        </ul>
      ) : null}
      <textarea
        value={response}
        onChange={(event) => onPick([event.target.value])}
        placeholder="Take a moment to reflect…"
        aria-label="Your reflection"
        rows={5}
        className="w-full resize-y rounded-xl border border-blush-200 bg-white px-3.5 py-3 text-sm leading-relaxed text-ink-900 placeholder:text-ink-300 focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
      />
      <p className="mt-1.5 text-[11px] text-ink-300">
        {words} {words === 1 ? "word" : "words"}
        {q.minWords > 0 ? ` · target ${q.minWords}` : ""}
      </p>
    </div>
  );
}

function EnumerationPreview({
  q,
  picked,
  onPick,
}: {
  q: EnumerationQuestion;
  picked: string[];
  onPick: (value: string[]) => void;
}) {
  const response = picked[0] ?? "";
  const listed = response.split("\n").filter((line) => line.trim()).length;
  return (
    <div>
      <textarea
        value={response}
        onChange={(event) => onPick([event.target.value])}
        placeholder="List one item per line…"
        aria-label="Your list"
        rows={5}
        className="w-full resize-y rounded-xl border border-blush-200 bg-white px-3.5 py-3 text-sm leading-relaxed text-ink-900 placeholder:text-ink-300 focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
      />
      <p className="mt-1.5 text-[11px] text-ink-300">
        {listed} of {q.requiredCount} listed
      </p>
    </div>
  );
}

function SequencePreview({
  q,
  picked,
  onPick,
}: {
  q: SequenceQuestion;
  picked: string[];
  onPick: (value: string[]) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-[11px] font-medium text-ink-400">
        Tap the steps in the correct order.
      </p>
      <ol className="space-y-2">
        {scrambleSteps(q.steps).map((step) => {
          const position = picked.indexOf(step.id);
          const placed = position >= 0;
          return (
            <li key={step.id}>
              <button
                type="button"
                aria-pressed={placed}
                onClick={() =>
                  onPick(
                    placed
                      ? picked.filter((id) => id !== step.id)
                      : [...picked, step.id],
                  )
                }
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-2xl border p-2.5 text-left text-sm transition active:scale-[0.99]",
                  placed
                    ? "border-sage-500 bg-sage-50 font-medium text-ink-900"
                    : "border-blush-200 bg-white text-ink-700 hover:border-sage-300",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold tabular-nums",
                    placed
                      ? "bg-sage-700 text-white"
                      : "bg-blush-100 text-ink-500",
                  )}
                >
                  {placed ? position + 1 : "–"}
                </span>
                <span className="min-w-0 flex-1">
                  {step.text.trim() || (
                    <span className="italic text-ink-300">Empty step…</span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-[11px] text-ink-300">
        {picked.length} of {q.steps.length} placed
      </p>
    </div>
  );
}

/**
 * Keys for read-only guiding text. Duplicate prompts gain a suffix instead of
 * falling back to the array index, so reordering cannot borrow another row's
 * identity.
 */
function keyedGuidingQuestions(
  questions: readonly string[],
): { key: string; text: string }[] {
  const seen = new Map<string, number>();
  const keyed: { key: string; text: string }[] = [];
  for (const text of questions) {
    if (!text.trim()) continue;
    const count = seen.get(text) ?? 0;
    seen.set(text, count + 1);
    keyed.push({ key: count === 0 ? text : `${text}#${count}`, text });
  }
  return keyed;
}
