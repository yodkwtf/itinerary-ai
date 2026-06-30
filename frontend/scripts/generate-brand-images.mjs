// Run once: node scripts/generate-brand-images.mjs
// Generates /public/images/logo.png and /public/images/og-default.png
//
// All assets share the SAME map-pin mark as the in-app <Logo /> and favicon, so
// the brand is consistent across the app, the tab icon, and social cards.
import sharp from 'sharp';
import fs from 'fs';

fs.mkdirSync('public/images', { recursive: true });

// lucide "map-pin" path — reused at different scales/colours.
const pin = (transform, stroke, strokeWidth) =>
  `<g transform="${transform}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">
     <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
     <circle cx="12" cy="10" r="3"/>
   </g>`;

// --- App logo: white pin on orange rounded square (matches <Logo />) ---------
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#EA580C"/>
  ${pin('translate(100,94) scale(13)', '#ffffff', 2.2)}
</svg>`;

// --- Open Graph / Twitter card (1200x630) ------------------------------------
const OG_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7c2d12"/>
      <stop offset="55%" stop-color="#ea580c"/>
      <stop offset="100%" stop-color="#fb923c"/>
    </linearGradient>
    <linearGradient id="chip" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#fff7ed"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>

  <!-- soft decorative depth -->
  <circle cx="1060" cy="110" r="190" fill="#ffffff" opacity="0.06"/>
  <circle cx="140" cy="540" r="170" fill="#ffffff" opacity="0.06"/>
  <!-- dotted route motif -->
  <path d="M250 486 Q600 392 950 486" stroke="#ffffff" stroke-opacity="0.28" stroke-width="3" stroke-dasharray="2 16" stroke-linecap="round" fill="none"/>
  <circle cx="250" cy="486" r="7" fill="#ffffff" opacity="0.7"/>
  <circle cx="950" cy="486" r="7" fill="#ffffff" opacity="0.7"/>

  <!-- logo chip: orange pin on white square -->
  <g transform="translate(534,108)">
    <rect width="132" height="132" rx="34" fill="url(#chip)"/>
    ${pin('translate(30,29) scale(3)', '#ea580c', 2.4)}
  </g>

  <!-- wordmark + taglines -->
  <text x="600" y="328" font-family="'Segoe UI',Helvetica,Arial,sans-serif" font-size="80" font-weight="700" text-anchor="middle" fill="#ffffff" letter-spacing="-1.5">ItineraryAI</text>
  <text x="600" y="392" font-family="'Segoe UI',Helvetica,Arial,sans-serif" font-size="32" text-anchor="middle" fill="#ffffff" opacity="0.94">Plan your perfect trip with AI</text>
  <text x="600" y="442" font-family="'Segoe UI',Helvetica,Arial,sans-serif" font-size="23" text-anchor="middle" fill="#ffffff" opacity="0.78">Real places · Real prices · Built in seconds</text>
</svg>`;

await sharp(Buffer.from(LOGO_SVG)).resize(512, 512).png().toFile('public/images/logo.png');
await sharp(Buffer.from(OG_SVG)).png().toFile('public/images/og-default.png');

console.log('Brand images generated.');
