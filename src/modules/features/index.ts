/**
 * Features — each is an isolated domain.
 * No feature imports another feature; all share via core/hooks/ui.
 * Enables independent testing, lazy-loading, and team ownership.
 */
export * as Navigation from "./navigation";
export * as Dashboard from "./dashboard";
export * as Courses from "./courses";
export * as Library from "./library";
export * as Settings from "./settings";
export * as Placeholder from "./placeholder";
