import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { isClerkConfigured } from '@/lib/clerk';
import { DashboardShell } from '@/components/DashboardShell';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Protect the dashboard. When Clerk is not configured we let the request
  // through so the app still boots with placeholder env vars.
  if (isClerkConfigured) {
    const { userId } = await auth();
    if (!userId) redirect('/sign-in');
  }

  return <DashboardShell>{children}</DashboardShell>;
}
