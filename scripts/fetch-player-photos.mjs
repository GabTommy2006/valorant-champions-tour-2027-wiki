import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ROSTERS_FILE = path.join(ROOT, "src", "data", "rosters2027.json");
const OUT_DIR = path.join(ROOT, "public", "assets", "players");
const OUT_JSON = path.join(ROOT, "src", "data", "playerPhotos.json");

fs.mkdirSync(OUT_DIR, { recursive: true });

const rosters = JSON.parse(fs.readFileSync(ROSTERS_FILE, "utf8"));
const players = rosters.players;

const HEADERS = {
  "User-Agent": "VCT2027Wiki/1.0 (community fan wiki; contact: local)",
  "Accept-Encoding": "gzip",
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ALIAS_TITLES = {
  stax: "Stax",
  ash: "Ash_(Korean_player)",
  lewn: "LewN",
  monsterr: "MONSTEERR",
  huynmin: "HYUNMIN",
  neon: "Neon_(Argentine_player)",
};

const playerToFile = new Map();
const BATCH_SIZE = 40;

// Step 1: Fetch |image= from Liquipedia Infoboxes
for (let i = 0; i < players.length; i += BATCH_SIZE) {
  const batch = players.slice(i, i + BATCH_SIZE);
  const titleToPlayers = new Map();
  const titles = [];

  for (const p of batch) {
    const t = ALIAS_TITLES[p.id] ?? p.ign;
    titles.push(t);
    const key = t.toLowerCase().replace(/_/g, " ");
    if (!titleToPlayers.has(key)) titleToPlayers.set(key, []);
    titleToPlayers.get(key).push(p);
  }

  const url = `https://liquipedia.net/valorant/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(
    titles.join("|")
  )}`;

  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    console.error(`Batch ${i} failed: HTTP ${res.status}`);
    await sleep(3000);
    continue;
  }

  const json = await res.json();
  const query = json.query ?? {};
  const normalizedMap = new Map();
  for (const n of query.normalized ?? []) {
    normalizedMap.set(n.to.toLowerCase(), n.from.toLowerCase());
  }
  const redirectMap = new Map();
  for (const r of query.redirects ?? []) {
    redirectMap.set(r.to.toLowerCase(), r.from.toLowerCase());
  }

  for (const page of Object.values(query.pages ?? {})) {
    if (page.missing !== undefined) continue;
    const wt = page.revisions?.[0]?.slots?.main?.["*"] ?? "";
    const imgMatch = wt.match(/^\|\s*image\s*=\s*(.+)$/im)?.[1]?.trim();
    if (!imgMatch) continue;
    const file = imgMatch
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/^File:/i, "")
      .trim();
    if (!file || file.startsWith("|") || file.includes("=")) continue;

    const candidates = new Set();
    const tLower = String(page.title ?? "").toLowerCase();
    candidates.add(tLower);
    if (redirectMap.has(tLower)) {
      const fromR = redirectMap.get(tLower);
      candidates.add(fromR);
      if (normalizedMap.has(fromR)) candidates.add(normalizedMap.get(fromR));
    }
    if (normalizedMap.has(tLower)) {
      candidates.add(normalizedMap.get(tLower));
    }

    for (const c of candidates) {
      const matched = titleToPlayers.get(c);
      if (matched) {
        for (const p of matched) {
          playerToFile.set(p.id, file);
        }
      }
    }
  }

  if (i + BATCH_SIZE < players.length) await sleep(2200);
}

console.log(`Found ${playerToFile.size}/${players.length} player image filenames`);

// Step 2: Resolve thumbnail URLs (400px wide) in batches of 40
const uniqueFiles = [...new Set(playerToFile.values())];
const fileToUrl = new Map();

for (let i = 0; i < uniqueFiles.length; i += BATCH_SIZE) {
  const batch = uniqueFiles.slice(i, i + BATCH_SIZE);
  const url = `https://liquipedia.net/valorant/api.php?action=query&prop=imageinfo&iiprop=url&iiurlwidth=400&format=json&titles=${encodeURIComponent(
    batch.map((f) => `File:${f}`).join("|")
  )}`;

  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    await sleep(3000);
    continue;
  }
  const json = await res.json();
  for (const page of Object.values(json.query?.pages ?? {})) {
    const info = page.imageinfo?.[0];
    const imgUrl = info?.thumburl || info?.url;
    const title = String(page.title ?? "").replace(/^File:/i, "");
    if (imgUrl && title) {
      fileToUrl.set(title.toLowerCase(), imgUrl);
      fileToUrl.set(title.replace(/\s+/g, "_").toLowerCase(), imgUrl);
    }
  }
  if (i + BATCH_SIZE < uniqueFiles.length) await sleep(2200);
}

// Step 3: Download images locally
const photoMap = {};
let downloadedCount = 0;

for (const [playerId, file] of playerToFile.entries()) {
  const imgUrl =
    fileToUrl.get(file.toLowerCase()) ??
    fileToUrl.get(file.replace(/_/g, " ").toLowerCase());
  if (!imgUrl) continue;

  const extMatch = file.match(/\.(png|jpg|jpeg|webp)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
  const localFile = `${playerId}.${ext}`;
  const outPath = path.join(OUT_DIR, localFile);

  if (!fs.existsSync(outPath)) {
    try {
      const r = await fetch(imgUrl, { headers: HEADERS });
      if (r.ok) {
        fs.writeFileSync(outPath, Buffer.from(await r.arrayBuffer()));
        downloadedCount++;
      } else {
        continue;
      }
    } catch {
      continue;
    }
    await sleep(150);
  }
  photoMap[playerId] = `/assets/players/${localFile}`;
}

fs.writeFileSync(OUT_JSON, JSON.stringify(photoMap, null, 2), "utf8");
console.log(
  `Saved ${Object.keys(photoMap).length}/${players.length} player photos (newly downloaded: ${downloadedCount}) -> ${OUT_JSON}`
);
