'use client';

import Link from 'next/link';
import { Check, X } from 'lucide-react';
import { UpgradeButton } from '@/components/UpgradeButton';

const FREE_FEATURES: { label: string; included: boolean }[] = [
  { label: '3 itineraries per month', included: true },
  { label: 'Up to 5 days per trip', included: true },
  { label: 'AI-powered generation', included: true },
  { label: 'Basic destination search', included: true },
  { label: 'PDF export', included: false },
  { label: 'Shareable links', included: false },
  { label: 'Map view', included: false },
  { label: 'Priority generation', included: false },
  { label: 'Email support', included: false },
];

const PRO_FEATURES: { label: string; included: boolean }[] = [
  { label: 'Unlimited itineraries', included: true },
  { label: 'Up to 30 days per trip', included: true },
  { label: 'AI-powered generation', included: true },
  { label: 'Location autocomplete', included: true },
  { label: 'PDF export & download', included: true },
  { label: 'Shareable links', included: true },
  { label: 'Interactive map view', included: true },
  { label: 'Priority AI generation', included: true },
  { label: 'Email support', included: true },
];

function FeatureRow({ label, included }: { label: string; included: boolean }) {
  return (
    <li className="flex items-center gap-2.5 text-sm">
      {included ? (
        <Check className="h-4 w-4 shrink-0 text-amber-600" strokeWidth={2.5} />
      ) : (
        <X className="h-4 w-4 shrink-0 text-stone-300" strokeWidth={2.5} />
      )}
      <span className={included ? 'text-stone-700' : 'text-stone-400'}>{label}</span>
    </li>
  );
}

export function PricingCards() {
  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
      {/* Free */}
      <div className="card flex flex-col">
        <h3 className="text-lg font-bold text-stone-900">Free</h3>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-4xl font-extrabold tracking-tight text-stone-900">₹0</span>
          <span className="text-sm text-stone-500">/ month</span>
        </div>
        <Link href="/sign-up" className="btn-ghost mt-5 w-full">
          Get started free
        </Link>
        <ul className="mt-6 space-y-3">
          {FREE_FEATURES.map((f) => (
            <FeatureRow key={f.label} {...f} />
          ))}
        </ul>
      </div>

      {/* Pro */}
      <div className="relative flex flex-col rounded-xl border-2 border-orange-500 bg-white p-5 shadow-sm">
        <span className="absolute -top-3 right-5 rounded-full bg-orange-600 px-3 py-1 text-xs font-semibold text-white">
          Most popular
        </span>
        <h3 className="text-lg font-bold text-stone-900">Pro</h3>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-4xl font-extrabold tracking-tight text-stone-900">₹499</span>
          <span className="text-sm text-stone-500">/ month</span>
        </div>
        <div className="mt-5">
          <UpgradeButton label="Upgrade to Pro" className="btn-primary w-full" />
        </div>
        <ul className="mt-6 space-y-3">
          {PRO_FEATURES.map((f) => (
            <FeatureRow key={f.label} {...f} />
          ))}
        </ul>
      </div>
    </div>
  );
}
