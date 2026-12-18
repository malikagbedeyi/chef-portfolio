/**
 * Downloads the free stock photos and videos used by the demo chef.  Run:  npm run media:placeholders
 *
 *   npm run media:placeholders              (skips files that already exist)
 *   npm run media:placeholders -- --force   (downloads and rebuilds everything)
 *
 * Every photo is from Unsplash (Unsplash License) and every video is from Pexels (Pexels License).
 * Both licences allow free commercial use without attribution. Credits are still written to
 * public/placeholder/CREDITS.md. Nothing here is loaded from the internet at runtime: all files end up in /public.
 *
 * Videos need ffmpeg. The script looks for FFMPEG_PATH, then `ffmpeg` on the PATH, then a known local fallback.
 */
import { execFile, spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const SEED_FILE = path.join(ROOT, "content", "seed-content.json");
const CREDITS_FILE = path.join(PUBLIC_DIR, "placeholder", "CREDITS.md");
const FFMPEG_FALLBACK = "/Users/malik/.local/cutbay-deps/bin/ffmpeg";
const FORCE = process.argv.includes("--force");

const MAX_VIDEO_BYTES = 12 * 1000 * 1000;
const MIN_SECONDS = 10;
const MAX_SECONDS = 25;
const OG_FILE = "/placeholder/img/og-share.jpg";

type ImageSource = {
  /** Path inside /public, exactly as written in content/seed-content.json */
  file: string;
  /** Unsplash photo id (the part after `photo-` in the image URL) */
  photo: string;
  author: string;
  /** Resize and crop to exactly this size (cover). Used for avatars. */
  crop?: { width: number; height: number };
  /** Crop to this shape but keep the full resolution (long side 2000px). */
  aspect?: { width: number; height: number };
};

type VideoSource = {
  file: string;
  poster: string;
  /** Pexels video id, the number at the end of the video page address */
  pexelsId: number;
  pageSlug: string;
  author: string;
  /** Where in the source clip to start, in seconds */
  start?: number;
  /** Use at most this many seconds of the clip (to cut off an empty ending) */
  length?: number;
  /** Second of the finished video used for the poster image */
  posterAt?: number;
};

const IMAGES: ImageSource[] = [
  { file: "/placeholder/img/chef-portrait.jpg", photo: "1721924960760-bb134eb9c679", author: "Maks Styazhkin" },
  {
    file: "/placeholder/img/chef-at-work.jpg",
    photo: "1577219492769-b63a779fac28",
    author: "Louis Hansel",
    aspect: { width: 3, height: 2 },
  },
  { file: "/placeholder/img/private-dining-table.jpg", photo: "1562050344-f7ad946cee35", author: "Nadia Valko" },
  { file: "/placeholder/img/event-service.jpg", photo: "1648454019718-e80ee0e9121e", author: "Jeppe Mønster" },
  { file: "/placeholder/img/cooking-class.jpg", photo: "1606854428857-5121b55a2661", author: "Simona Sergi" },
  { file: "/placeholder/img/retreat-dining.jpg", photo: "1777906718328-deb1ff1be508", author: "Izzudin Habib" },
  { file: "/placeholder/img/market-ingredients.jpg", photo: "1787287247548-10945043ccaa", author: "Tho Nguyen Huu" },
  { file: "/placeholder/img/dish-scallops.jpg", photo: "1750874693225-006612ff09d7", author: "Geoffrey Moffett" },
  { file: "/placeholder/img/dish-lamb.jpg", photo: "1773417325310-cc9c9bef75e7", author: "Neil Marshall" },
  { file: "/placeholder/img/dish-jollof.jpg", photo: "1664992960082-0ea299a9c53e", author: "Keesha's Kitchen" },
  { file: "/placeholder/img/dish-fish.jpg", photo: "1665401015549-712c0dc5ef85", author: "Keesha's Kitchen" },
  { file: "/placeholder/img/dish-salad.jpg", photo: "1629145400374-e99188d4443b", author: "Molly Keesling" },
  { file: "/placeholder/img/dish-dessert.jpg", photo: "1641424795072-a108a63c4b1c", author: "Maartje ter Beek" },
  { file: "/placeholder/img/dish-pasta.jpg", photo: "1603570416072-84068a0f1358", author: "Gabriella Clare Marino" },
  { file: "/placeholder/img/dish-tart.jpg", photo: "1771556621626-353ce8ecb5e9", author: "Diana Díaz" },
  { file: "/placeholder/img/gallery-pass.jpg", photo: "1595257841889-eca2678454e2", author: "John Fornander" },
  { file: "/placeholder/img/gallery-knife.jpg", photo: "1551218808-94e220e084d2", author: "Jonathan Borba" },
  { file: "/placeholder/img/gallery-team.jpg", photo: "1761095596588-e85f6a028894", author: "Madeline Liu" },
  { file: "/placeholder/img/gallery-wine.jpg", photo: "1558670426-931963635470", author: "Caroline Attwood" },
  { file: "/placeholder/img/gallery-garnish.jpg", photo: "1750943082637-aeceac4448e0", author: "Tommaso Ubezio" },
  { file: "/placeholder/img/gallery-bread.jpg", photo: "1732565729552-994c6af761e3", author: "Maite Paternain" },
  {
    file: "/placeholder/img/avatar-1.jpg",
    photo: "1580489944761-15a19d654956",
    author: "Jake Nackos",
    crop: { width: 400, height: 400 },
  },
  {
    file: "/placeholder/img/avatar-2.jpg",
    photo: "1592234789031-94bf65f630ed",
    author: "Sergey Mikheev",
    crop: { width: 400, height: 400 },
  },
  {
    file: "/placeholder/img/avatar-3.jpg",
    photo: "1573497019940-1c28c88b4f3e",
    author: "Christina @ wocintechchat.com",
    crop: { width: 400, height: 400 },
  },
];

const VIDEOS: VideoSource[] = [
  {
    file: "/placeholder/video/hero-plating.mp4",
    poster: "/placeholder/video/hero-plating-poster.jpg",
    pexelsId: 39453040,
    pageSlug: "professional-chef-plating-exquisite-dishes",
    author: "Oğuzhan Kara",
    start: 0,
    posterAt: 1,
  },
  {
    file: "/placeholder/video/kitchen-flame.mp4",
    poster: "/placeholder/video/kitchen-flame-poster.jpg",
    pexelsId: 33738989,
    pageSlug: "dynamic-culinary-flames-in-professional-kitchen",
    author: "Floating Rabbit",
    start: 0,
    length: 11,
    posterAt: 3,
  },
];

const USER_AGENT = "chef-portfolio-placeholder-fetch/1.0";

// ---------------------------------------------------------------------------------------------------------------------

type Credit = { file: string; source: string; author: string; licence: string };
const credits: Credit[] = [];
const failures: string[] = [];

const abs = (publicPath: string) => path.join(PUBLIC_DIR, publicPath.replace(/^\/+/, ""));
const mb = (bytes: number) => `${(bytes / 1_000_000).toFixed(1)} MB`;

async function download(url: string, attempts = 4): Promise<Buffer> {
  let lastError: unknown;
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetch(url, { redirect: "follow", headers: { "user-agent": USER_AGENT } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const type = res.headers.get("content-type") ?? "";
      const body = Buffer.from(await res.arrayBuffer());
      if (body.length < 20_000) throw new Error(`file looks too small (${body.length} bytes, ${type})`);
      return body;
    } catch (error) {
      lastError = error;
      if (i < attempts) await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
  throw new Error(`could not download ${url}: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}

async function exists(file: string) {
  try {
    return (await stat(file)).size > 0;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Images

async function buildImage(item: ImageSource) {
  const target = abs(item.file);
  credits.push({
    file: item.file,
    source: `https://images.unsplash.com/photo-${item.photo}`,
    author: item.author,
    licence: "Unsplash License",
  });
  if (!FORCE && (await exists(target))) {
    console.log(`  skip   ${item.file}`);
    return;
  }
  const url = `https://images.unsplash.com/photo-${item.photo}?w=2400&q=85&fm=jpg`;
  const input = await download(url);
  let pipeline = sharp(input, { failOn: "none" }).rotate();
  if (item.crop) {
    pipeline = pipeline.resize(item.crop.width, item.crop.height, { fit: "cover", position: sharp.strategy.attention });
  } else {
    if (item.aspect) {
      // Cut the photo to the wanted shape first (keeping the busiest part), then scale it in a second step.
      const meta = await sharp(input).rotate().metadata();
      const width = meta.width ?? 2000;
      const height = meta.height ?? 1333;
      const ratio = item.aspect.width / item.aspect.height;
      const shaped = await sharp(input, { failOn: "none" })
        .rotate()
        .resize(Math.min(width, Math.round(height * ratio)), Math.min(height, Math.round(width / ratio)), {
          fit: "cover",
          position: sharp.strategy.attention,
        })
        .toBuffer();
      pipeline = sharp(shaped);
    }
    pipeline = pipeline.resize(2000, 2000, { fit: "inside", withoutEnlargement: true });
  }
  await mkdir(path.dirname(target), { recursive: true });
  const output = await pipeline.jpeg({ quality: item.crop ? 85 : 80, mozjpeg: true }).toBuffer();
  await writeFile(target, output);
  console.log(`  saved  ${item.file}  (${mb(output.length)})`);
}

// ---------------------------------------------------------------------------------------------------------------------
// Videos

function findFfmpeg(): string | null {
  const candidates: string[] = [];
  if (process.env.FFMPEG_PATH) candidates.push(process.env.FFMPEG_PATH);
  candidates.push("ffmpeg", FFMPEG_FALLBACK);
  for (const candidate of candidates) {
    try {
      // `-version` exits 0 when the binary works
      const result = spawnSync(candidate, ["-version"], { stdio: "ignore" });
      if (result.status === 0) return candidate;
    } catch {
      // try the next one
    }
  }
  return null;
}

type ClipInfo = { duration: number; fps: number };

async function inspect(ffmpeg: string, file: string): Promise<ClipInfo> {
  // ffmpeg prints stream details on stderr and exits non-zero when no output is given. That is fine here.
  const { stderr } = await run(ffmpeg, ["-hide_banner", "-i", file]).catch((e: { stderr?: string }) => ({
    stderr: e.stderr ?? "",
  }));
  const dur = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
  const fps = /,\s*(\d+(?:\.\d+)?)\s*fps/.exec(stderr);
  if (!dur) throw new Error("could not read the length of the video");
  const duration = Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]);
  return { duration, fps: fps ? Number(fps[1]) : 30 };
}

