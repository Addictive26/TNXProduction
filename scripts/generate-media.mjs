import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const ROOT = process.cwd();
const ffmpegExe =
  process.env.FFMPEG_PATH ||
  path.join(process.env.LOCALAPPDATA || '', 'Programs', 'ffmpeg', 'bin', 'ffmpeg.exe');

const DIRS = [
  'public/videos',
  'public/posters',
  'public/images/services',
  'public/images/crew',
  'public/images/blog',
  'public/icons/tnx/black',
  'public/icons/tnx/white',
];
for (const d of DIRS) fs.mkdirSync(path.join(ROOT, d), { recursive: true });

// Copy user-supplied TNX SVG icons cleanly into public/icons/tnx/
for (const [srcDir, destDir] of [
  ['Black svg', 'public/icons/tnx/black'],
  ['White svg', 'public/icons/tnx/white'],
]) {
  const fullSrc = path.join(ROOT, srcDir);
  if (fs.existsSync(fullSrc)) {
    for (const f of fs.readdirSync(fullSrc)) {
      if (f.endsWith('.svg')) {
        fs.copyFileSync(path.join(fullSrc, f), path.join(ROOT, destDir, f.toLowerCase().replace(/\s+/g, '-')));
      }
    }
  }
}

const projects = [
  { slug: 'edf-les-surprises', c1: '#0c1b12', c2: '#234a31', c3: '#a6c48a', label: 'EDF — LES SURPRISES' },
  { slug: 'finish-and-bosch', c1: '#10202b', c2: '#2a4c5e', c3: '#dfa258', label: 'FINISH LIKE A BOSCH' },
  { slug: 'calgon-new-promise', c1: '#0b0a09', c2: '#634832', c3: '#cc9c64', label: 'CALGON — NEW PROMISE', crt: true },
  { slug: 'pufies-soft-cuddles', c1: '#232629', c2: '#55585e', c3: '#caa98f', label: 'PUFIES — SOFT CUDDLES' },
  { slug: 'vanish-pit-stop', c1: '#1a1420', c2: '#8e215e', c3: '#f25ca2', label: 'VANISH — PIT STOP' },
  { slug: 'durex', c1: '#221c18', c2: '#6d5c4c', c3: '#e5c89e', label: 'DUREX' },
  { slug: 'dont-let-me-die', c1: '#13161b', c2: '#363c44', c3: '#9da5af', label: "DON'T LET ME DIE" },
  { slug: 'showreel-2022', c1: '#090b12', c2: '#1d283a', c3: '#d16843', label: 'SHOWREEL 2022' },
];

