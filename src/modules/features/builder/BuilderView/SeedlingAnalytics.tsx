import { ChartBar } from "@phosphor-icons/react";
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import type { QuestionType, QuizQuestion } from "@/modules/core/types";
import {
  isQuestionComplete,
  questionLabel,
} from "@/modules/features/builder/quizValidation";
import { questionDifficulty } from "@/modules/features/builder/quizDifficulty";
import {
  cognitiveProfile,
  COGNITIVE_META,
  type CognitiveBand,
} from "@/modules/features/builder/quizCognitive";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/modules/ui/primitives/Card/Card";

type Props = {
  questions: QuizQuestion[];
  reduce: boolean | null;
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

const TOOLTIP_STYLE = {
  background: "var(--card, #ffffff)",
  border: "1px solid var(--border, #f2d5d9)",
  borderRadius: 12,
  padding: "7px 10px",
  boxShadow: "0 12px 28px -16px rgba(26,30,29,0.35)",
} as const;

const TOOLTIP_LABEL = {
  color: "var(--color-ink-300)",
  fontSize: 9,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  marginBottom: 2,
} as const;

const TOOLTIP_ITEM = {
  color: "var(--color-ink-900)",
  fontSize: 11,
  fontWeight: 600,
} as const;

function labelForAverage(level: number): "Easy" | "Medium" | "Hard" {
  return level <= 1.5 ? "Easy" : level <= 2.4 ? "Medium" : "Hard";
}

/**
 * SeedlingAnalytics — the deck's readout, not a wall of widgets.
 *
 * The metrics live on one quiet strip; the four charts use Recharts for smooth,
 * consistent motion. The cognitive estimate follows Bloom's revised taxonomy
 * and Webb's DOK, and says so in plain language.
 */
export function SeedlingAnalytics({ questions, reduce }: Props) {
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

  const typeCounts = TYPES.map((type) => ({
    name: questionLabel(type),
    count: questions.filter((q) => q.type === type).length,
  }));

  const pointsData = questions.map((q, index) => ({
    slide: `S${index + 1}`,
    points: q.points,
  }));
  const highestPoints = Math.max(0, ...questions.map((q) => q.points));

  const cognitive = cognitiveProfile(questions);
  const bands = (
    ["memorization", "critical", "creative"] as CognitiveBand[]
  ).map((band) => ({
    band,
    ...COGNITIVE_META[band],
    value: cognitive[band],
  }));
  const cognitiveTone =
    cognitive.label === "Recall-heavy"
      ? "bg-orange-400"
      : cognitive.label === "Stretch-heavy"
        ? "bg-[#9b8ac4]"
        : "bg-sage-500";

  const metrics = [
    {
      label: "Questions",
      value: String(total),
      detail: imageCount > 0 ? `${imageCount} with images` : "No images yet",
    },
    {
      label: "Points",
      value: String(totalPoints),
      detail: `${averagePoints.toFixed(1)} avg per slide`,
    },
    {
      label: "Avg difficulty",
      value: averageLabel,
      detail: `${averageLevel.toFixed(1)} / 3`,
    },
    {
      label: "Ready",
      value: `${readyPercent}%`,
      detail: `${complete} of ${total}`,
    },
  ];

  const maxPoints = Math.max(1, highestPoints);

  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-4 px-1 pb-2">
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
            Counts, difficulty, and the cognitive mix at a glance.
          </p>
        </div>
        <p className="text-[9.5px] font-semibold uppercase tracking-[0.1em] text-ink-300">
          {total} {total === 1 ? "slide" : "slides"} · {totalPoints} pts
        </p>
      </header>

      <div className="grid grid-cols-2 gap-x-4 gap-y-5 border-y border-blush-100 py-4 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-blush-100">
        {metrics.map((metric, index) => (
          <div
            key={metric.label}
            className={cn(
              "min-w-0",
              index > 0 && "sm:pl-5",
              index < metrics.length - 1 && "sm:pr-5",
            )}
          >
            <p className="text-[10.5px] font-medium text-ink-400">
              {metric.label}
            </p>
            <p className="mt-1 font-serif text-[28px] font-semibold leading-none tracking-[-0.02em] text-ink-900">
              {metric.value}
            </p>
            <p className="mt-1.5 text-[10px] text-ink-300">{metric.detail}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <CardTitle>Cognitive mix</CardTitle>
                <CardDescription>
                  Bloom&apos;s revised taxonomy and Webb&apos;s DOK, estimated
                  from format and prompt verbs.
                </CardDescription>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 pt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ink-500">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${cognitiveTone}`}
                />
                {cognitive.label}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-[190px_1fr] sm:items-center">
              <div className="h-[190px] min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    data={bands.map((band) => ({
                      band: band.short,
                      value: band.value,
                    }))}
                    outerRadius="72%"
                  >
                    <PolarGrid
                      gridType="polygon"
                      stroke="color-mix(in srgb, var(--foreground) 12%, transparent)"
                    />
                    <PolarAngleAxis
                      dataKey="band"
                      tick={{ fill: "var(--color-ink-500)", fontSize: 9.5 }}
                    />
                    <PolarRadiusAxis
                      domain={[0, 100]}
                      tick={false}
                      axisLine={false}
                    />
                    <Radar
                      dataKey="value"
                      name="Share"
                      stroke="var(--primary, #8fa98b)"
                      fill="var(--primary, #8fa98b)"
                      fillOpacity={0.14}
                      strokeWidth={2}
                      isAnimationActive={!reduce}
                      animationDuration={650}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      labelStyle={TOOLTIP_LABEL}
                      itemStyle={TOOLTIP_ITEM}
                      formatter={(value) => [`${value}%`, "Share"]}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="min-w-0 space-y-2.5">
                {bands.map((band) => (
                  <div key={band.band}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-700">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: band.color }}
                        />
                        {band.label}
                      </span>
                      <span className="text-[11px] font-semibold tabular-nums text-ink-900">
                        {band.value}%
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/[0.05]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${band.value}%`,
                          backgroundColor: band.color,
                        }}
                      />
                    </div>
                  </div>
                ))}

                <div className="rounded-xl border border-blush-100 bg-blush-50/40 p-3">
                  <p className="text-[11px] leading-relaxed text-ink-500">
                    <span className="font-semibold text-ink-700">
                      Next move.
                    </span>{" "}
                    {cognitive.nextMove}
                  </p>
                </div>
                <p className="text-[9.5px] leading-relaxed text-ink-300">
                  A heuristic, not a grade. Verbs alone do not decide rigor —
                  what learners do with the content does.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Difficulty mix</CardTitle>
            <CardDescription>
              A rule-of-thumb read of how much each slide asks.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative h-[190px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={difficultyCounts.map((entry) => ({
                      name: entry.label,
                      value: entry.count,
                      color: entry.color,
                    }))}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={54}
                    outerRadius={76}
                    paddingAngle={2}
                    stroke="var(--card, #ffffff)"
                    strokeWidth={2}
                    isAnimationActive={!reduce}
                    animationDuration={650}
                  >
                    {difficultyCounts.map((entry) => (
                      <Cell key={entry.level} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={TOOLTIP_LABEL}
                    itemStyle={TOOLTIP_ITEM}
                    formatter={(value, name) => [`${value} slides`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif text-[22px] font-semibold leading-none text-ink-900">
                  {averageLabel}
                </span>
                <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.08em] text-ink-300">
                  {averageLevel.toFixed(1)} / 3
                </span>
              </div>
            </div>

            <div className="mt-1 grid grid-cols-3 gap-2">
              {difficultyCounts.map((entry) => (
                <div key={entry.level} className="min-w-0 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] text-ink-500">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    {entry.label}
                  </span>
                  <p className="mt-1 font-mono text-[12px] font-medium tabular-nums text-ink-900">
                    {entry.count}
                  </p>
                </div>
              ))}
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
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={typeCounts}
                  layout="vertical"
                  margin={{ top: 0, right: 22, bottom: 0, left: 0 }}
                >
                  <XAxis type="number" hide domain={[0, "dataMax + 1"]} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={108}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--color-ink-500)", fontSize: 9.5 }}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={TOOLTIP_LABEL}
                    itemStyle={TOOLTIP_ITEM}
                    formatter={(value) => [`${value} slides`, "Count"]}
                  />
                  <Bar
                    dataKey="count"
                    fill="var(--color-sage-500, #8fa98b)"
                    radius={[0, 4, 4, 0]}
                    barSize={8}
                    isAnimationActive={!reduce}
                    animationDuration={650}
                  >
                    <LabelList
                      dataKey="count"
                      position="right"
                      fill="var(--color-ink-500)"
                      fontSize={9}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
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
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={pointsData}
                  margin={{ top: 8, right: 4, bottom: 0, left: 4 }}
                >
                  <XAxis
                    dataKey="slide"
                    axisLine={false}
                    tickLine={false}
                    interval={total > 10 ? "preserveStartEnd" : 0}
                    tick={{ fill: "var(--color-ink-300)", fontSize: 9 }}
                  />
                  <YAxis hide domain={[0, maxPoints]} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={TOOLTIP_LABEL}
                    itemStyle={TOOLTIP_ITEM}
                    formatter={(value) => [`${value} pts`, "Points"]}
                  />
                  <Bar
                    dataKey="points"
                    fill="var(--color-sage-500, #8fa98b)"
                    radius={[3, 3, 0, 0]}
                    isAnimationActive={!reduce}
                    animationDuration={650}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
