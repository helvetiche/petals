import "@testing-library/jest-dom/vitest";
// jsdom ships no IndexedDB. The content store is verified against the real
// spec implementation so a regression in the storage layer fails CI rather
// than only showing up as a lost draft in someone's browser.
import "fake-indexeddb/auto";