let cachedEncoder: string | undefined;
/** Uses libx264 when this ffmpeg has it, otherwise the macOS hardware H.264 encoder. Both give H.264 MP4. */
async function pickEncoder(ffmpeg: string): Promise<string> {
  if (cachedEncoder) return cachedEncoder;
  const { stdout } = await run(ffmpeg, ["-hide_banner", "-encoders"], { maxBuffer: 16 * 1024 * 1024 });
  if (/\blibx264\b/.test(stdout)) cachedEncoder = "libx264";
  else if (/\bh264_videotoolbox\b/.test(stdout)) cachedEncoder = "h264_videotoolbox";
  else throw new Error("this ffmpeg cannot write H.264 video (no libx264 or h264_videotoolbox). Install a full ffmpeg build.");
  return cachedEncoder;
}

async function encode(ffmpeg: string, input: string, output: string, info: ClipInfo, item: VideoSource) {
  const start = item.start ?? 0;
  const available = Math.min(info.duration - start, item.length ?? Infinity);
  // Keep the clip between 10 and 25 seconds. Clips shorter than 10 s are repeated (the hero loops on the site anyway).
  const target = Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, available));
  const loops = available < MIN_SECONDS ? Math.ceil(MIN_SECONDS / available) - 1 : 0;
  // 50/60 fps footage is halved to 25/30 fps so the file stays small and motion stays even.
  const fps = info.fps > 31 ? Math.round(info.fps / 2) : Math.round(info.fps);
  const encoder = await pickEncoder(ffmpeg);
  // Try the best quality first, then step down until the file fits the size limit.
  for (const attempt of [0, 1, 2, 3]) {
    const quality =
      encoder === "libx264"
        ? ["-preset", "slow", "-crf", String([23, 26, 29, 32][attempt])]
        : [
            // Hardware encoder (macOS): constant bitrate sized from the length so the file stays under the limit.
            "-b:v",
            String(Math.floor(Math.min(5_000_000, (8_500_000 * 8) / target) * [1, 0.8, 0.6, 0.45][attempt])),
          ];
    const args = [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      ...(loops > 0 ? ["-stream_loop", String(loops)] : []),
      "-ss",
      String(start),
      "-i",
      input,
      "-t",
      target.toFixed(3),
      "-vf",
      `scale='min(1920,iw)':-2:flags=lanczos,fps=${fps},format=yuv420p`,
      "-c:v",
      encoder,
      "-profile:v",
      "high",
      ...quality,
      "-pix_fmt",
      "yuv420p",
      "-an",
      "-movflags",
      "+faststart",
      output,
    ];
    await run(ffmpeg, args, { maxBuffer: 64 * 1024 * 1024 });
    if ((await stat(output)).size <= MAX_VIDEO_BYTES) return;
  }
  throw new Error(`video is still larger than ${mb(MAX_VIDEO_BYTES)} after compression`);
}

