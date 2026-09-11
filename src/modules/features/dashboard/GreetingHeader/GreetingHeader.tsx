import * as m from "motion/react-m";
import { cn } from "@/lib/utils";

type Props = {
  isDark: boolean;
  reduce: boolean | null;
};

export function GreetingHeader({ isDark, reduce }: Props) {
  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="mb-4 flex items-center gap-4"
    >
      <div className="relative shrink-0 self-stretch flex items-center">
        <img
          src="https://picsum.photos/seed/amara/300/300"
          alt="Amara Sato"
          className="h-[80px] w-[80px] rounded-[20px] object-cover ring-1 ring-blush-200 shadow-sm lg:h-[88px] lg:w-[88px] lg:rounded-[22px]"
        />
      </div>
      <div>
        <h1 className={cn("text-[26px] font-medium leading-none tracking-[-0.03em] lg:text-[34px]", isDark ? "text-white" : "text-ink-900")}>
          Good morning, <span className={cn("font-serif italic font-normal tracking-tight", isDark ? "text-white" : "text-sage-800")}>Amara</span>
        </h1>
        <p className={cn("mt-1.5 max-w-[52ch] text-sm leading-relaxed", isDark ? "text-white/70" : "text-ink-500")}>
          Your semester at a glance — continue where you left off and track your courses.
        </p>
      </div>
    </m.div>
  );
}
