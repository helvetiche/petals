import {
  CURRENT_LIBRARY_RESOURCE,
  LIBRARY_RESOURCES,
} from "@/modules/core/data/library";
import { getStored, persist } from "@/modules/core/utils/storage";

/**
 * The shelf's saved-resource bookmarks.
 *
 * Kept in `localStorage`, not the work store: these are a few dozen ids, not
 * user-created content — the same category as the palette and last route. A
 * missing key means "first visit" and starts from the sample shelf; an empty
 * array means the learner cleared it and must not be repopulated.
 */
const SAVED_KEY = "petals:library-saved";

/** Resource ids the sample shelf starts with (everything but "currently reading"). */
function defaultSavedIds(): string[] {
  const ids: string[] = [];
  for (const resource of LIBRARY_RESOURCES) {
    if (resource.id !== CURRENT_LIBRARY_RESOURCE.id) ids.push(resource.id);
  }
  return ids;
}

export const DEFAULT_SAVED_IDS = defaultSavedIds();

const KNOWN_IDS = new Set(LIBRARY_RESOURCES.map((resource) => resource.id));

export function readSavedIds(): Set<string> {
  const raw = getStored(SAVED_KEY, "");
  if (raw === "") return new Set(DEFAULT_SAVED_IDS);
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set(DEFAULT_SAVED_IDS);
    return new Set(
      parsed.filter(
        (id): id is string => typeof id === "string" && KNOWN_IDS.has(id),
      ),
    );
  } catch {
    return new Set(DEFAULT_SAVED_IDS);
  }
}

export function writeSavedIds(ids: Iterable<string>): void {
  persist(SAVED_KEY, JSON.stringify([...ids]));
}
