import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { setUserPlan } from '@/lib/clerk-server';

/**
 * Manually activate Pro for the signed-in user. Used as a fallback after a
 * successful payment when the verify route is not reachable.
 */
export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const ok = await setUserPlan(userId, 'pro', { planActivatedAt: Date.now() });
    if (!ok) {
      return NextResponse.json({ error: 'Could not update plan' }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 });
  }
}
