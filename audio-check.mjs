import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
const ok = JSON.parse(fs.readFileSync("approved.json", "utf8"));
const paths = new Set(
  fs
    .readFileSync("studio/rekaman.csv", "utf8")
    .match(/Ustadz(?:ah)?\/[a-z0-9-]+\.mp3/g),
);
if (paths.size !== 1696 || !Array.isArray(ok) || new Set(ok).size !== ok.length)
  throw Error("Periksa daftar rekaman");
const seen = new Set();
for (const p of ok) {
  if (!paths.has(p)) throw Error("Nama tidak dikenal " + p);
  const file = "public/audio/" + p;
  const digest = createHash("sha256")
    .update(fs.readFileSync(file))
    .digest("hex");
  if (seen.has(digest)) throw Error("Audio identik " + file);
  seen.add(digest);
  const r = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration,format_name",
      "-of",
      "json",
      file,
    ],
    { encoding: "utf8" },
  );
  if (r.status !== 0) throw Error("Perlu ffprobe dan MP3 valid " + file);
  const { format } = JSON.parse(r.stdout);
  if (
    format.format_name !== "mp3" ||
    !(+format.duration >= 0.2 && +format.duration <= 15)
  )
    throw Error("Cek format/durasi " + file);
}
if (fs.existsSync("public/audio"))
  for (const f of fs.readdirSync("public/audio", { recursive: true })) {
    if (
      fs.statSync("public/audio/" + f).isFile() &&
      !ok.includes(f.replaceAll("\\", "/"))
    )
      throw Error("Klip belum disetujui " + f);
  }
console.log("Audio disetujui", ok.length, "/", paths.size);
