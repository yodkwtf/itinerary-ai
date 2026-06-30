'use client';

import { useCallback, useEffect, useState } from 'react';
import type { SavedTrip } from '@/lib/types';
import { getAllTripsLocal } from '@/lib/storage';
import { useSafeUser } from '@/components/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

/**
 * Merge trips saved on the backend (per Clerk user) with anything kept in
 * localStorage, de-duplicated by id and sorted newest-first. Never throws.
 */
export function useSavedTrips() {
  const { userId, isLoaded } = useSafeUser();
  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const local = getAllTripsLocal();
    let remote: SavedTrip[] = [];
    if (userId) {
      try {
        const res = await fetch(`${API_URL}/saved/${userId}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) remote = data as SavedTrip[];
        }
      } catch {
        /* backend offline — fall back to local only */
      }
    }

    const byId = new Map<string, SavedTrip>();
    for (const t of [...remote, ...local]) {
      if (t && typeof t.id === 'string') byId.set(t.id, t);
    }
    const merged = Array.from(byId.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setTrips(merged);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    if (isLoaded) load();
  }, [isLoaded, load]);

  return { trips, loading, reload: load };
}
