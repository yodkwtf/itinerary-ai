'use client';

import Link from 'next/link';
import { MapPin, Loader2, Plus } from 'lucide-react';
import { formatINR, formatDateRange } from '@/lib/format';
import { useSavedTrips } from '@/hooks/useSavedTrips';

export default function TripsPage() {
  const { trips, loading } = useSavedTrips();

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">My trips</h1>
          <p className="mt-1 text-sm text-stone-500">All the itineraries you&apos;ve created.</p>
        </div>
        <Link href="/dashboard" className="btn-primary">
          <Plus className="h-4 w-4" /> New trip
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-stone-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading…
        </div>
      ) : trips.length === 0 ? (
        <div className="card flex flex-col items-center py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
            <MapPin className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-stone-900">No trips yet</h2>
          <p className="mt-1 max-w-sm text-sm text-stone-500">
            Plan your first trip and it will show up here.
          </p>
          <Link href="/dashboard" className="btn-primary mt-5">
            <Plus className="h-4 w-4" /> Plan a trip
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((t) => (
            <Link
              key={t.id}
              href={`/dashboard/itinerary/${t.id}`}
              className="card group transition-shadow hover:shadow-sm"
            >
              <div className="flex items-center gap-2 text-orange-600">
                <MapPin className="h-4 w-4" />
                <h3 className="truncate text-lg font-semibold text-stone-900">
                  {t.itinerary?.destination || 'Trip'}
                </h3>
              </div>
              <p className="mt-2 text-sm text-stone-500">
                {formatDateRange(t.request.start_date, t.request.end_date)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="pill capitalize">{t.request.vibe}</span>
                <span className="pill">{t.itinerary?.num_days} days</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                <span className="text-sm font-bold text-orange-700">
                  {formatINR(t.itinerary?.total_estimated_cost || 0)}
                </span>
                <span className="text-sm font-medium text-stone-500 group-hover:text-orange-600">
                  View →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
