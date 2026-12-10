import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ROSTERS_FILE = path.join(ROOT, "src", "data", "rosters2027.json");
const PHOTOS_JSON = path.join(ROOT, "src", "data", "playerPhotos.json");
const OUT_DIR = path.join(ROOT, "public", "assets", "players");

const rosters = JSON.parse(fs.readFileSync(ROSTERS_FILE, "utf8"));
const photoMap = JSON.parse(fs.readFileSync(PHOTOS_JSON, "utf8"));
const KEEP_CUSTOM = new Set(["f0rsaken", "tenz", "sato", "lukxo"]);

// Build VLR player ID map from Kaggle CSVs (prefer newer years)
const vlrIdByIgn = new Map();
const idFiles = [
  "data/kaggle-slim/all_ids/all_players_ids.csv",
  "data/kaggle-slim/vct_2024/ids/players_ids.csv",
  "data/kaggle-slim/vct_2025/ids/players_ids.csv",
  "data/kaggle-slim/vct_2026/ids/players_ids.csv",
];

for (const rel of idFiles) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const lines = fs.readFileSync(full, "utf8").split(/\r?\n/).slice(1).filter(Boolean);
  for (const line of lines) {
    const idx = line.lastIndexOf(",");
    if (idx === -1) continue;
    const name = line.slice(0, idx).replace(/^"|"$/g, "").trim();
    const id = line.slice(idx + 1).trim();
    if (name && /^\d+$/.test(id)) {
      vlrIdByIgn.set(name.toLowerCase(), id);
    }
  }
}

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};

const targets = rosters.players
  .filter((p) => !KEEP_CUSTOM.has(p.id))
  .map((p) => ({ player: p, vlrId: vlrIdByIgn.get(p.ign.toLowerCase()) }))
  .filter((t) => Boolean(t.vlrId));

console.log(`Found VLR IDs for ${targets.length}/${rosters.players.length} players`);

let updated = 0;
let noPhotoOnVlr = 0;
let errors = 0;

async function processOne({ player, vlrId }) {
  try {
    const res = await fetch(`https://www.vlr.gg/player/${vlrId}`, { headers: HEADERS });
    if (!res.ok) {
      errors++;
      return;
    }
    const html = await res.text();
    // Look for player avatar img inside wf-avatar mod-player
    const avatarBlock = html.match(/class="wf-avatar mod-player"[\s\S]*?<img[^>]+src="([^"]+)"/i);
    const src = avatarBlock?.[1];
    if (!src || src.includes("sil.png") || src.includes("/img/base/")) {
      noPhotoOnVlr++;
      return;
    }
    const imgUrl = src.startsWith("//") ? `https:${src}` : src.startsWith("/") ? `https://www.vlr.gg${src}` : src;
    const imgRes = await fetch(imgUrl, { headers: HEADERS });
    if (!imgRes.ok) {
      errors++;
      return;
    }
    const buf = Buffer.from(await imgRes.arrayBuffer());
    if (buf.length < 2000) {
      noPhotoOnVlr++;
      return;
    }
    const outFile = `${player.id}.png`;
    fs.writeFileSync(path.join(OUT_DIR, outFile), buf);
    photoMap[player.id] = `/assets/players/${outFile}`;
    updated++;
  } catch {
    errors++;
  }
}

// Run with concurrency = 4
const CONCURRENCY = 4;
for (let i = 0; i < targets.length; i += CONCURRENCY) {
  const chunk = targets.slice(i, i + CONCURRENCY);
  await Promise.all(chunk.map(processOne));
  if ((i + CONCURRENCY) % 24 === 0) {
    console.log(`Progress: ${Math.min(i + CONCURRENCY, targets.length)}/${targets.length} (updated: ${updated})`);
  }
}

fs.writeFileSync(PHOTOS_JSON, JSON.stringify(photoMap, null, 2), "utf8");
console.log(`Done! Updated from VLR.gg: ${updated}, Silhouette/No photo on VLR: ${noPhotoOnVlr}, Errors: ${errors}`);
