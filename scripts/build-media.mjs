#!/usr/bin/env node
/**
 * Builds web-ready media from the original footage in public/videos/source.
 *
 *   npm run media           # build everything that is missing
 *   npm run media -- --force  # rebuild everything
 *
 * Requires ffmpeg + ffprobe on PATH. Originals are never modified.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = join(root, "public/videos/source");
const VIDEOS = join(root, "public/videos");
const POSTERS = join(root, "public/images/posters");
const GALLERY = join(root, "public/images/gallery");
const force = process.argv.includes("--force");

/**
 * Production asset → original file. `maxWidth` caps the encode resolution.
 * `cropTop` trims rows from the top of the frame — the mobile arena clip has
 * mis-spelt "BENGALURI" text burned into its opening second, in the ceiling.
 */
const VIDEO_MAP = [
  { out: "homepage-desktop", src: "Athletes_playing_sports_at_arena_b56ea2b8_1080p.mp4", maxWidth: 1920, crf: 24 },
  { out: "homepage-mobile", src: "Athletes_playing_sports_in_facility_d965cbb9_1080p.mp4", maxWidth: 1080, crf: 26, cropTop: 120 },
  { out: "badminton-desktop", src: "Athletes_playing_badminton_in_arena_a99432e3_1080p.mp4", maxWidth: 1920, crf: 25 },
  { out: "badminton-mobile", src: "Athletes_playing_badminton_in_court_a3fe2952.mp4", maxWidth: 720, crf: 24 },
  { out: "pickleball-desktop", src: "Athletes_playing_pickleball_match_8e06b22f_1080p.mp4", maxWidth: 1920, crf: 25 },
  { out: "pickleball-mobile", src: "Athletes_playing_pickleball_match_96d53668_1080p.mp4", maxWidth: 720, crf: 24 },
  { out: "table-tennis-desktop", src: "Athletes_playing_table_tennis_2d2180ee.mp4", maxWidth: 1280, crf: 24 },
  { out: "table-tennis-mobile", src: "Table_tennis_commercial_production_4636fa44.mp4", maxWidth: 720, crf: 24 },
  { out: "academy-desktop", src: "Creating_badminton_brand_film_016f42a4.mp4", maxWidth: 1280, crf: 24 },
  { out: "academy-mobile", src: "Badminton_coaching_brand_film_81788f82.mp4", maxWidth: 720, crf: 24 },
];

/** Stills pulled from the real footage for the gallery / community / OG image. */
const STILLS = [
  { out: "gallery/arena-wide", video: "homepage-desktop", t: 13.4, width: 1920 },
  { out: "gallery/arena-floodlights", video: "homepage-mobile", t: 12.2, width: 1080 },
  { out: "gallery/badminton-shuttle", video: "badminton-mobile", t: 5.2, width: 720 },
  { out: "gallery/badminton-rally", video: "badminton-desktop", t: 6.4, width: 1600 },
  { out: "gallery/pickleball-high-five", video: "pickleball-mobile", t: 9.2, width: 720 },
  { out: "gallery/pickleball-doubles", video: "pickleball-desktop", t: 4.4, width: 1600 },
  { out: "gallery/table-tennis-focus", video: "table-tennis-mobile", t: 4.6, width: 720 },
  { out: "gallery/table-tennis-arena", video: "table-tennis-mobile", t: 9.4, width: 720 },
  { out: "gallery/academy-coach", video: "academy-desktop", t: 3.6, width: 1280 },
  { out: "gallery/academy-drills", video: "academy-mobile", t: 8.6, width: 720 },
  { out: "gallery/academy-session", video: "academy-desktop", t: 13.2, width: 1280 },
  { out: "gallery/pickleball-serve", video: "homepage-desktop", t: 3.6, width: 1600 },
  { out: "gallery/table-tennis-rally", video: "table-tennis-desktop", t: 5.0, width: 1280 },
];

