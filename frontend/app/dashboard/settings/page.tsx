'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Loader2, Sparkles, ShieldCheck, AlertCircle } from 'lucide-react';
import { usePlan } from '@/hooks/usePlan';
import { useSafeUser } from '@/components/auth';
import { useSavedTrips } from '@/hooks/useSavedTrips';
import { UpgradeButton } from '@/components/UpgradeButton';
import { PLANS } from '@/config/plans';

export default function SettingsPage() {
  const { isPro, plan } = usePlan();
  const { user } = useSafeUser();
  const { trips } = useSavedTrips();

  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const metadata = (user?.publicMetadata || {}) as {
    razorpaySubscriptionId?: string;
    planActivatedAt?: number;
  };

  const tripsThisMonth = useMemo(() => {
    const now = new Date();
    return trips.filter((t) => {
      const d = new Date(t.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
  }, [trips]);

  const activatedDate = metadata.planActivatedAt
    ? new Date(metadata.planActivatedAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  const onCancel = async () => {
    setError(null);
    setMessage(null);
    setCancelling(true);
    try {
      const res = await fetch('/api/razorpay/cancel', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not cancel the subscription.');
      } else {
        setMessage('Your subscription has been cancelled. Pro stays active until the period ends.');
        try {
          await (user as unknown as { reload?: () => Promise<void> })?.reload?.();
        } catch {
          /* ignore */
        }
      }
    } catch {
      setError('Something went wrong while cancelling.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">Settings</h1>
        <p className="mt-1 text-sm text-stone-500">Manage your plan and subscription.</p>
      </div>

      {message && (
        <div className="mb-6 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          {message}
        </div>
      )}
      {error && (
        <div className="mb-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Plan card */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-stone-500">Current plan</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-xl font-bold text-stone-900">{plan.name}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isPro ? 'bg-amber-100 text-amber-700' : 'bg-stone-100 text-stone-600'
                }`}
              >
                {isPro ? 'Active' : 'Free tier'}
              </span>
            </div>
          </div>
          {isPro && <Sparkles className="h-6 w-6 text-amber-500" />}
        </div>

        {/* Usage */}
        <div className="mt-5 border-t border-stone-100 pt-4">
          <p className="text-sm text-stone-500">Usage this month</p>
          <p className="mt-1 font-medium text-stone-900">
            {isPro
              ? 'Unlimited trips'
              : `${tripsThisMonth} of ${PLANS.FREE.features.tripsPerMonth} trips used`}
          </p>
        </div>

        {/* Pro details / upgrade */}
        {isPro ? (
          <div className="mt-5 space-y-2 border-t border-stone-100 pt-4 text-sm">
            {metadata.razorpaySubscriptionId && (
              <p className="text-stone-500">
                Subscription ID:{' '}
                <span className="font-mono text-stone-700">{metadata.razorpaySubscriptionId}</span>
              </p>
            )}
            {activatedDate && (
              <p className="text-stone-500">
                Activated on: <span className="text-stone-700">{activatedDate}</span>
              </p>
            )}
            <div className="pt-3">
              <button onClick={onCancel} disabled={cancelling} className="btn-ghost">
                {cancelling && <Loader2 className="h-4 w-4 animate-spin" />}
                Cancel subscription
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 border-t border-stone-100 pt-4">
            <p className="mb-3 text-sm text-stone-600">
              Upgrade to Pro for unlimited trips, PDF export, maps and more.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="sm:w-64">
                <UpgradeButton label="Upgrade to Pro — ₹499/mo" className="btn-primary w-full" />
              </div>
              <Link href="/pricing" className="btn-ghost">
                See pricing
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
