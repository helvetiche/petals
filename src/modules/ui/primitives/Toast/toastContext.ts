import { createContext, useContext } from "react";
import type { MascotExpression } from "@/modules/ui/primitives/Mascot";

export type ToastTone = "info" | "success" | "warning" | "error";

export type ToastOptions = {
  title: string;
  description?: string;
  /** Colour of the accent edge and the default mascot mood. */
  tone?: ToastTone;
  /** Override the tone's mascot (e.g. "shock" for a destructive undo). */
  mascot?: MascotExpression;
  /** Auto-dismiss delay in ms. `0` keeps it until dismissed. Default 6000. */
  duration?: number;
  /** One optional action; the toast closes after it runs. */
  action?: { label: string; onClick: () => void };
  /** Runs once when the toast leaves for any reason. */
  onDismiss?: () => void;
};

export type ToastContextValue = {
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
};

export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used inside <ToastProvider>");
  }
  return ctx;
}
