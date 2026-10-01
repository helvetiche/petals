/** Single storage helper — all localStorage access funnels through here. */

export function getStored(key: string, fallback: string): string {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return saved;
  } catch {
    // storage unavailable (SSR/private mode) — fall through
  }
  return fallback;
}

export function persist(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore write failures
  }
}
