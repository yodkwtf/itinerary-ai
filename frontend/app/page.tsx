import type { Metadata } from 'next';
import Link from 'next/link';
import {
  MapPin,
  Search,
  CalendarDays,
  Wallet,
  FileDown,
  Map as MapIcon,
  Globe2,
  ArrowRight,
} from 'lucide-react';
import { brand } from '@/config/brand';
import { Logo } from '@/components/Logo';
import { SignedIn, SignedOut } from '@/components/auth';
import { PricingCards } from '@/components/PricingCards';

export const metadata: Metadata = {
  title: 'ItineraryAI — AI Travel Planner',
  description:
    'Generate a full day-by-day travel itinerary with real places and prices in seconds. Free to try.',
  alternates: { canonical: '/' },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'ItineraryAI',
  applicationCategory: 'TravelApplication',
  operatingSystem: 'Web',
  description: brand.description,
  url: brand.url,
  offers: {
    '@type': 'AggregateOffer',
    priceCurrency: 'INR',
    lowPrice: '0',
    highPrice: '499',
    offerCount: '2',
  },
};

const STEPS = [
  {
    icon: CalendarDays,
    title: 'Tell us your trip',
    body: 'Destination, dates and your travel style — it takes about 30 seconds.',
  },
  {
    icon: Search,
    title: 'AI builds your plan',
    body: 'Real places are searched on the web and assembled into a day-by-day plan.',
  },
  {
    icon: FileDown,
    title: 'Download and go',
    body: 'Export a clean PDF and share the plan with your travel buddies.',
  },
];

const FEATURES = [
  {
    icon: MapPin,
    title: 'Real places, not hallucinated',
    body: 'Powered by live Tavily web search — actual hotels, restaurants and sights.',
  },
  {
    icon: CalendarDays,
    title: 'Day-by-day breakdown',
    body: 'Morning, afternoon and evening slots for every single day of your trip.',
  },
  {
    icon: Wallet,
    title: 'Budget tracking',
    body: 'Every cost estimated in INR so you always know what your trip will cost.',
  },
  {
    icon: FileDown,
    title: 'PDF export',
    body: 'Print it or share it — a polished, offline-ready itinerary. (Pro)',
  },
  {
    icon: MapIcon,
    title: 'Interactive map',
    body: 'See your destination on an embedded Google map at a glance. (Pro)',
  },
  {
    icon: Globe2,
    title: 'Works globally',
    body: 'Plan a trip to any destination worldwide, from Bali to Banff.',
  },
];

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-stone-100 bg-white/80 backdrop-blur-sm">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Logo />
          <div className="flex items-center gap-1 sm:gap-3">
            <Link
              href="/pricing"
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-600 hover:text-stone-900"
            >
              Pricing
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

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-orange-50 via-white to-white" />
        <div className="mx-auto max-w-4xl px-5 py-20 text-center sm:py-28">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
            <MapPin className="h-3.5 w-3.5" /> AI-powered travel planning
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-stone-900 sm:text-6xl">
            Plan your perfect trip with AI
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-stone-600">
            Real places, real prices, day-by-day itineraries — built in seconds.
            Free to try.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/sign-up"
              className="btn-primary w-full px-6 py-3 text-base sm:w-auto"
            >
              Start planning free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#how-it-works"
              className="btn-ghost w-full px-6 py-3 text-base sm:w-auto"
            >
              See how it works
            </Link>
          </div>
          <p className="mt-6 text-sm text-stone-500">
            ✓ No credit card needed&nbsp;&nbsp; ✓ 3 free trips per
            month&nbsp;&nbsp; ✓ Takes 30 seconds
          </p>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl px-5 py-16 sm:py-24"
      >
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-stone-900">
            How it works
          </h2>
          <p className="mt-3 text-stone-600">
            Three steps from idea to itinerary.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <div key={s.title} className="card flex flex-col items-start">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-100 text-orange-700">
                <s.icon className="h-6 w-6" />
              </div>
              <div className="mt-4 text-xs font-semibold uppercase tracking-wide text-orange-600">
                Step {i + 1}
              </div>
              <h3 className="mt-1 text-lg font-semibold text-stone-900">
                {s.title}
              </h3>
              <p className="mt-2 text-sm text-stone-600">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-stone-50/70">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-stone-900">
              Everything you need to plan
            </h2>
            <p className="mt-3 text-stone-600">
              Built for real trips, not demos.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="card">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-700">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold text-stone-900">{f.title}</h3>
                <p className="mt-2 text-sm text-stone-600">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-stone-900">
            Simple pricing
          </h2>
          <p className="mt-3 text-stone-600">
            Start free. Upgrade when you need more.
          </p>
        </div>
        <div className="mt-12">
          <PricingCards />
        </div>
        <div className="mt-8 text-center">
          <Link
            href="/pricing"
            className="text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            See full pricing →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <div className="flex flex-col items-start justify-between gap-8 sm:flex-row">
            <div className="max-w-xs">
              <Logo />
              <p className="mt-3 text-sm text-stone-500">{brand.tagline}.</p>
            </div>
            <div className="flex gap-12">
              <div className="flex flex-col gap-2 text-sm">
                <span className="font-semibold text-stone-900">Product</span>
                <Link href="/" className="text-stone-500 hover:text-stone-900">
                  Home
                </Link>
                <Link
                  href="/pricing"
                  className="text-stone-500 hover:text-stone-900"
                >
                  Pricing
                </Link>
              </div>
              <div className="flex flex-col gap-2 text-sm">
                <span className="font-semibold text-stone-900">Account</span>
                <Link
                  href="/sign-in"
                  className="text-stone-500 hover:text-stone-900"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  className="text-stone-500 hover:text-stone-900"
                >
                  Sign up
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-stone-100 pt-6 text-sm text-stone-500 sm:flex-row">
            <span>
              © {new Date().getFullYear()} {brand.name}. All rights reserved.
            </span>
            <span>Powered by Gemini AI</span>
          </div>
        </div>
      </footer>
    </>
  );
}
