import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { brand } from '@/config/brand';
import { ClerkWrapper } from '@/components/auth';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: {
    default: `${brand.name} — ${brand.tagline}`,
    template: `%s | ${brand.name}`,
  },
  description: brand.description,
  keywords: [
    'AI travel planner',
    'itinerary generator',
    'trip planner AI',
    'travel itinerary',
    'AI travel app',
    'trip planning',
    'travel planner India',
    'itinerary builder',
    'AI trip planner free',
  ],
  authors: [{ name: 'ItineraryAI' }],
  creator: 'ItineraryAI',
  publisher: 'ItineraryAI',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: brand.url,
    siteName: brand.name,
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.description,
    images: [
      {
        url: brand.ogImage,
        width: 1200,
        height: 630,
        alt: `${brand.name} — AI Travel Planner`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.description,
    images: [brand.ogImage],
    creator: brand.twitterHandle,
  },
  alternates: {
    canonical: brand.url,
  },
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/favicon/apple-touch-icon.png', sizes: '180x180' }],
    other: [{ rel: 'mask-icon', url: '/favicon/safari-pinned-tab.svg', color: brand.themeColor }],
  },
};

export const viewport: Viewport = {
  themeColor: brand.themeColor,
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkWrapper>
      <html lang="en" className={inter.variable}>
        <body className="min-h-screen bg-stone-50 font-sans text-stone-900 antialiased">
          {children}
        </body>
      </html>
    </ClerkWrapper>
  );
}
