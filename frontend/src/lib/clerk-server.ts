import { clerkClient } from '@clerk/nextjs/server';

/**
 * Update a user's plan in Clerk public metadata. In Clerk v6 `clerkClient` is an
 * async factory, so we await it. Returns false instead of throwing on failure.
 */
export async function setUserPlan(
  userId: string,
  plan: 'free' | 'pro',
  extra: Record<string, unknown> = {}
): Promise<boolean> {
  try {
    const client = await clerkClient();
    await client.users.updateUserMetadata(userId, {
      publicMetadata: { plan, ...extra },
    });
    return true;
  } catch (err) {
    console.error('[setUserPlan] failed', err);
    return false;
  }
}

/** Find a user id by a Razorpay subscription id stored in metadata. */
export async function findUserBySubscriptionId(subscriptionId: string): Promise<string | null> {
  try {
    const client = await clerkClient();
    const list = await client.users.getUserList({ limit: 100 });
    const match = list.data.find(
      (u) => (u.publicMetadata as { razorpaySubscriptionId?: string })?.razorpaySubscriptionId === subscriptionId
    );
    return match?.id ?? null;
  } catch (err) {
    console.error('[findUserBySubscriptionId] failed', err);
    return null;
  }
}
