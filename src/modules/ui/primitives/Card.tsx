import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type CardProps = {
  children: ReactNode;
  className?: string;
  hover?: boolean;
};

export function Card({ children, className, hover }: CardProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[20px] border border-blush-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        hover &&
          "hover:shadow-[0_12px_28px_rgba(90,112,96,0.08)] transition-shadow",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("p-4", className)}>{children}</div>;
}
