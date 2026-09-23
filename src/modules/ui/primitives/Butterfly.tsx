import { Butterfly as ButterflyGlyph } from "@phosphor-icons/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";

type Props = {
  reduce: boolean | null;
  size?: number;
  className?: string;
};

/**
 * Butterfly — decorative accent. Uses the Phosphor SVG glyph (library icon,
 * never hand-drawn). Outer layer springs the entrance, inner layer carries a
 * soft float so it reads as alive, not pasted on. Both go static under
 * prefers-reduced-motion. Decorative only: aria-hidden, no pointer events.
 * Color is inherited from the parent (currentColor) so it matches surrounding text.
 */
export function Butterfly({ reduce, size = 36, className }: Props) {
  return (
    <m.div
      aria-hidden="true"
      initial={reduce ? false : { opacity: 0, scale: 0.7, rotate: -18 }}
      animate={{ opacity: 1, scale: 1, rotate: -8 }}
      transition={{ type: "spring", stiffness: 140, damping: 12 }}
      className={cn(className)}
    >
      <m.div
        animate={
          reduce
            ? undefined
            : {
                transform: [
                  "translateY(0px)",
                  "translateY(-5px)",
                  "translateY(0px)",
                ],
              }
        }
        transition={{
          duration: 3.6,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.5,
        }}
      >
        <ButterflyGlyph size={size} weight="regular" />
      </m.div>
    </m.div>
  );
}
