import Link from 'next/link';
import { SignIn } from '@clerk/nextjs';
import { Logo } from '@/components/Logo';
import { isClerkConfigured } from '@/lib/clerk';

export const metadata = {
  title: 'Sign in',
  description: 'Sign in to ItineraryAI to plan and manage your trips.',
};

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-5 py-12">
      <Logo className="mb-8" />
      {isClerkConfigured ? (
        <SignIn
          appearance={{
            elements: {
              formButtonPrimary: 'bg-orange-600 hover:bg-orange-700 text-sm normal-case',
              card: 'shadow-sm border border-stone-200',
            },
          }}
        />
      ) : (
        <div className="card max-w-sm text-center">
          <p className="text-sm text-stone-600">
            Authentication is not configured yet. Add your Clerk keys to{' '}
            <code className="rounded bg-stone-100 px-1">.env.local</code> to enable sign in.
          </p>
          <Link href="/" className="btn-ghost mt-4">
            Back home
          </Link>
        </div>
      )}
    </div>
  );
}
