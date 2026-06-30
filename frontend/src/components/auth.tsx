'use client';

/**
 * Thin, crash-proof wrappers around Clerk primitives. When Clerk is not
 * configured (empty env keys) these degrade gracefully — treating the visitor as
 * signed-out — so the whole app still builds and renders. `isClerkConfigured` is
 * a build-time constant, so the branch is stable across renders.
 */
import {
  ClerkProvider,
  SignedIn as ClerkSignedIn,
  SignedOut as ClerkSignedOut,
  UserButton as ClerkUserButton,
  useUser,
} from '@clerk/nextjs';
import type { ReactNode } from 'react';
import { isClerkConfigured } from '@/lib/clerk';

export function ClerkWrapper({ children }: { children: ReactNode }) {
  if (!isClerkConfigured) return <>{children}</>;
  return <ClerkProvider>{children}</ClerkProvider>;
}

export function SignedIn({ children }: { children: ReactNode }) {
  if (!isClerkConfigured) return null;
  return <ClerkSignedIn>{children}</ClerkSignedIn>;
}

export function SignedOut({ children }: { children: ReactNode }) {
  if (!isClerkConfigured) return <>{children}</>;
  return <ClerkSignedOut>{children}</ClerkSignedOut>;
}

export function UserButton() {
  if (!isClerkConfigured) return null;
  return <ClerkUserButton afterSignOutUrl="/" />;
}

/** Crash-proof user accessor used across client components. */
export function useSafeUser() {
  if (!isClerkConfigured) {
    return { userId: null as string | null, isLoaded: true, user: null };
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { user, isLoaded } = useUser();
  return { userId: user?.id ?? null, isLoaded, user };
}
