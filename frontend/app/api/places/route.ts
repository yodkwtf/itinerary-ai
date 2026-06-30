import { NextRequest, NextResponse } from 'next/server';

interface GooglePrediction {
  description: string;
  place_id: string;
}

export async function GET(req: NextRequest) {
  const input = req.nextUrl.searchParams.get('input');
  if (!input || input.length < 2) {
    return NextResponse.json({ suggestions: [] });
  }

  const key = process.env.GOOGLE_MAPS_KEY;
  if (!key) {
    // Not configured yet — fail silently with an empty list.
    return NextResponse.json({ suggestions: [] });
  }

  try {
    const url =
      `https://maps.googleapis.com/maps/api/place/autocomplete/json` +
      `?input=${encodeURIComponent(input)}&types=(regions)&key=${key}`;
    const res = await fetch(url);
    const data = await res.json();

    const suggestions = (data.predictions || []).map((p: GooglePrediction) => ({
      label: p.description,
      placeId: p.place_id,
    }));

    return NextResponse.json({ suggestions });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}
