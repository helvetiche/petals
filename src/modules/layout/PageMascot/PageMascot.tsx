import { Mascot, type MascotExpression } from "@/modules/ui/primitives/Mascot";

/**
 * PageMascot — purely decorative.
 *
 * Anchored to the page's top-right, where the Create button used to sit, and
 * sized so her lower edge slides *behind* the page content: the content is
 * lifted above her in the stack, so it crops her rather than the other way
 * round. The header is lifted too, so on narrow screens the copy stays readable
 * over her instead of being hidden.
 */
export function PageMascot({ expression }: { expression: MascotExpression }) {
  return (
    <div
      aria-hidden="true"
      data-testid="page-mascot"
      className="pointer-events-none absolute right-5 top-2 z-0 select-none lg:right-10 lg:top-4"
    >
      <span className="block lg:hidden">
        <Mascot expression={expression} width={120} glow />
      </span>
      <span className="hidden lg:block">
        <Mascot expression={expression} width={192} glow />
      </span>
    </div>
  );
}
