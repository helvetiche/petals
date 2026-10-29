import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * Card primitives in the shadcn composition style — Card / CardHeader /
 * CardTitle / CardDescription / CardContent — adapted to Petals' tokens.
 * Kept dependency-free so the builder analytics can stay lightweight.
 */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-blush-200 bg-white text-ink-900 shadow-[0_1px_2px_rgba(26,30,29,0.03)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-col gap-1 p-4 pb-2.5", className)}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-[13px] font-semibold leading-tight tracking-[-0.01em] text-ink-900",
        className,
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-[11px] leading-relaxed text-ink-500", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-4 pt-0", className)} {...props} />;
}
