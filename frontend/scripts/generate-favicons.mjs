// Run once: node scripts/generate-favicons.mjs
// Requires: npm i -D sharp
//
// Uses the SAME mark as the in-app logo (<Logo />): a white lucide map-pin on an
// orange rounded square, so the favicon matches the brand everywhere.
import sharp from 'sharp';
import fs from 'fs';

// lucide "map-pin" path, white stroke on the orange brand square.
const PIN = `<g transform="translate(12,11) scale(1.7)" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
    <circle cx="12" cy="10" r="3"/>
  </g>`;

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="16" fill="#EA580C"/>
  ${PIN}
</svg>`;

const src = Buffer.from(SVG);
const sizes = [16, 32, 180, 192, 512];
const names = ['favicon-16x16', 'favicon-32x32', 'apple-touch-icon', 'android-chrome-192x192', 'android-chrome-512x512'];

fs.mkdirSync('public/favicon', { recursive: true });
for (let i = 0; i < sizes.length; i++) {
  await sharp(src).resize(sizes[i]).png().toFile(`public/favicon/${names[i]}.png`);
}
// Copy 32x32 as .ico (browsers accept PNG in .ico)
fs.copyFileSync('public/favicon/favicon-32x32.png', 'public/favicon/favicon.ico');
// Copy SVG for safari pinned tab
fs.writeFileSync('public/favicon/safari-pinned-tab.svg', SVG);
console.log('Favicons generated.');
