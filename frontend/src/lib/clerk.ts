/**
 * Whether Clerk is configured. NEXT_PUBLIC_* vars are inlined at build time, so
 * this is a compile-time constant — the unused branch is eliminated, which keeps
 * the conditional Clerk hook/provider usage safe even though it reads like a
 * dynamic condition. This lets the app build and boot with empty placeholder env.
 */
export const isClerkConfigured =
  typeof process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY === 'string' &&
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.length > 0;
