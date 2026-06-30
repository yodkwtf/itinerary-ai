'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Heart,
  Users,
  UserPlus,
  Palmtree,
  Mountain,
  Building2,
  UtensilsCrossed,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Check,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import type { Itinerary, SavedTrip, TripRequest } from '@/lib/types';
import { daysBetween, formatINR } from '@/lib/format';
import { newId, saveTripLocal } from '@/lib/storage';
import { usePlan } from '@/hooks/usePlan';
import { useSafeUser } from '@/components/auth';
import { useSavedTrips } from '@/hooks/useSavedTrips';
import { DestinationAutocomplete } from '@/components/DestinationAutocomplete';
import { UpgradeModal } from '@/components/UpgradeModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const GROUP_TYPES = [
  { id: 'solo', label: 'Solo', icon: User },
  { id: 'couple', label: 'Couple', icon: Heart },
  { id: 'family', label: 'Family', icon: Users },
  { id: 'friends', label: 'Friends', icon: UserPlus },
];

const VIBES = [
  { id: 'relaxed', label: 'Relaxed', icon: Palmtree },
  { id: 'adventure', label: 'Adventure', icon: Mountain },
  { id: 'cultural', label: 'Cultural', icon: Building2 },
  { id: 'foodie', label: 'Foodie', icon: UtensilsCrossed },
];

