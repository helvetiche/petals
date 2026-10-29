import {
  ArrowsLeftRight,
  ChartBar,
  CheckCircle,
  Feather,
  Gauge,
  ImageSquare,
  ListChecks,
  ListNumbers,
  Notebook,
  SortAscending,
  Stack,
  Star,
  TextAa,
  WarningCircle,
} from "@phosphor-icons/react";
import type { QuestionType, QuizQuestion } from "@/modules/core/types";
import {
  isQuestionComplete,
  questionLabel,
} from "@/modules/features/builder/quizValidation";
import { questionDifficulty } from "@/modules/features/builder/quizDifficulty";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/modules/ui/primitives/Card/Card";

type Props = {
  questions: QuizQuestion[];
};

const TYPE_ICON: Record<QuestionType, typeof ListChecks> = {
  "multiple-choice": ListChecks,
  identification: TextAa,
  "true-false": CheckCircle,
  matching: ArrowsLeftRight,
  essay: Notebook,
  reflection: Feather,
  enumeration: ListNumbers,
  sequence: SortAscending,
};

const TYPES: QuestionType[] = [
  "multiple-choice",
  "identification",
  "true-false",
  "matching",
  "essay",
  "reflection",
  "enumeration",
  "sequence",
];

const DIFFICULTY = [
  { level: 1, label: "Easy", color: "var(--color-sage-500, #8fa98b)" },
  { level: 2, label: "Medium", color: "var(--color-orange-400, #fb923c)" },
  { level: 3, label: "Hard", color: "var(--color-red-500, #ef4444)" },
] as const;

function labelForAverage(level: number): "Easy" | "Medium" | "Hard" {
  return level <= 1.5 ? "Easy" : level <= 2.4 ? "Medium" : "Hard";
}

/** One stat readout, in the same shadcn card shell as the charts. */
function StatCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Stack;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[9.5px] font-semibold uppercase tracking-[0.1em] text-ink-300">
          {label}
        </p>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blush-50 text-sage-700">
          <Icon size={13} weight="bold" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 font-serif text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink-900">
        {value}
      </p>
      <p className="mt-1.5 text-[10.5px] leading-snug text-ink-500">{detail}</p>
    </Card>
  );
}

/**
 * SeedlingAnalytics — a calm read on the deck, not a dashboard.
 *
 * Uses the same difficulty model as the slide chrome and the shadcn card
 * anatomy (Card / Header / Title / Content), with dependency-free CSS and SVG
 * charts so it stays quick inside the builder sheet.
 */
