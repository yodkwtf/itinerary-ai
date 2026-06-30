import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { setUserPlan, findUserBySubscriptionId } from '@/lib/clerk-server';

// Razorpay sends the raw JSON body — we must verify the signature against it.
export async function POST(req: Request) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const raw = await req.text();
    const signature = req.headers.get('x-razorpay-signature') || '';

    if (!secret) {
      // Not configured — acknowledge so Razorpay doesn't keep retrying.
      return NextResponse.json({ received: true, note: 'webhook secret not set' });
    }

    const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
    if (expected !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const event = JSON.parse(raw);
    const eventType: string = event?.event || '';
    const subEntity = event?.payload?.subscription?.entity;
    const subscriptionId: string | undefined = subEntity?.id;
    const userIdFromNotes: string | undefined = subEntity?.notes?.userId;

    const resolveUserId = async (): Promise<string | null> => {
      if (userIdFromNotes) return userIdFromNotes;
      if (subscriptionId) return findUserBySubscriptionId(subscriptionId);
      return null;
    };

    if (eventType === 'subscription.charged' || eventType === 'subscription.activated') {
      const userId = await resolveUserId();
      if (userId) {
        await setUserPlan(userId, 'pro', {
          planActivatedAt: Date.now(),
          razorpaySubscriptionId: subscriptionId,
        });
      }
    } else if (
      eventType === 'subscription.cancelled' ||
      eventType === 'subscription.halted' ||
      eventType === 'subscription.completed'
    ) {
      const userId = await resolveUserId();
      if (userId) {
        await setUserPlan(userId, 'free', { razorpaySubscriptionId: null, planActivatedAt: null });
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('[razorpay webhook] error', err);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}
