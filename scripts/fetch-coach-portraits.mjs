import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ROSTERS_FILE = path.join(ROOT, "src", "data", "rosters2027.json");
const OUT_DIR = path.join(ROOT, "public", "assets", "coaches");
const OUT_JSON = path.join(ROOT, "src", "data", "coachPhotos.json");

fs.mkdirSync(OUT_DIR, { recursive: true });

const rosters = JSON.parse(fs.readFileSync(ROSTERS_FILE, "utf8"));
const coaches = rosters.coaches;

// Build VLR ID map from Kaggle CSVs
const vlrIdByIgn = new Map();
for (const rel of [
  "data/kaggle-slim/all_ids/all_players_ids.csv",
  "data/kaggle-slim/vct_2024/ids/players_ids.csv",
  "data/kaggle-slim/vct_2025/ids/players_ids.csv",
  "data/kaggle-slim/vct_2026/ids/players_ids.csv",
]) {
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

const photoMap = {};
let fromVlr = 0;

async function fetchCoachFromVlr(coach) {
  const vlrId = vlrIdByIgn.get(coach.ign.toLowerCase());
  if (!vlrId) return false;
  try {
    const res = await fetch(`https://www.vlr.gg/player/${vlrId}`, { headers: HEADERS });
    if (!res.ok) return false;
    const html = await res.text();
    const m = html.match(/class="wf-avatar mod-player"[\s\S]*?<img[^>]+src="([^"]+)"/i);
    const src = m?.[1];
    if (!src || src.includes("sil.png") || src.includes("/img/base/")) return false;
    const imgUrl = src.startsWith("//") ? `https:${src}` : src.startsWith("/") ? `https://www.vlr.gg${src}` : src;
    const ir = await fetch(imgUrl, { headers: HEADERS });
    if (!ir.ok) return false;
    const buf = Buffer.from(await ir.arrayBuffer());
    if (buf.length < 2000) return false;
    const slug = coach.id;
    fs.writeFileSync(path.join(OUT_DIR, `${slug}.png`), buf);
    photoMap[coach.id] = `/assets/coaches/${slug}.png`;
    fromVlr++;
    return true;
  } catch {
    return false;
  }
}

// Run VLR fetch with concurrency = 4
for (let i = 0; i < coaches.length; i += 4) {
  await Promise.all(coaches.slice(i, i + 4).map(fetchCoachFromVlr));
}

fs.writeFileSync(OUT_JSON, JSON.stringify(photoMap, null, 2), "utf8");
console.log(`Done! Downloaded ${fromVlr}/${coaches.length} coach portraits from VLR.gg -> ${OUT_JSON}`);