export default function NewTripPage() {
  const router = useRouter();
  const { userId } = useSafeUser();
  const { plan, isPro } = usePlan();
  const { trips } = useSavedTrips();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [groupType, setGroupType] = useState('');
  const [vibe, setVibe] = useState('');
  const [dailyBudget, setDailyBudget] = useState(5000);
  const [dietary, setDietary] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [statuses, setStatuses] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);

  const numDays = useMemo(() => daysBetween(startDate, endDate), [startDate, endDate]);

  const maxDays = plan.features.maxDaysPerTrip;
  const tripsThisMonth = useMemo(() => {
    const now = new Date();
    return trips.filter((t) => {
      const d = new Date(t.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
  }, [trips]);

  const overTripLimit = !isPro && tripsThisMonth >= plan.features.tripsPerMonth;
  const overDayLimit = !isPro && numDays > maxDays;

  const validateStep1 = (): boolean => {
    if (!destination.trim()) return fail('Please enter a destination.');
    if (!startDate || !endDate) return fail('Please pick your start and end dates.');
    if (numDays <= 0) return fail('End date must be on or after the start date.');
    setError(null);
    return true;
  };

  const fail = (msg: string): boolean => {
    setError(msg);
    return false;
  };

  const goToStep2 = () => {
    if (validateStep1()) setStep(2);
  };

  const onGenerate = async () => {
    setError(null);
    if (!groupType) return setError('Please choose who you are travelling with.');
    if (!vibe) return setError('Please choose a travel vibe.');
    if (overTripLimit) return setShowUpgrade(true);
    if (overDayLimit) return setShowUpgrade(true);

    const tripRequest: TripRequest = {
      destination: destination.trim(),
      start_date: startDate,
      end_date: endDate,
      group_type: groupType,
      vibe,
      daily_budget: dailyBudget,
      dietary_preferences: dietary.trim(),
      num_days: numDays,
    };

    setStep(3);
    setStatuses([]);
    setGenerating(true);

    try {
      const response = await fetch(`${API_URL}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tripRequest),
      });

      if (!response.ok || !response.body) throw new Error('Bad response');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let result: Itinerary | null = null;

      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const payload = trimmed.slice(5).trim();
          if (!payload) continue;
          try {
            const evt = JSON.parse(payload);
            if (evt.type === 'status') {
              setStatuses((prev) => [...prev, evt.message as string]);
            } else if (evt.type === 'result') {
              result = evt.data as Itinerary;
            }
          } catch {
            /* ignore malformed line */
          }
        }
      }

      if (!result) throw new Error('No itinerary returned');

      const id = newId();
      const trip: SavedTrip = {
        id,
        createdAt: new Date().toISOString(),
        request: tripRequest,
        itinerary: result,
      };
      saveTripLocal(trip);

      if (userId) {
        try {
          await fetch(`${API_URL}/save`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId, itinerary: trip }),
          });
        } catch {
          /* backend offline — local copy is enough */
        }
      }

      router.push(`/dashboard/itinerary/${id}`);
    } catch {
      setGenerating(false);
      setError(
        'Could not generate your itinerary. Make sure the backend is running on ' + API_URL + '.'
      );
      setStep(2);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">Plan a new trip</h1>
        <p className="mt-1 text-sm text-stone-500">
          {step < 3 ? `Step ${step} of 2` : 'Building your itinerary…'}
        </p>
      </div>

      {/* Free usage banner */}
      {!isPro && step < 3 && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm">
          <span className="text-stone-600">
            {tripsThisMonth} of {plan.features.tripsPerMonth} free trips used this month
          </span>
          {overTripLimit && (
            <button
              onClick={() => setShowUpgrade(true)}
              className="font-semibold text-orange-600 hover:text-orange-700"
            >
              Upgrade →
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="mb-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <div className="card animate-fade-in space-y-6">
          <h2 className="text-lg font-semibold text-stone-900">Where & when</h2>

          <div>
            <label htmlFor="destination" className="mb-1.5 block text-sm font-medium text-stone-700">
              Destination
            </label>
            <DestinationAutocomplete value={destination} onChange={setDestination} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="start" className="mb-1.5 block text-sm font-medium text-stone-700">
                Start date
              </label>
              <input
                id="start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div>
              <label htmlFor="end" className="mb-1.5 block text-sm font-medium text-stone-700">
                End date
              </label>
              <input
                id="end"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              />
            </div>
          </div>

          {numDays > 0 && (
            <p className="text-sm text-stone-500">
              {numDays} {numDays === 1 ? 'day' : 'days'}
              {overDayLimit && (
                <span className="ml-2 text-orange-600">
                  · Pro unlocks up to 30-day trips
                </span>
              )}
            </p>
          )}

          <div className="flex justify-end">
            <button onClick={goToStep2} className="btn-primary">
              Next <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="card animate-fade-in space-y-8">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">Your preferences</h2>
          </div>

          {/* Group type */}
          <div>
            <label className="mb-3 block text-sm font-medium text-stone-700">
              Who&apos;s travelling?
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {GROUP_TYPES.map((g) => {
                const active = groupType === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGroupType(g.id)}
                    className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-colors ${
                      active
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <g.icon className="h-6 w-6" />
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vibe */}
          <div>
            <label className="mb-3 block text-sm font-medium text-stone-700">Travel vibe</label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {VIBES.map((v) => {
                const active = vibe === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVibe(v.id)}
                    className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-colors ${
                      active
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <v.icon className="h-6 w-6" />
                    {v.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Budget slider */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <label htmlFor="budget" className="text-sm font-medium text-stone-700">
                Daily budget
              </label>
              <span className="text-sm font-semibold text-orange-700">
                {formatINR(dailyBudget)} / day
              </span>
            </div>
            <input
              id="budget"
              type="range"
              min={1000}
              max={20000}
              step={500}
              value={dailyBudget}
              onChange={(e) => setDailyBudget(Number(e.target.value))}
              className="w-full accent-orange-600"
            />
            <div className="mt-1 flex justify-between text-xs text-stone-400">
              <span>{formatINR(1000)}</span>
              <span>{formatINR(20000)}</span>
            </div>
          </div>

          {/* Dietary */}
          <div>
            <label htmlFor="dietary" className="mb-1.5 block text-sm font-medium text-stone-700">
              Dietary preferences <span className="text-stone-400">(optional)</span>
            </label>
            <input
              id="dietary"
              type="text"
              value={dietary}
              onChange={(e) => setDietary(e.target.value)}
              placeholder="e.g. vegetarian, no pork, halal"
              className="w-full rounded-lg border border-stone-300 px-4 py-2.5 text-sm outline-none placeholder:text-stone-400 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <button onClick={() => setStep(1)} className="btn-ghost">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button onClick={onGenerate} className="btn-primary">
              <Sparkles className="h-4 w-4" /> Generate itinerary
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 — generating */}
      {step === 3 && (
        <div className="card animate-fade-in">
          <div className="flex items-center gap-3">
            {generating ? (
              <Loader2 className="h-5 w-5 animate-spin text-orange-600" />
            ) : (
              <Check className="h-5 w-5 text-amber-600" />
            )}
            <h2 className="text-lg font-semibold text-stone-900">
              {generating ? 'Building your itinerary' : 'Done!'}
            </h2>
          </div>
          <p className="mt-1 text-sm text-stone-500">
            Searching the web for real places in {destination}…
          </p>

          <div className="mt-6 space-y-2.5">
            {statuses.map((s, i) => (
              <div
                key={`${i}-${s}`}
                className="flex animate-fade-in items-center gap-2.5 text-sm text-stone-700"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-100">
                  <Check className="h-3 w-3 text-amber-600" strokeWidth={3} />
                </span>
                {s}
              </div>
            ))}
            {generating && (
              <div className="flex items-center gap-2.5 text-sm text-stone-400">
                <Loader2 className="h-5 w-5 animate-spin" />
                Working…
              </div>
            )}
          </div>
        </div>
      )}

      <UpgradeModal
        open={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        message={
          overTripLimit
            ? `You've used all ${plan.features.tripsPerMonth} free trips this month. Upgrade to Pro for unlimited trips, PDF export, and more.`
            : `Free trips are limited to ${maxDays} days. Upgrade to Pro to plan trips up to 30 days long.`
        }
      />
    </div>
  );
}
