'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Sparkles } from 'lucide-react';
import { useSafeUser } from '@/components/auth';
import { isClerkConfigured } from '@/lib/clerk';
import { startProCheckout } from '@/lib/razorpay-client';

export function UpgradeButton({
  label = 'Upgrade to Pro',
  className = 'btn-primary w-full',
  redirectTo = '/dashboard?upgraded=true',
}: {
  label?: string;
  className?: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const { user, userId } = useSafeUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onClick = async () => {
    setError(null);

    // Not signed in → send them to sign up first.
    if (isClerkConfigured && !userId) {
      router.push('/sign-up');
      return;
    }

    setLoading(true);
    await startProCheckout({
      prefillName: user?.fullName || '',
      prefillEmail: user?.primaryEmailAddress?.emailAddress || '',
      onSuccess: async () => {
        try {
          await (user as unknown as { reload?: () => Promise<void> })?.reload?.();
        } catch {
          /* ignore */
        }
        router.push(redirectTo);
      },
      onError: (msg) => {
        setError(msg);
        setLoading(false);
      },
    });
    setLoading(false);
  };

  return (
    <div className="w-full">
      <button onClick={onClick} disabled={loading} className={className}>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        {label}
      </button>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
