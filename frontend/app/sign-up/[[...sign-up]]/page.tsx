import Link from 'next/link';
import { SignUp } from '@clerk/nextjs';
import { Logo } from '@/components/Logo';
import { isClerkConfigured } from '@/lib/clerk';

export const metadata = {
  title: 'Sign up',
  description: 'Create a free ItineraryAI account and plan your first trip in seconds.',
};

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-5 py-12">
      <Logo className="mb-8" />
      {isClerkConfigured ? (
        <SignUp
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
            <code className="rounded bg-stone-100 px-1">.env.local</code> to enable sign up.
          </p>
          <Link href="/" className="btn-ghost mt-4">
            Back home
          </Link>
        </div>
      )}
    </div>
  );
}
