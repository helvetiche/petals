import {
  ArrowsLeftRight,
  CheckCircle,
  ListChecks,
  Plus,
  TextAa,
  Wrench,
} from "@phosphor-icons/react";
import type { QuestionType } from "@/modules/core/types";

const TOOLS: ReadonlyArray<{
  type: QuestionType;
  label: string;
  hint: string;
  icon: typeof ListChecks;
}> = [
  {
    type: "multiple-choice",
    label: "Choice",
    hint: "Multiple choice — options with one answer",
    icon: ListChecks,
  },
  {
    type: "identification",
    label: "Identify",
    hint: "Identification — short written answer",
    icon: TextAa,
  },
  {
    type: "true-false",
    label: "T / F",
    hint: "True or False — binary pick",
    icon: CheckCircle,
  },
  {
    type: "matching",
    label: "Match",
    hint: "Matching — pair this and that",
    icon: ArrowsLeftRight,
  },
];

type Props = {
  onAdd: (t: QuestionType) => void;
};

/**
 * ToolsSidebar — concise left tool rail. One job: add a slide of a given
 * question type. Icon-over-label buttons, tooltips carry the detail.
 */
export function ToolsSidebar({ onAdd }: Props) {
  return (
    <nav
      aria-label="Question tools"
      className="flex shrink-0 flex-row items-center gap-1 overflow-x-auto border-b border-blush-200 bg-white px-2 py-2 lg:h-full lg:w-[84px] lg:flex-col lg:items-stretch lg:overflow-y-auto lg:overflow-x-hidden lg:border-b-0 lg:border-r lg:py-3"
    >
      <p
        aria-hidden="true"
        className="hidden items-center justify-center gap-1 px-1 text-center text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-300 lg:flex"
      >
        <Wrench size={11} weight="bold" aria-hidden="true" />
        Tools
      </p>
      <ul className="flex flex-row gap-1 lg:flex-col">
        {TOOLS.map((tool) => (
          <li key={tool.type}>
            <button
              type="button"
              onClick={() => onAdd(tool.type)}
              title={tool.hint}
              aria-label={`Add ${tool.hint}`}
              className="group flex w-[68px] flex-col items-center gap-1 rounded-xl px-1 py-2 transition hover:bg-sage-50 active:scale-[0.96] lg:w-full"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush-100 text-ink-700 transition group-hover:bg-sage-700 group-hover:text-white">
                <tool.icon size={17} weight="bold" aria-hidden="true" />
              </span>
              <span className="flex items-center gap-0.5 text-[10px] font-medium leading-none text-ink-700">
                <Plus size={8} weight="bold" aria-hidden="true" />
                {tool.label}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
