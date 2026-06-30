'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Download,
  Share2,
  Lock,
  Sunrise,
  Sun,
  Moon,
  BedDouble,
  UtensilsCrossed,
  Lightbulb,
  MapPin,
  Check,
  Bus,
  CalendarClock,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import type { Activity, SavedTrip } from '@/lib/types';
import { formatINR, formatDateRange } from '@/lib/format';
import { getTripLocal } from '@/lib/storage';
import { generateItineraryPdf } from '@/lib/pdf';
import { usePlan } from '@/hooks/usePlan';
import { useSafeUser } from '@/components/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || '';

export default function ItineraryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { plan } = usePlan();
  const { userId } = useSafeUser();

  const [trip, setTrip] = useState<SavedTrip | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState(0);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const local = getTripLocal(id);
      if (local) {
        if (!cancelled) {
          setTrip(local);
          setLoading(false);
        }
        return;
      }
      // Fallback: look it up on the backend.
      if (userId) {
        try {
          const res = await fetch(`${API_URL}/saved/${userId}`);
          if (res.ok) {
            const data = (await res.json()) as SavedTrip[];
            const found = Array.isArray(data) ? data.find((t) => t.id === id) : null;
            if (found && !cancelled) {
              setTrip(found);
              setLoading(false);
              return;
            }
          }
        } catch {
          /* ignore */
        }
      }
      if (!cancelled) setLoading(false);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [id, userId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-stone-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading itinerary…
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="card text-center">
        <p className="text-stone-600">We couldn&apos;t find that itinerary.</p>
        <Link href="/dashboard" className="btn-primary mt-4 inline-flex">
          Plan a new trip
        </Link>
      </div>
    );
  }

  const { itinerary, request } = trip;
  const day = itinerary.days[activeDay] ?? itinerary.days[0];

  const onDownloadPdf = () => {
    if (!plan.features.pdfExport) return;
    try {
      generateItineraryPdf(trip);
    } catch {
      /* ignore */
    }
  };

  const onShare = async () => {
    if (!plan.features.shareableLink) return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/trips"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" /> All trips
      </Link>

      {/* Header */}
      <div className="card">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-stone-900">
              {itinerary.destination}
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="pill">{formatDateRange(request.start_date, request.end_date)}</span>
              <span className="pill capitalize">{request.group_type}</span>
              <span className="pill capitalize">{request.vibe}</span>
              <span className="pill">{itinerary.num_days} days</span>
            </div>
            <p className="mt-4 text-sm text-stone-500">
              Total estimated cost{' '}
              <span className="text-lg font-bold text-orange-700">
                {formatINR(itinerary.total_estimated_cost)}
              </span>
            </p>
          </div>

          <div className="flex gap-2">
            {/* Download PDF */}
            <button
              onClick={onDownloadPdf}
              disabled={!plan.features.pdfExport}
              title={plan.features.pdfExport ? 'Download PDF' : 'Pro feature'}
              className="btn-ghost relative"
            >
              {plan.features.pdfExport ? (
                <Download className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              PDF
            </button>
            {/* Share */}
            <button
              onClick={onShare}
              disabled={!plan.features.shareableLink}
              title={plan.features.shareableLink ? 'Copy link' : 'Pro feature'}
              className="btn-ghost"
            >
              {plan.features.shareableLink ? (
                <Share2 className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              {shared ? 'Copied!' : 'Share'}
            </button>
          </div>
        </div>
        {(!plan.features.pdfExport || !plan.features.shareableLink) && (
          <p className="mt-3 text-xs text-stone-400">
            PDF export & shareable links are{' '}
            <Link href="/pricing" className="font-semibold text-orange-600 hover:text-orange-700">
              Pro features
            </Link>
            .
          </p>
        )}
      </div>

      {/* Day tabs */}
      <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-1">
        {itinerary.days.map((d, i) => (
          <button
            key={d.day}
            onClick={() => setActiveDay(i)}
            className={`shrink-0 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              i === activeDay
                ? 'border-orange-500 bg-orange-50 text-orange-700'
                : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
            }`}
          >
            Day {d.day}
          </button>
        ))}
      </div>

      {/* Active day */}
      {day && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <SlotCard icon={<Sunrise className="h-5 w-5" />} label="Morning" slot={day.morning} />
            <SlotCard icon={<Sun className="h-5 w-5" />} label="Afternoon" slot={day.afternoon} />
            <SlotCard icon={<Moon className="h-5 w-5" />} label="Evening" slot={day.evening} />
          </div>

          {/* Meals + accommodation */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card">
              <div className="mb-3 flex items-center gap-2 font-semibold text-stone-900">
                <UtensilsCrossed className="h-5 w-5 text-orange-600" /> Meals
              </div>
              <div className="space-y-3">
                {day.meals?.length ? (
                  day.meals.map((m, i) => (
                    <div key={i} className="flex items-start justify-between gap-3 text-sm">
                      <div>
                        <p className="font-medium text-stone-800">
                          {m.meal} · {m.restaurant}
                        </p>
                        <p className="text-stone-500">{m.cuisine}</p>
                      </div>
                      <span className="shrink-0 text-stone-600">{formatINR(m.estimated_cost)}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-stone-400">No meals listed.</p>
                )}
              </div>
            </div>

            <div className="card">
              <div className="mb-3 flex items-center gap-2 font-semibold text-stone-900">
                <BedDouble className="h-5 w-5 text-orange-600" /> Accommodation
              </div>
              <p className="text-sm font-medium text-stone-800">{day.accommodation?.name || '—'}</p>
              <p className="text-sm text-stone-500">{day.accommodation?.area}</p>
              <p className="mt-2 text-sm text-stone-600">
                {formatINR(day.accommodation?.estimated_cost_per_night || 0)} / night
              </p>
            </div>
          </div>

          {/* Tips */}
          {day.tips && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <p className="text-sm text-amber-900">{day.tips}</p>
            </div>
          )}
        </div>
      )}

      {/* Map */}
      <div className="card">
        <div className="mb-3 flex items-center gap-2 font-semibold text-stone-900">
          <MapPin className="h-5 w-5 text-orange-600" /> Map
        </div>
        {plan.features.mapView ? (
          MAPS_KEY ? (
            <iframe
              title={`Map of ${itinerary.destination}`}
              src={`https://www.google.com/maps/embed/v1/place?key=${MAPS_KEY}&q=${encodeURIComponent(
                itinerary.destination
              )}`}
              width="100%"
              height={300}
              loading="lazy"
              className="rounded-lg border border-stone-200"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed border-stone-300 text-sm text-stone-400">
              Add a Google Maps key to see the map.
            </div>
          )
        ) : (
          <div className="relative h-[300px] overflow-hidden rounded-lg border border-stone-200">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-100 to-amber-100 blur-sm" />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
              <Lock className="h-6 w-6 text-orange-700" />
              <p className="text-sm font-medium text-stone-700">Interactive map is a Pro feature</p>
              <Link href="/pricing" className="btn-primary">
                Unlock with Pro
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Practical info */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card">
          <div className="mb-3 flex items-center gap-2 font-semibold text-stone-900">
            <Check className="h-5 w-5 text-amber-600" /> Packing tips
          </div>
          <ul className="space-y-2">
            {itinerary.packing_tips?.length ? (
              itinerary.packing_tips.map((p, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-stone-700">
                  <span className="flex h-4 w-4 items-center justify-center rounded border border-stone-300" />
                  {p}
                </li>
              ))
            ) : (
              <li className="text-sm text-stone-400">No packing tips.</li>
            )}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="card">
            <div className="mb-2 flex items-center gap-2 font-semibold text-stone-900">
              <CalendarClock className="h-5 w-5 text-orange-600" /> Best time to visit
            </div>
            <p className="text-sm text-stone-600">{itinerary.best_time_to_visit || '—'}</p>
          </div>
          <div className="card">
            <div className="mb-2 flex items-center gap-2 font-semibold text-stone-900">
              <Bus className="h-5 w-5 text-orange-600" /> Local transport
            </div>
            <p className="text-sm text-stone-600">{itinerary.local_transport || '—'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SlotCard({
  icon,
  label,
  slot,
}: {
  icon: React.ReactNode;
  label: string;
  slot: Activity;
}) {
  return (
    <div className="card">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-orange-700">
        {icon} {label}
      </div>
      <p className="font-medium text-stone-900">{slot?.activity || '—'}</p>
      {slot?.place && (
        <p className="mt-0.5 flex items-center gap-1 text-xs text-stone-500">
          <MapPin className="h-3 w-3" /> {slot.place}
        </p>
      )}
      {slot?.description && <p className="mt-2 text-sm text-stone-600">{slot.description}</p>}
      <p className="mt-3 text-sm font-medium text-stone-700">{formatINR(slot?.estimated_cost || 0)}</p>
    </div>
  );
}
