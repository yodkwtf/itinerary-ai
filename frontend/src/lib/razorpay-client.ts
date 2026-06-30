'use client';

/** Loads the Razorpay checkout script once and resolves when ready. */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve(true);
    const existing = document.getElementById('razorpay-checkout-js');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.id = 'razorpay-checkout-js';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface CheckoutOptions {
  prefillName?: string;
  prefillEmail?: string;
  onSuccess?: () => void | Promise<void>;
  onError?: (message: string) => void;
}

/**
 * Creates a subscription server-side, then opens the Razorpay modal.
 * Fully wrapped in try/catch — surfaces a friendly message instead of throwing.
 */
export async function startProCheckout(opts: CheckoutOptions = {}): Promise<void> {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  if (!keyId) {
    opts.onError?.('Payments are not configured yet. Please add Razorpay keys.');
    return;
  }

  try {
    const ok = await loadRazorpayScript();
    if (!ok) {
      opts.onError?.('Could not load the payment gateway. Please try again.');
      return;
    }

    const res = await fetch('/api/razorpay/subscribe', { method: 'POST' });
    const data = await res.json();
    if (!res.ok || !data.subscriptionId) {
      opts.onError?.(data.error || 'Could not start the subscription. Please try again.');
      return;
    }

    const RazorpayCtor = (window as unknown as { Razorpay: new (o: unknown) => { open: () => void } })
      .Razorpay;

    const rzp = new RazorpayCtor({
      key: keyId,
      subscription_id: data.subscriptionId,
      name: 'ItineraryAI',
      description: 'Pro Plan — ₹499/month',
      image: '/images/logo.png',
      theme: { color: '#EA580C' },
      prefill: {
        name: opts.prefillName || '',
        email: opts.prefillEmail || '',
      },
      handler: async (response: {
        razorpay_payment_id: string;
        razorpay_subscription_id: string;
        razorpay_signature: string;
      }) => {
        try {
          const verify = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
          if (!verify.ok) {
            opts.onError?.('Payment captured but verification failed. Contact support.');
            return;
          }
          await opts.onSuccess?.();
        } catch {
          opts.onError?.('Something went wrong while activating Pro.');
        }
      },
    });
    rzp.open();
  } catch {
    opts.onError?.('Unexpected error opening checkout. Please try again.');
  }
}
