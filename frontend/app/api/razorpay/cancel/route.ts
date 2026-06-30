import { auth, clerkClient } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { setUserPlan } from '@/lib/clerk-server';

export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json({ error: 'Payments are not configured.' }, { status: 503 });
    }

    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const subscriptionId = (user.publicMetadata as { razorpaySubscriptionId?: string })
      ?.razorpaySubscriptionId;

    // Cancel on Razorpay if we have a subscription id (cancel_at_cycle_end = 1).
    if (subscriptionId) {
      try {
        await fetch(`https://api.razorpay.com/v1/subscriptions/${subscriptionId}/cancel`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
          },
          body: JSON.stringify({ cancel_at_cycle_end: 1 }),
        });
      } catch (err) {
        console.error('[cancel] razorpay call failed', err);
      }
    }

    await setUserPlan(userId, 'free', { razorpaySubscriptionId: null, planActivatedAt: null });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 });
  }
}
