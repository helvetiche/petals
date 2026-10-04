import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ViewSkeleton } from "./ViewSkeleton";

const ROUTES = [
  "Garden",
  "Explore",
  "My Shelf",
  "Settings",
  "Profile",
  "Unknown view",
] as const;

afterEach(cleanup);

describe("ViewSkeleton", () => {
  it.each(ROUTES)("announces and renders the %s loading state", (view) => {
    render(<ViewSkeleton view={view} />);

    const status = screen.getByRole("status", { name: `Loading ${view}` });
    const visualSkeleton = status.querySelector(".skeleton-loading");

    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(visualSkeleton?.getAttribute("aria-hidden")).toBe("true");
  });
});
