import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const planId = process.env.RAZORPAY_PLAN_ID;

    if (!keyId || !keySecret || !planId) {
      return NextResponse.json(
        { error: 'Payments are not configured yet.' },
        { status: 503 }
      );
    }

    const response = await fetch('https://api.razorpay.com/v1/subscriptions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
      },
      body: JSON.stringify({
        plan_id: planId,
        total_count: 12, // 12 months
        quantity: 1,
        customer_notify: 1,
        notes: { userId },
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.id) {
      return NextResponse.json(
        { error: data?.error?.description || 'Could not create subscription.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ subscriptionId: data.id });
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 });
  }
}
