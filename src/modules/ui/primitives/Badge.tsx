import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = {
  children: ReactNode;
  variant?: "default" | "sage" | "blush" | "muted";
  className?: string;
};

export function Badge({
  children,
  variant = "default",
  className,
}: BadgeProps) {
  const variants = {
    default: "bg-white text-ink-700 shadow-sm ring-1 ring-black/5",
    sage: "bg-sage-700 text-white",
    blush: "bg-blush-50 text-ink-600",
    muted: "bg-sage-50 text-sage-700 ring-1 ring-sage-200",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
