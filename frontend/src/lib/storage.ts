import type { SavedTrip } from './types';

const PREFIX = 'itineraryai:trip:';
const INDEX_KEY = 'itineraryai:trips';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** Save a single trip keyed by its id, and keep an index of ids. */
export function saveTripLocal(trip: SavedTrip): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PREFIX + trip.id, JSON.stringify(trip));
    const ids = safeParse<string[]>(localStorage.getItem(INDEX_KEY), []);
    if (!ids.includes(trip.id)) {
      ids.unshift(trip.id);
      localStorage.setItem(INDEX_KEY, JSON.stringify(ids));
    }
  } catch {
    /* storage may be full or unavailable — fail silently */
  }
}

export function getTripLocal(id: string): SavedTrip | null {
  if (typeof window === 'undefined') return null;
  return safeParse<SavedTrip | null>(localStorage.getItem(PREFIX + id), null);
}

export function getAllTripsLocal(): SavedTrip[] {
  if (typeof window === 'undefined') return [];
  const ids = safeParse<string[]>(localStorage.getItem(INDEX_KEY), []);
  return ids
    .map((id) => getTripLocal(id))
    .filter((t): t is SavedTrip => t !== null);
}

/** Crypto-strong UUID with a fallback for older environments. */
export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
