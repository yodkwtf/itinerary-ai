import { ImageResponse } from 'next/og';
import { brand } from '@/config/brand';

export const runtime = 'edge';
export const alt = 'ItineraryAI — AI Travel Planner';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Shared with twitter-image.tsx — uses the same map-pin mark as the app logo.
export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #7c2d12 0%, #ea580c 55%, #fb923c 100%)',
          fontFamily: 'sans-serif',
          color: 'white',
        }}
      >
        {/* Logo chip — orange map pin on a white square (matches <Logo />) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 132,
            height: 132,
            borderRadius: 34,
            background: 'white',
            marginBottom: 38,
          }}
        >
          <svg
            width="74"
            height="74"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#ea580c"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>

        <div style={{ fontSize: 80, fontWeight: 700, letterSpacing: '-2px' }}>{brand.name}</div>
        <div style={{ fontSize: 32, opacity: 0.94, marginTop: 14 }}>{brand.tagline}</div>
        <div style={{ fontSize: 23, opacity: 0.78, marginTop: 18 }}>
          Real places · Real prices · Built in seconds
        </div>
      </div>
    ),
    { ...size }
  );
}
