import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_SAVED_IDS,
  readSavedIds,
  writeSavedIds,
} from "@/modules/features/library/LibraryView/libraryShelfStorage";

describe("libraryShelfStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("starts from the sample shelf on a first visit", () => {
    expect([...readSavedIds()]).toEqual(DEFAULT_SAVED_IDS);
  });

  it("remembers removals across reads", () => {
    const [first] = DEFAULT_SAVED_IDS;
    const next = readSavedIds();
    next.delete(first!);
    writeSavedIds(next);

    const restored = readSavedIds();
    expect(restored.has(first!)).toBe(false);
    expect(restored.size).toBe(DEFAULT_SAVED_IDS.length - 1);
  });

  it("does not resurrect a shelf the learner emptied", () => {
    writeSavedIds([]);
    // The distinction matters: absent = first visit, empty = deliberately cleared.
    expect(readSavedIds().size).toBe(0);
  });

  it("ignores ids it doesn't recognise and survives junk", () => {
    writeSavedIds(["nope", 42 as never, DEFAULT_SAVED_IDS[1]!]);
    expect([...readSavedIds()]).toEqual([DEFAULT_SAVED_IDS[1]]);

    localStorage.setItem("petals:library-saved", "{not json");
    expect([...readSavedIds()]).toEqual(DEFAULT_SAVED_IDS);
  });
});
