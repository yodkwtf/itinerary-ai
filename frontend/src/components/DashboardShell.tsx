'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus, Luggage, Settings, Sparkles, Menu, X, MapPin } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { UserButton } from '@/components/auth';
import { usePlan } from '@/hooks/usePlan';
import { useSavedTrips } from '@/hooks/useSavedTrips';

const NAV = [
  { href: '/dashboard', label: 'New trip', icon: Plus, exact: true },
  { href: '/dashboard/trips', label: 'My trips', icon: Luggage, exact: false },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings, exact: false },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { isPro } = usePlan();
  const { trips } = useSavedTrips();

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5">
        <Logo />
      </div>

      <nav className="flex flex-col gap-1 px-3">
        {NAV.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-orange-50 text-orange-700'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
        <Link
          href="/pricing"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50 hover:text-stone-900"
        >
          <Sparkles className="h-4 w-4" />
          Pricing
        </Link>
      </nav>

      {/* Recent trips */}
      <div className="mt-6 flex-1 overflow-y-auto px-3">
        <p className="px-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
          Recent trips
        </p>
        <div className="mt-2 flex flex-col gap-0.5">
          {trips.length === 0 && (
            <p className="px-3 py-2 text-xs text-stone-400">No trips yet.</p>
          )}
          {trips.slice(0, 8).map((t) => (
            <Link
              key={t.id}
              href={`/dashboard/itinerary/${t.id}`}
              onClick={onNavigate}
              className="flex items-center gap-2 truncate rounded-lg px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-50"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-stone-400" />
              <span className="truncate">{t.itinerary?.destination || 'Trip'}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Footer: plan + user */}
      <div className="border-t border-stone-200 p-3">
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-xs font-medium text-stone-500">Plan</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              isPro ? 'bg-amber-100 text-amber-700' : 'bg-stone-100 text-stone-600'
            }`}
          >
            {isPro ? 'Pro' : 'Free'}
          </span>
        </div>
        <div className="flex items-center gap-2 px-2">
          <UserButton />
          <span className="text-sm text-stone-600">Account</span>
        </div>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3 md:hidden">
        <Logo />
        <button
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-stone-600 hover:bg-stone-50"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-[220px] border-r border-stone-200 bg-white md:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-stone-900/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[260px] bg-white shadow-xl">
            <div className="flex justify-end p-2">
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-stone-600 hover:bg-stone-50"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="md:pl-[220px]">
        <div className="mx-auto max-w-5xl px-5 py-8">{children}</div>
      </main>
    </div>
  );
}
