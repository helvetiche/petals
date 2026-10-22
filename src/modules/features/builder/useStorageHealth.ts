import { useCallback, useEffect, useState } from "react";
import { probeStorage, type StorageProbe } from "./quizConnection";

/**
 * useStorageHealth — does this device actually store work?
 *
 * Probed once on mount (and on demand via `recheck`) because the answer decides
 * whether the editor can be trusted. `probe` is null while the check is in
 * flight, so callers can avoid flashing an alarm before it is known.
 */
export function useStorageHealth(): {
  probe: StorageProbe | null;
  recheck: () => void;
} {
  const [probe, setProbe] = useState<StorageProbe | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await probeStorage();
      if (!cancelled) setProbe(result);
    })();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const recheck = useCallback(() => setAttempt((n) => n + 1), []);

  return { probe, recheck };
}
