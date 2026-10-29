import {
  ArrowsLeftRight,
  CheckCircle,
  Feather,
  ListChecks,
  ListNumbers,
  Notebook,
  SortAscending,
  TextAa,
} from "@phosphor-icons/react";
import type { QuestionType } from "@/modules/core/types";
import { QUESTION_DRAG_TYPE } from "@/modules/features/builder/questionDrag";

const TOOLS: ReadonlyArray<{
  type: QuestionType;
  label: string;
  hint: string;
  icon: typeof ListChecks;
}> = [
  {
    type: "multiple-choice",
    label: "Multiple choice",
    hint: "Multiple choice — one or more correct options",
    icon: ListChecks,
  },
  {
    type: "identification",
    label: "Identification",
    hint: "Identification — short written answer",
    icon: TextAa,
  },
  {
    type: "true-false",
    label: "True / False",
    hint: "True or False — binary pick",
    icon: CheckCircle,
  },
  {
    type: "matching",
    label: "Matching Type",
    hint: "Matching Type — pair this and that",
    icon: ArrowsLeftRight,
  },
  {
    type: "essay",
    label: "Essay",
    hint: "Essay — long written response",
    icon: Notebook,
  },
  {
    type: "reflection",
    label: "Reflection",
    hint: "Reflection — personal prompt with nudges",
    icon: Feather,
  },
  {
    type: "enumeration",
    label: "Enumeration",
    hint: "Enumeration — list the expected items",
    icon: ListNumbers,
  },
  {
    type: "sequence",
    label: "Sequence",
    hint: "Sequence — put the steps in order",
    icon: SortAscending,
  },
];

type Props = {
  onAdd: (t: QuestionType) => void;
};

/**
 * ToolsSidebar — the add-a-slide toolbar. One job: add a question of a given
 * type. It rides along the top of the builder (same layout on every breakpoint),
 * so the canvas keeps the full width instead of losing a rail.
 *
 * A tool can be tapped, or dragged down onto the seedling bed — the drag is a
 * shortcut, never the only route.
 */
export function ToolsSidebar({ onAdd }: Props) {
  return (
    <nav
      aria-label="Question tools"
      className="order-last flex shrink-0 flex-row items-center gap-3 overflow-x-auto px-3 py-1.5 max-lg:border-t max-lg:border-blush-100 max-lg:bg-white/90 max-lg:backdrop-blur-sm lg:order-first lg:bg-transparent"
    >
      <ul className="flex flex-row items-center gap-1.5">
        {TOOLS.map((tool) => (
          <li key={tool.type}>
            <button
              type="button"
              onClick={() => onAdd(tool.type)}
              draggable
              onDragStart={(e) => {
                if (!e.dataTransfer) return;
                e.dataTransfer.effectAllowed = "copy";
                try {
                  e.dataTransfer.setData(QUESTION_DRAG_TYPE, tool.type);
                  e.dataTransfer.setData("text/plain", tool.hint);
                } catch {
                  /* the click path still adds the slide */
                }
              }}
              title={`${tool.hint} — click or drag into the seedlings`}
              aria-label={`Add ${tool.hint}`}
              className="group inline-flex h-10 shrink-0 cursor-grab items-center gap-2 rounded-xl border border-dashed border-blush-200 bg-white py-1 pl-1.5 pr-3.5 text-[12.5px] font-medium text-ink-700 shadow-[0_1px_2px_rgba(26,30,29,0.04)] transition hover:border-sage-300 hover:bg-sage-50 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-400 focus-visible:ring-offset-2 active:cursor-grabbing active:scale-[0.98]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blush-100 text-sage-700 transition group-hover:bg-sage-700 group-hover:text-white">
                <tool.icon size={15} weight="bold" aria-hidden="true" />
              </span>
              <span className="whitespace-nowrap">{tool.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
