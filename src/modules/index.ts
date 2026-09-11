/**
 * Petals — super-modular barrel.
 *
 * Layering (strict bottom → top, no cycles):
 *   core        → pure contracts (types/constants/data/utils)
 *   hooks       → stateful logic over core
 *   ui          → dumb primitives (no domain)
 *   layout      → shell chrome (Background, Header, AppShell)
 *   features/*  → domain slices (isolated, composable)
 *
 * App.tsx composes only via these public barrels.
 */
export * as Core from "./core";
export * as Hooks from "./hooks";
export * as UI from "./ui";
export * as Layout from "./layout";
export * as Features from "./features";
