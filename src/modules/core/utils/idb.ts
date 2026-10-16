/**
 * Minimal promise wrapper over IndexedDB — no dependencies, no schema opinions.
 *
 * IndexedDB is the app's content store because it is the one database that
 * exists in every target we ship to: desktop browsers, Android System WebView
 * and iOS WKWebView (Capacitor runs one of the latter two). It is async, stores
 * Blobs natively, is transactional, and has a far larger quota than
 * localStorage — which stays reserved for the handful of values the pre-paint
 * theme script must read synchronously.
 *
 * Every call opens its own transaction: writes resolve on `complete` (so the
 * data is durable, not merely queued) and failures reject with the real error
 * rather than silently swallowing it.
 */

export function openDatabase(
  name: string,
  version: number,
  upgrade: (db: IDBDatabase) => void,
): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is unavailable in this environment."));
      return;
    }
    const request = indexedDB.open(name, version);
    request.onupgradeneeded = () => upgrade(request.result);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Could not open the database."));
    request.onblocked = () =>
      reject(new Error("The database is blocked by another open tab."));
  });
}

function run<T>(
  db: IDBDatabase,
  store: string,
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest,
): Promise<T> {
  return new Promise((resolve, reject) => {
    let result!: T;
    let transaction: IDBTransaction;
    try {
      transaction = db.transaction(store, mode);
      const request = action(transaction.objectStore(store));
      request.onsuccess = () => {
        result = request.result as T;
      };
    } catch (error) {
      reject(error instanceof Error ? error : new Error(String(error)));
      return;
    }
    transaction.oncomplete = () => resolve(result);
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("The transaction was aborted."));
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("The transaction failed."));
  });
}

export function readAll<T>(db: IDBDatabase, store: string): Promise<T[]> {
  return run<T[]>(db, store, "readonly", (s) => s.getAll());
}

export function readOne<T>(
  db: IDBDatabase,
  store: string,
  key: IDBValidKey,
): Promise<T | undefined> {
  return run<T | undefined>(db, store, "readonly", (s) => s.get(key));
}

export function writeOne<T>(
  db: IDBDatabase,
  store: string,
  value: T,
): Promise<void> {
  return run<void>(db, store, "readwrite", (s) => s.put(value as never));
}

export function removeOne(
  db: IDBDatabase,
  store: string,
  key: IDBValidKey,
): Promise<void> {
  return run<void>(db, store, "readwrite", (s) => s.delete(key));
}