const run = (cmd, args) => execFileSync(cmd, args, { stdio: ["ignore", "pipe", "pipe"] }).toString().trim();
const fresh = (file) => !force && existsSync(file);
const mb = (file) => (statSync(file).size / 1024 / 1024).toFixed(2) + " MB";
const even = (n) => {
  const v = Math.round(n);
  return v - (v % 2);
};

/** Cover the AI sparkle watermark in the bottom-right without touching the originals. */
function delogoFilter(width, height) {
  const s = Math.min(width, height);
  let box = even(s * 0.22);
  const margin = even(Math.max(10, s * 0.02));
  let x = even(Math.max(2, width - box - margin));
  let y = even(Math.max(2, height - box - margin));
  if (x + box >= width - 1) box = even(width - x - 2);
  if (y + box >= height - 1) box = Math.min(box, even(height - y - 2));
  return `delogo=x=${x}:y=${y}:w=${box}:h=${box}:show=0`;
}

function probeSize(file) {
  const [w, h] = run("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height", "-of", "csv=p=0", file,
  ]).split(",").map(Number);
  return { w, h };
}

for (const dir of [VIDEOS, POSTERS, GALLERY]) mkdirSync(dir, { recursive: true });

const missing = [];

for (const v of VIDEO_MAP) {
  const src = join(SOURCE, v.src);
  if (!existsSync(src)) {
    missing.push(v.src);
    console.warn(`! MISSING source for ${v.out}: ${v.src}`);
    continue;
  }
  const out = join(VIDEOS, `${v.out}.mp4`);
  if (!fresh(out)) {
    const size = probeSize(src);
    const croppedH = size.h - (v.cropTop || 0);
    const vf = [
      v.cropTop && `crop=iw:ih-${v.cropTop}:0:${v.cropTop}`,
      delogoFilter(size.w, croppedH),
      `scale='min(${v.maxWidth},iw)':-2:flags=lanczos`,
    ].filter(Boolean).join(",");
    run("ffmpeg", [
      "-v", "error", "-y", "-i", src,
      "-vf", vf,
      "-c:v", "libx264", "-preset", "slow", "-crf", String(v.crf),
      "-profile:v", "high", "-pix_fmt", "yuv420p",
      "-movflags", "+faststart", "-an", out,
    ]);
  }
  console.log(`✓ ${v.out}.mp4  ${mb(out)}  (from ${v.src})`);

  // Poster = first frame, so the swap from poster to playing video is seamless.
  const poster = join(POSTERS, `${v.out}.webp`);
  if (!fresh(poster)) {
    run("ffmpeg", ["-v", "error", "-y", "-i", out, "-frames:v", "1", "-q:v", "80", poster]);
  }
}

for (const s of STILLS) {
  const src = join(VIDEOS, `${s.video}.mp4`);
  if (!existsSync(src)) continue;
  const out = join(root, "public/images", `${s.out}.webp`);
  if (!fresh(out)) {
    run("ffmpeg", [
      "-v", "error", "-y", "-ss", String(s.t), "-i", src, "-frames:v", "1",
      "-vf", `scale='min(${s.width},iw)':-2:flags=lanczos`, "-q:v", "82", out,
    ]);
  }
  console.log(`✓ ${s.out}.webp`);
}

const og = join(root, "public/og-image.jpg");
const ogSrc = join(VIDEOS, "homepage-desktop.mp4");
if (existsSync(ogSrc) && !fresh(og)) {
  run("ffmpeg", [
    "-v", "error", "-y", "-ss", "13.4", "-i", ogSrc, "-frames:v", "1",
    "-vf", "scale=1200:-2,crop=1200:630", "-q:v", "3", og,
  ]);
}
if (existsSync(og)) console.log("✓ og-image.jpg");

if (missing.length) {
  console.warn(`\n${missing.length} source file(s) missing — affected sections fall back to their poster/gradient.`);
  process.exitCode = 1;
}
