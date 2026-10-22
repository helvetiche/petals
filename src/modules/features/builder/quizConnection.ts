import { openDatabase } from "@/modules/core/utils/idb";

/**
 * The one database connection for saved work.
 *
 * IndexedDB is the content store because it exists in every target we ship to:
 * desktop browsers, Android System WebView and iOS WKWebView. `localStorage`
 * stays reserved for the handful of values the pre-paint theme script must read
 * synchronously.
 */

export const DB_NAME = "petals";
/** v2 added the `assets` store: images as bytes instead of base64 in drafts. */
export const DB_VERSION = 2;
export const DRAFTS = "drafts";
export const ASSETS = "assets";

let database: Promise<IDBDatabase> | null = null;

export function db(): Promise<IDBDatabase> {
  if (!database) {
    database = openDatabase(DB_NAME, DB_VERSION, (connection) => {
      if (!connection.objectStoreNames.contains(DRAFTS)) {
        const store = connection.createObjectStore(DRAFTS, { keyPath: "id" });
        store.createIndex("byUpdatedAt", "updatedAt");
      }
      if (!connection.objectStoreNames.contains(ASSETS)) {
        connection.createObjectStore(ASSETS, { keyPath: "id" });
      }
    }).catch((error: unknown) => {
      // Never cache a failed open — the next call deserves a fresh attempt.
      database = null;
      throw error;
    });
  }
  return database;
}

export type StorageProbe = { available: boolean; reason: string | null };

/**
 * Can this origin actually store work right now? Private mode, a blocked
 * database or a hostile browser all fail here — and failing quietly is how a
 * learner loses an afternoon, so the answer is surfaced in the UI.
 */
export async function probeStorage(): Promise<StorageProbe> {
  if (typeof indexedDB === "undefined") {
    return { available: false, reason: "This browser has no IndexedDB." };
  }
  try {
    await db();
    return { available: true, reason: null };
  } catch (error) {
    return {
      available: false,
      reason:
        error instanceof Error ? error.message : "Storage is unavailable.",
    };
  }
}
