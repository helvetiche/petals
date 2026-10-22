import type { MascotExpression } from "@/modules/ui/primitives/Mascot";

/**
 * Pages that get a decorative corner mascot, and which expression belongs to
 * each. Kept in one place so the shell can render it and the page header can
 * reserve the right half of its copy for her.
 */
export const PAGE_MASCOTS: Record<string, MascotExpression> = {
  Garden: "happy-garden-page",
  Explore: "explore-happy",
  "My Shelf": "shelf-happy",
};