export function SeedlingAnalytics({ questions }: Props) {
  const total = questions.length;
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
  const averagePoints = total > 0 ? totalPoints / total : 0;
  const imageCount = questions.filter((q) => q.imageId).length;

  const difficulties = questions.map(questionDifficulty);
  const averageLevel =
    total > 0 ? difficulties.reduce((sum, d) => sum + d.level, 0) / total : 0;
  const averageLabel = labelForAverage(averageLevel);

  const difficultyCounts = DIFFICULTY.map((entry) => ({
    ...entry,
    count: difficulties.filter((d) => d.level === entry.level).length,
  }));

  const complete = questions.filter(isQuestionComplete).length;
  const readyPercent = total > 0 ? Math.round((complete / total) * 100) : 0;
  const incomplete = total - complete;

  const typeCounts = TYPES.map((type) => ({
    type,
    count: questions.filter((q) => q.type === type).length,
    icon: TYPE_ICON[type],
    label: questionLabel(type),
  }));
  const maxTypeCount = Math.max(1, ...typeCounts.map((t) => t.count));

  const points = questions.map((q) => q.points);
  const maxPoints = Math.max(1, ...points);
  const highestPoints = Math.max(0, ...points);

  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-3 px-1 pb-2">
      <header className="flex flex-wrap items-end justify-between gap-3 px-0.5">
        <div>
          <h2 className="inline-flex items-center gap-2 font-serif text-[21px] font-semibold leading-tight tracking-[-0.02em] text-ink-900">
            <ChartBar
              size={18}
              weight="bold"
              aria-hidden="true"
              className="text-sage-700"
            />
            Quiz analytics
          </h2>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-500">
            A read on the deck&apos;s shape — counts, difficulty, and points.
          </p>
        </div>
        <p className="text-[9.5px] font-semibold uppercase tracking-[0.1em] text-ink-300">
          {total} {total === 1 ? "slide" : "slides"} · {totalPoints} pts
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          icon={Stack}
          label="Questions"
          value={String(total)}
          detail={
            imageCount > 0
              ? `${imageCount} ${imageCount === 1 ? "slide has" : "slides have"} an image`
              : "No slide images yet"
          }
        />
        <StatCard
          icon={Star}
          label="Total points"
          value={String(totalPoints)}
          detail={`${averagePoints.toFixed(1)} avg per slide`}
        />
        <StatCard
          icon={Gauge}
          label="Avg difficulty"
          value={averageLabel}
          detail={`${averageLevel.toFixed(1)} / 3 across the deck`}
        />
        <StatCard
          icon={CheckCircle}
          label="Ready"
          value={`${readyPercent}%`}
          detail={`${complete} of ${total} slides answerable`}
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Difficulty spread</CardTitle>
            <CardDescription>
              Where the deck&apos;s weight sits, using the same rule of thumb as
              each slide.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              role="img"
              aria-label={`Difficulty: ${difficultyCounts
                .map((entry) => `${entry.count} ${entry.label}`)
                .join(", ")}`}
              className="flex h-3 overflow-hidden rounded-full bg-black/[0.05]"
            >
              {difficultyCounts.map((entry) =>
                entry.count > 0 ? (
                  <span
                    key={entry.level}
                    className="h-full first:rounded-l-full last:rounded-r-full"
                    style={{
                      width: `${(entry.count / Math.max(1, total)) * 100}%`,
                      backgroundColor: entry.color,
                    }}
                  />
                ) : null,
              )}
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {difficultyCounts.map((entry) => (
                <div key={entry.level} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="min-w-0 flex-1 text-[11px] text-ink-500">
                    {entry.label}
                  </span>
                  <span className="text-[11px] font-semibold tabular-nums text-ink-900">
                    {entry.count}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-3 text-[10.5px] text-ink-500">
              Average difficulty:{" "}
              <span className="font-semibold text-ink-700">
                {averageLabel} ({averageLevel.toFixed(1)} / 3)
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Readiness</CardTitle>
            <CardDescription>
              Slides a learner could actually answer today.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-5">
              <div className="relative h-24 w-24 shrink-0">
                <svg
                  viewBox="0 0 100 100"
                  className="-rotate-90"
                  role="img"
                  aria-label={`${complete} of ${total} slides ready`}
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="color-mix(in srgb, var(--foreground) 10%, transparent)"
                    strokeWidth="10"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="var(--color-sage-500, #8fa98b)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={`${readyPercent * 2.639} 263.9`}
                  />
                </svg>
                <span className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-serif text-[24px] font-semibold leading-none tabular-nums text-ink-900">
                    {readyPercent}%
                  </span>
                  <span className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-ink-300">
                    ready
                  </span>
                </span>
              </div>

              <div className="min-w-0 space-y-2.5">
                <p className="text-[12px] leading-relaxed text-ink-500">
                  {complete} of {total} slides can be answered.
                </p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10.5px]">
                  <span className="inline-flex items-center gap-1 text-ink-500">
                    <CheckCircle
                      size={12}
                      weight="fill"
                      aria-hidden="true"
                      className="text-sage-600"
                    />
                    {complete} ready
                  </span>
                  <span className="inline-flex items-center gap-1 text-ink-500">
                    <WarningCircle
                      size={12}
                      weight="fill"
                      aria-hidden="true"
                      className="text-orange-500"
                    />
                    {incomplete} incomplete
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Slide mix</CardTitle>
            <CardDescription>
              How the deck is distributed across question types.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5">
              {typeCounts.map(({ type, label, count, icon: Icon }) => (
                <li key={type} className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blush-50 text-sage-700">
                    <Icon size={12} weight="bold" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span className="truncate font-medium text-ink-700">
                        {label}
                      </span>
                      <span className="tabular-nums text-ink-300">{count}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="mt-1 block h-1 overflow-hidden rounded-full bg-black/[0.05]"
                    >
                      <span
                        className="block h-full rounded-full bg-sage-400"
                        style={{ width: `${(count / maxTypeCount) * 100}%` }}
                      />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Points by slide</CardTitle>
            <CardDescription>
              Highest {highestPoints} pts · {averagePoints.toFixed(1)} avg ·{" "}
              {totalPoints} total
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              role="img"
              aria-label={`Points by slide: ${questions
                .map((q, index) => `${index + 1}: ${q.points}`)
                .join(", ")}`}
              className="flex h-32 items-end gap-1"
            >
              {questions.map((q, index) => (
                <span
                  key={q.id}
                  title={`Slide ${index + 1} · ${q.points} ${
                    q.points === 1 ? "pt" : "pts"
                  }`}
                  className="group flex h-full min-w-0 flex-1 items-end"
                >
                  <span
                    className="w-full rounded-t-[3px] bg-sage-500/80 transition group-hover:bg-sage-600"
                    style={{
                      height: `${Math.max(4, (q.points / maxPoints) * 100)}%`,
                    }}
                  />
                </span>
              ))}
            </div>
            {total > 0 ? (
              <div className="mt-2 flex justify-between text-[9px] font-medium tabular-nums text-ink-300">
                <span>1</span>
                {total > 1 ? <span>{total}</span> : null}
              </div>
            ) : null}
            <p className="mt-3 flex items-center gap-1.5 text-[10.5px] text-ink-500">
              <ImageSquare
                size={12}
                weight="bold"
                aria-hidden="true"
                className="text-ink-300"
              />
              {imageCount > 0
                ? `${imageCount} ${imageCount === 1 ? "slide carries" : "slides carry"} a picture.`
                : "Every slide is text-only."}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