async function makePoster(ffmpeg: string, video: string, output: string, at: number, tmpDir: string) {
  const frame = path.join(tmpDir, "frame.png");
  await run(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", "-ss", String(at), "-i", video, "-frames:v", "1", frame]);
  const jpg = await sharp(frame)
    .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, jpg);
}

async function buildVideo(item: VideoSource, ffmpeg: string | null) {
  const target = abs(item.file);
  const posterTarget = abs(item.poster);
  const page = `https://www.pexels.com/video/${item.pageSlug}-${item.pexelsId}/`;
  credits.push({ file: item.file, source: page, author: item.author, licence: "Pexels License" });
  credits.push({
    file: item.poster,
    source: `${page} (frame taken from the video)`,
    author: item.author,
    licence: "Pexels License",
  });
  const have = !FORCE && (await exists(target)) && (await exists(posterTarget));
  if (have) {
    console.log(`  skip   ${item.file}`);
    return;
  }
  if (!ffmpeg) {
    throw new Error(
      "ffmpeg was not found. Install it (https://ffmpeg.org/download.html) or set FFMPEG_PATH to the ffmpeg program, then run again.",
    );
  }
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), "chef-video-"));
  try {
    const raw = path.join(tmpDir, "source.mp4");
    console.log(`  fetch  ${item.file} (large source file, this can take a minute)`);
    // Pexels redirects this address to the real file on its video server.
    await writeFile(raw, await download(`https://www.pexels.com/download/video/${item.pexelsId}/`));
    const info = await inspect(ffmpeg, raw);
    await mkdir(path.dirname(target), { recursive: true });
    await encode(ffmpeg, raw, target, info, item);
    await makePoster(ffmpeg, target, posterTarget, item.posterAt ?? 1, tmpDir);
    console.log(`  saved  ${item.file}  (${mb(statSync(target).size)}) + poster`);
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Share image and credits

async function buildOgImage() {
  const target = abs(OG_FILE);
  credits.push({
    file: OG_FILE,
    source: "Made from the hero video poster (1200 x 630 crop)",
    author: "Oğuzhan Kara",
    licence: "Pexels License",
  });
  if (!FORCE && (await exists(target))) {
    console.log(`  skip   ${OG_FILE}`);
    return;
  }
  const poster = abs(VIDEOS[0].poster);
  if (!(await exists(poster))) throw new Error("the hero poster is missing, so the share image could not be made");
  const output = await sharp(await readFile(poster))
    .resize(1200, 630, { fit: "cover", position: sharp.strategy.attention })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  await writeFile(target, output);
  console.log(`  saved  ${OG_FILE}  (1200 x 630)`);
}

async function writeCredits() {
  const rows = [...credits].sort((a, b) => a.file.localeCompare(b.file));
  const lines = [
    "# Placeholder media credits",
    "",
    "All photos and videos in this folder are placeholders for the demo chef. They come from Unsplash and Pexels, and are free for",
    "commercial use under the Unsplash License and the Pexels License. Attribution is not required, but the authors are listed here as a thank you.",
    "Replace them from the dashboard Media Library when the real content is ready.",
    "",
    "- Unsplash License: https://unsplash.com/license",
    "- Pexels License: https://www.pexels.com/license/",
    "",
    "| File | Source | Author | Licence |",
    "| --- | --- | --- | --- |",
    ...rows.map((r) => `| \`${r.file}\` | ${r.source} | ${r.author.replace(/\|/g, "/")} | ${r.licence} |`),
    "",
  ];
  await writeFile(CREDITS_FILE, lines.join("\n"));
}

// ---------------------------------------------------------------------------------------------------------------------

function checkAgainstSeed() {
  if (!existsSync(SEED_FILE)) return [] as string[];
  const seed = JSON.parse(readFileSync(SEED_FILE, "utf8")) as { media?: { key: string; file: string; poster?: string }[] };
  const known = new Set<string>([
    ...IMAGES.map((i) => i.file),
    ...VIDEOS.flatMap((v) => [v.file, v.poster]),
    OG_FILE,
  ]);
  const problems: string[] = [];
  for (const m of seed.media ?? []) {
    if (!known.has(m.file)) problems.push(`${m.key}: no download is set up for ${m.file}`);
    if (m.poster && !known.has(m.poster)) problems.push(`${m.key}: no download is set up for ${m.poster}`);
  }
  return problems;
}

async function step(label: string, work: () => Promise<void>) {
  try {
    await work();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    failures.push(`${label}: ${message}`);
    console.error(`  FAILED ${label}: ${message}`);
  }
}

async function main() {
  console.log(`Placeholder media${FORCE ? " (force: rebuilding everything)" : ""}`);
  const seedProblems = checkAgainstSeed();
  failures.push(...seedProblems);

  const ffmpeg = findFfmpeg();
  if (!ffmpeg) {
    console.warn(
      "  ffmpeg was not found. Set FFMPEG_PATH, put ffmpeg on your PATH, or install it. Videos will be skipped until then.",
    );
  } else {
    console.log(`  ffmpeg: ${ffmpeg}`);
  }

  console.log("Photos");
  // A few downloads at a time keeps it quick without hammering the server.
  const queue = [...IMAGES];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        const current = item;
        await step(current.file, () => buildImage(current));
      }
    }),
  );

  console.log("Videos");
  for (const video of VIDEOS) await step(video.file, () => buildVideo(video, ffmpeg));

  console.log("Share image and credits");
  await step(OG_FILE, buildOgImage);
  await step("CREDITS.md", writeCredits);

  if (failures.length > 0) {
    console.error(`\n${failures.length} problem(s):`);
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  }
  console.log("\nAll placeholder media is in place.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
