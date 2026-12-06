import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "raw-photos");
const OUT_DIR = path.join(ROOT, "public", "campus-photos");
const SUPPORTED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".heic", ".bmp"]);

fs.mkdirSync(RAW_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const files = fs
  .readdirSync(RAW_DIR, { withFileTypes: true })
  .filter((d) => d.isFile() && SUPPORTED_EXTS.has(path.extname(d.name).toLowerCase()))
  .map((d) => d.name);

if (files.length === 0) {
  console.log("No raw photos found in raw-photos/.");
  console.log("Drop phone photos named <slug>.jpg (see public/campus-photos/PHOTO_MAP.txt) and re-run.");
  process.exit(0);
}

let converted = 0;
for (const file of files) {
  const inputPath = path.join(RAW_DIR, file);
  const baseName = path.basename(file, path.extname(file));
  const outputPath = path.join(OUT_DIR, `${baseName}.webp`);

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      inputPath,
      "-vf",
      "scale='min(800,iw)':-2",
      "-c:v",
      "libwebp",
      "-quality",
      "75",
      "-compression_level",
      "6",
      outputPath,
    ],
    { stdio: "ignore" }
  );

  const kb = (fs.statSync(outputPath).size / 1024).toFixed(1);
  console.log(`✓ ${file} -> public/campus-photos/${baseName}.webp (${kb} KB)`);
  converted++;
}

console.log(`Done: compressed ${converted} photo(s) into public/campus-photos/.`);