async function buildPoster(p) {
  const outPoster = path.join(ROOT, 'public/posters', `${p.slug}.webp`);
  const outJpg = path.join(ROOT, 'public/posters', `${p.slug}.jpg`);
  const crtFrame = p.crt
    ? `<rect x="110" y="34" width="1060" height="652" rx="120" fill="none" stroke="#000000" stroke-width="115" opacity="0.95"/>`
    : '';
  const svg = `
  <svg width="1280" height="720" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="g1" cx="62%" cy="46%" r="68%">
        <stop offset="0%" stop-color="${p.c3}" stop-opacity="0.72"/>
        <stop offset="48%" stop-color="${p.c2}" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="${p.c1}" stop-opacity="1"/>
      </radialGradient>
      <linearGradient id="g2" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#050505" stop-opacity="0.58"/>
        <stop offset="65%" stop-color="#050505" stop-opacity="0.12"/>
        <stop offset="100%" stop-color="${p.c3}" stop-opacity="0.22"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="${p.c1}"/>
    <rect width="1280" height="720" fill="url(#g1)"/>
    <ellipse cx="820" cy="360" rx="430" ry="260" fill="${p.c3}" opacity="0.18"/>
    <ellipse cx="420" cy="480" rx="340" ry="210" fill="${p.c2}" opacity="0.32"/>
    <rect width="1280" height="720" fill="url(#g2)"/>
    ${crtFrame}
  </svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 86 }).toFile(outPoster);
  await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toFile(outJpg);
  return outJpg;
}

function encodeLoopVideo(p, posterJpg) {
  const mp4Out = path.join(ROOT, 'public/videos', `${p.slug}.mp4`);
  const webmOut = path.join(ROOT, 'public/videos', `${p.slug}.webm`);
  if (fs.existsSync(mp4Out) && fs.existsSync(webmOut)) return;

  // Gentle 4s cinematic drift / exposure breathing animation over the graded plate
  const vf =
    "scale=1380:-2,crop=1280:720:'(iw-1280)/2+38*sin(t*PI/2)':'(ih-720)/2+20*cos(t*PI/2)',eq=brightness='0.03*sin(t*PI/2)':contrast=1.04,format=yuv420p";

  execFileSync(ffmpegExe, [
    '-y',
    '-loop',
    '1',
    '-i',
    posterJpg,
    '-t',
    '4',
    '-vf',
    vf,
    '-r',
    '24',
    '-an',
    '-c:v',
    'libx264',
    '-crf',
    '24',
    '-preset',
    'medium',
    '-profile:v',
    'high',
    '-movflags',
    '+faststart',
    mp4Out,
  ], { stdio: 'pipe' });

  execFileSync(ffmpegExe, [
    '-y',
    '-i',
    mp4Out,
    '-an',
    '-c:v',
    'libvpx-vp9',
    '-crf',
    '34',
    '-b:v',
    '0',
    '-row-mt',
    '1',
    '-pix_fmt',
    'yuv420p',
    webmOut,
  ], { stdio: 'pipe' });
}

async function buildServicesImages() {
  const phases = [
    { name: 'default', accent: '#c8c8c8', x: 520 },
    { name: 'creative', accent: '#dedede', x: 380 },
    { name: 'pre-production', accent: '#b8b8b8', x: 640 },
    { name: 'production', accent: '#d2d2d2', x: 480 },
    { name: 'post-production', accent: '#a8a8a8', x: 580 },
  ];
  for (const ph of phases) {
    const svg = `
    <svg width="1000" height="1000" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="spot" cx="55%" cy="40%" r="58%">
          <stop offset="0%" stop-color="${ph.accent}" stop-opacity="0.95"/>
          <stop offset="52%" stop-color="#3a3a3a" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#0b0b0b" stop-opacity="1"/>
        </radialGradient>
      </defs>
      <rect width="1000" height="1000" fill="#0d0d0d"/>
      <rect width="1000" height="1000" fill="url(#spot)"/>
      <rect x="0" y="70" width="1000" height="18" fill="#181818" opacity="0.65"/>
      <rect x="${ph.x - 160}" y="190" width="320" height="400" fill="#ffffff" opacity="0.16"/>
      <circle cx="${ph.x}" cy="580" r="95" fill="#101010" opacity="0.88"/>
      <rect x="${ph.x - 24}" y="580" width="48" height="310" fill="#0a0a0a" opacity="0.9"/>
      <rect width="1000" height="1000" fill="none"/>
    </svg>`;
    await sharp(Buffer.from(svg)).grayscale().webp({ quality: 84 }).toFile(path.join(ROOT, 'public/images/services', `${ph.name}.webp`));
  }
}

async function buildCrewPortraits() {
  const members = ['angel', 'virginia', 'krasimira', 'leda', 'nicola', 'alex', 'nikol', 'alis'];
  for (let i = 0; i < members.length; i++) {
    const shift = (i % 4) * 32 - 48;
    const svg = `
    <svg width="640" height="820" viewBox="0 0 640 820" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="key" cx="${48 + (i % 3) * 6}%" cy="32%" r="60%">
          <stop offset="0%" stop-color="#d8d8d8" stop-opacity="0.9"/>
          <stop offset="55%" stop-color="#4e4e4e" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#171717" stop-opacity="1"/>
        </radialGradient>
      </defs>
      <rect width="640" height="820" fill="#1a1a1a"/>
      <rect width="640" height="820" fill="url(#key)"/>
      <circle cx="${320 + shift}" cy="295" r="118" fill="#222222" opacity="0.82"/>
      <path d="M${130 + shift} 820 C${145 + shift} 560 ${220 + shift} 480 ${320 + shift} 480 C${420 + shift} 480 ${495 + shift} 560 ${510 + shift} 820 Z" fill="#191919" opacity="0.9"/>
    </svg>`;
    await sharp(Buffer.from(svg)).grayscale().webp({ quality: 84 }).toFile(path.join(ROOT, 'public/images/crew', `${members[i]}.webp`));
  }
}

async function buildBlogImages() {
  const posts = [
    { slug: 'payhawk-court', c1: '#0b422a', c2: '#1f704e', c3: '#e7ede8' },
    { slug: 'sofia-production', c1: '#0f5678', c2: '#1e8db8', c3: '#8be0ff' },
    { slug: 'supercluster', c1: '#9c250e', c2: '#dd401c', c3: '#f5b09a' },
    { slug: 'pink-sedan', c1: '#1d2219', c2: '#48523f', c3: '#d1b54a' },
    { slug: 'blue-dot', c1: '#101c2e', c2: '#2d4c73', c3: '#95b9e8' },
    { slug: 'manifest', c1: '#171719', c2: '#2c2f36', c3: '#e2e4ea' },
    { slug: 'fine-acts', c1: '#1f1b18', c2: '#5a4e42', c3: '#d8c5ad' },
    { slug: 'recognitions', c1: '#181818', c2: '#3f3f3f', c3: '#dadada' },
    { slug: 'paypal-uk', c1: '#152536', c2: '#36587b', c3: '#e0d3a8' },
    { slug: 'walk-bulgaria', c1: '#1c261d', c2: '#4d6850', c3: '#b9cfb9' },
    { slug: 'gdpr-legal', c1: '#141414', c2: '#2e2e2e', c3: '#c8c8c8' },
    { slug: 'directors-meet', c1: '#211c19', c2: '#5e4c41', c3: '#d4b89e' },
  ];
  for (const post of posts) {
    const svg = `
    <svg width="960" height="640" viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${post.c1}"/>
          <stop offset="60%" stop-color="${post.c2}"/>
          <stop offset="100%" stop-color="${post.c3}"/>
        </linearGradient>
      </defs>
      <rect width="960" height="640" fill="url(#bg)"/>
      <circle cx="620" cy="240" r="210" fill="${post.c3}" opacity="0.22"/>
      <line x1="80" y1="540" x2="880" y2="120" stroke="${post.c3}" stroke-width="2" opacity="0.35"/>
    </svg>`;
    await sharp(Buffer.from(svg)).webp({ quality: 84 }).toFile(path.join(ROOT, 'public/images/blog', `${post.slug}.webp`));
  }
}

console.log('Generating authorized posters and encoding MP4/WebM ambient loops...');
for (const p of projects) {
  const posterJpg = await buildPoster(p);
  encodeLoopVideo(p, posterJpg);
  console.log('  media ready:', p.slug);
}
await buildServicesImages();
await buildCrewPortraits();
await buildBlogImages();

fs.writeFileSync(
  path.join(ROOT, 'public/videos/ambient-captions.vtt'),
  `WEBVTT\n\n00:00.000 --> 00:04.000\nFilm production ambient showcase sequence.\n`
);
console.log('All local visual assets ready.');
