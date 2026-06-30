'use client';

import { useUser } from '@clerk/nextjs';
import { PLANS, type PlanId } from '@/config/plans';
import { isClerkConfigured } from '@/lib/clerk';

export function usePlan() {
  if (!isClerkConfigured) {
    return { plan: PLANS.FREE, isPro: false, planId: 'FREE' as PlanId, isLoaded: true };
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { user, isLoaded } = useUser();
  const planId: PlanId =
    (user?.publicMetadata?.plan as string) === 'pro' ? 'PRO' : 'FREE';
  const plan = PLANS[planId];
  const isPro = planId === 'PRO';
  return { plan, isPro, planId, isLoaded };
}
