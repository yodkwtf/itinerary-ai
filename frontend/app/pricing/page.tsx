import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { SignedIn, SignedOut } from '@/components/auth';
import { PricingCards } from '@/components/PricingCards';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Free and Pro plans for ItineraryAI. Start free — upgrade for unlimited trips, PDF exports, and more.',
  alternates: { canonical: '/pricing' },
};

const FAQ = [
  {
    q: 'Can I cancel anytime?',
    a: 'Yes, cancel from your dashboard settings. Your Pro features stay active until the end of the billing period.',
  },
  {
    q: 'What happens when I hit 3 trips on the free plan?',
    a: 'You can upgrade to Pro for unlimited trips, or simply wait until next month when your free quota resets.',
  },
  {
    q: 'Is my payment secure?',
    a: 'Yes, payments are processed by Razorpay with bank-grade security. We never see or store your card details.',
  },
  {
    q: 'Do I get a receipt?',
    a: 'Yes, Razorpay sends an email receipt automatically after every successful payment.',
  },
  {
    q: 'Can I get a refund?',
    a: 'Contact support within 7 days of payment and we will sort it out for you.',
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-stone-50">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-stone-100 bg-white/80 backdrop-blur-sm">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Logo />
          <div className="flex items-center gap-1 sm:gap-3">
            <Link
              href="/"
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-600 hover:text-stone-900"
            >
              Home
            </Link>
            <SignedOut>
              <Link
                href="/sign-in"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-stone-600 hover:text-stone-900 sm:block"
              >
                Sign in
              </Link>
              <Link href="/sign-up" className="btn-primary px-4 py-2">
                Start free
              </Link>
            </SignedOut>
            <SignedIn>
              <Link href="/dashboard" className="btn-primary px-4 py-2">
                Dashboard
              </Link>
            </SignedIn>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-stone-900">
            Simple, honest pricing
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-stone-600">
            Start free with 3 trips a month. Upgrade to Pro for unlimited planning, PDF exports,
            maps and more.
          </p>
        </div>

        {/* Billing toggle (UI only for now) */}
        <div className="mt-10 flex items-center justify-center">
          <div className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white p-1 text-sm">
            <span className="rounded-md bg-orange-600 px-4 py-1.5 font-medium text-white">
              Monthly
            </span>
            <span className="cursor-not-allowed px-4 py-1.5 font-medium text-stone-400">
              Annual (soon)
            </span>
          </div>
        </div>

        <div className="mt-12">
          <PricingCards />
        </div>

        {/* FAQ */}
        <section className="mx-auto mt-24 max-w-2xl">
          <h2 className="text-center text-2xl font-bold tracking-tight text-stone-900">
            Frequently asked questions
          </h2>
          <div className="mt-8 space-y-4">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-stone-200 bg-white p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-stone-900">
                  {item.q}
                  <span className="text-orange-600 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm text-stone-600">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-8 text-center text-sm text-stone-500">
          © {new Date().getFullYear()} ItineraryAI. All rights reserved. · Powered by Gemini AI
        </div>
      </footer>
    </div>
  );
}
