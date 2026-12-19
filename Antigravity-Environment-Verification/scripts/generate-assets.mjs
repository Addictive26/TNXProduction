import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const outDir = path.resolve('public/media');
fs.mkdirSync(outDir, { recursive: true });

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1322"/>
      <stop offset="55%" stop-color="#143252"/>
      <stop offset="100%" stop-color="#0e2239"/>
    </linearGradient>
    <radialGradient id="orb" cx="65%" cy="42%" r="42%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.9"/>
      <stop offset="55%" stop-color="#0284c7" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#0b1322" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <circle cx="780" cy="285" r="300" fill="url(#orb)"/>
  <circle cx="780" cy="285" r="145" fill="none" stroke="#7dd3fc" stroke-width="4" stroke-opacity="0.7"/>
  <rect x="72" y="96" width="380" height="10" rx="5" fill="#38bdf8"/>
  <text x="72" y="180" fill="#f8fafc" font-family="Segoe UI, sans-serif" font-size="52" font-weight="700">ANTIGRAVITY CALIBRATION</text>
  <text x="72" y="232" fill="#cbd5e1" font-family="Segoe UI, sans-serif" font-size="26">1200 x 675 Responsive WebP Test Target</text>
</svg>
`;

const buf = Buffer.from(svg);
for (const width of [400, 800, 1200]) {
  const height = Math.round((width * 9) / 16);
  const out = path.join(outDir, `hero-${width}.webp`);
  await sharp(buf).resize(width, height).webp({ quality: 84 }).toFile(out);
  console.log(`Generated ${out} (${fs.statSync(out).size} bytes)`);
}

const vtt = `WEBVTT

00:00:00.000 --> 00:00:02.000
Antigravity Studio environment calibration sequence running.

00:00:02.000 --> 00:00:04.000
FFmpeg H.264 MP4 and VP9 WebM playback verified.
`;
fs.writeFileSync(path.join(outDir, 'hero-captions.vtt'), vtt);
console.log('Generated hero-captions.vtt');
