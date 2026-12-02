const CACHE_PREFIX = "unify_offline_snapshot_v1_";

export interface CachedSnapshot<T> {
  data: T;
  savedAt: string;
}

export function saveOfflineSnapshot<T>(key: string, data: T): void {
  if (typeof window === "undefined") return;
  try {
    const payload: CachedSnapshot<T> = {
      data,
      savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function loadOfflineSnapshot<T>(key: string): CachedSnapshot<T> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    return JSON.parse(raw) as CachedSnapshot<T>;
  } catch {
    return null;
  }
}

export function formatSnapshotAge(savedAtIso: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(savedAtIso).getTime());
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "أقل من دقيقة";
  if (mins < 60) return `${mins} دقيقة`;
  const hours = Math.floor(mins / 60);
  return `${hours} ساعة`;
}
