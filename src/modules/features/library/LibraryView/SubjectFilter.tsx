"use client";

import { useEffect, useRef, useState } from "react";
import { CaretDown, Check, FunnelSimple } from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { LIBRARY_CATEGORIES } from "@/modules/core/data/library";
import type { LibraryCategory } from "@/modules/core/types";
import { LIBRARY_CATEGORY_ICONS } from "./libraryCategoryIcons";

type Props = {
  value: LibraryCategory;
  onChange: (value: LibraryCategory) => void;
  reduce: boolean | null;
};

export function SubjectFilter({ value, onChange, reduce }: Props) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  function closeMenu() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function selectCategory(category: LibraryCategory) {
    onChange(category);
    closeMenu();
  }

  const isActive = open || value !== "All";

  return (
    <div className="relative self-end">
      <button
        ref={triggerRef}
        id="library-filter-trigger"
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="library-filter-menu"
        aria-label={
          value === "All" ? "Filter by subject" : `Filter by subject: ${value}`
        }
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "inline-flex h-11 items-center gap-2.5 rounded-full border px-4 text-sm font-medium transition-colors active:scale-[0.98]",
          isActive
            ? "border-sage-700 bg-sage-700 text-white"
            : "border-black/[0.08] bg-white text-ink-700 hover:border-black/15 hover:bg-blush-50",
        )}
      >
        <FunnelSimple
          size={15}
          weight="regular"
          aria-hidden="true"
          className={cn(isActive ? "text-white/75" : "text-ink-500")}
        />
        <span>{value === "All" ? "Filter" : value}</span>
        <CaretDown
          size={12}
          weight="bold"
          aria-hidden="true"
          className={cn(
            "transition-transform duration-200",
            open ? "rotate-180" : "rotate-0",
            isActive ? "text-white/65" : "text-ink-300",
          )}
        />
      </button>

      {open && (
        <button
          type="button"
          className="fixed inset-0 z-10 cursor-default"
          onClick={closeMenu}
          aria-label="Close subject filter"
          tabIndex={-1}
        />
      )}

      <AnimatePresence>
        {open && (
          <m.div
            id="library-filter-menu"
            role="menu"
            aria-labelledby="library-filter-trigger"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.18 }}
            className="absolute bottom-full right-0 z-20 mb-2 w-60 overflow-hidden rounded-[20px] border border-black/[0.08] bg-white p-1.5 shadow-[0_16px_40px_rgba(26,30,29,0.10)] sm:bottom-auto sm:top-full sm:mt-2 sm:mb-0"
          >
            <p className="px-3 pb-1.5 pt-2 text-xs font-medium text-ink-500">
              Filter by subject
            </p>
            <div className="flex flex-col gap-0.5">
              {LIBRARY_CATEGORIES.map((category) => {
                const active = category === value;
                const CategoryIcon = LIBRARY_CATEGORY_ICONS[category];

                return (
                  <button
                    key={category}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => selectCategory(category)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-full px-3 py-2.5 text-left text-sm transition-colors active:scale-[0.98]",
                      active
                        ? "bg-sage-700 text-white"
                        : "text-ink-700 hover:bg-blush-50",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <CategoryIcon
                        size={15}
                        weight="regular"
                        aria-hidden="true"
                        className={cn(
                          "shrink-0",
                          active ? "text-white/75" : "text-ink-500",
                        )}
                      />
                      <span>{category}</span>
                    </span>
                    {active && <Check size={14} weight="bold" />}
                  </button>
                );
              })}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
