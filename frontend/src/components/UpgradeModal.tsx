'use client';

import { X, Sparkles } from 'lucide-react';
import { UpgradeButton } from '@/components/UpgradeButton';

export function UpgradeModal({
  open,
  onClose,
  title = 'Upgrade to Pro',
  message,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  message: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
      <div className="absolute inset-0 bg-stone-900/40" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl border border-stone-200 bg-white p-6 shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-stone-400 hover:bg-stone-50 hover:text-stone-600"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-100 text-orange-700">
          <Sparkles className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-stone-900">{title}</h3>
        <p className="mt-2 text-sm text-stone-600">{message}</p>
        <div className="mt-6">
          <UpgradeButton label="Upgrade to Pro — ₹499/month" className="btn-primary w-full" />
        </div>
        <button
          onClick={onClose}
          className="mt-3 w-full text-center text-sm font-medium text-stone-500 hover:text-stone-700"
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}
