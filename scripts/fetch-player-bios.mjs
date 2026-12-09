import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ROSTERS_FILE = path.join(ROOT, "src", "data", "rosters2027.json");
const OUT_FILE = path.join(ROOT, "src", "data", "playerBios.json");

const rosters = JSON.parse(fs.readFileSync(ROSTERS_FILE, "utf8"));
const players = rosters.players;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanWikiValue(val) {
  if (!val) return "";
  const cleaned = val
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "")
    .replace(/<ref[^>]*\/>/g, "")
    .replace(/\[\[([^|\]]+\|)?([^\]]+)\]\]/g, "$2")
    .replace(/\{\{[^}]+\}\}/g, "")
    .trim();
  if (!cleaned || cleaned.startsWith("|") || cleaned.includes("=")) return "";
  return cleaned;
}

function extractBioFromWikitext(wikitext) {
  if (!wikitext) return null;
  const romanized = wikitext.match(/^\|\s*romanized_name\s*=\s*(.+)$/im)?.[1];
  const name = wikitext.match(/^\|\s*name\s*=\s*(.+)$/im)?.[1];
  const birthRaw = wikitext.match(/^\|\s*birth_date\s*=\s*(.+)$/im)?.[1];

  const realName = cleanWikiValue(romanized) || cleanWikiValue(name) || "";
  let birthDate = "";
  if (birthRaw) {
    const m = birthRaw.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) {
      birthDate = `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
    }
  }

  if (!realName && !birthDate) return null;
  return { realName, birthDate };
}

const bios = {};
const BATCH_SIZE = 40;

for (let i = 0; i < players.length; i += BATCH_SIZE) {
  const batch = players.slice(i, i + BATCH_SIZE);
  const titleToPlayers = new Map();
  for (const p of batch) {
    const key = p.ign.toLowerCase();
    if (!titleToPlayers.has(key)) titleToPlayers.set(key, []);
    titleToPlayers.get(key).push(p);
  }

  const titles = batch.map((p) => p.ign).join("|");
  const url = `https://liquipedia.net/valorant/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(
    titles
  )}`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "VCT2027Wiki/1.0 (community fan wiki; contact: local)",
      "Accept-Encoding": "gzip",
    },
  });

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
    const wikitext = page.revisions?.[0]?.slots?.main?.["*"] ?? "";
    const bio = extractBioFromWikitext(wikitext);
    if (!bio) continue;

    // Trace back to original player IGN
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
          bios[p.id] = bio;
        }
      }
    }
  }

  console.log(
    `Processed batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(
      players.length / BATCH_SIZE
    )} -> total bios found: ${Object.keys(bios).length}`
  );

  if (i + BATCH_SIZE < players.length) {
    await sleep(2500);
  }
}

fs.writeFileSync(OUT_FILE, JSON.stringify(bios, null, 2), "utf8");
console.log(
  `Saved ${Object.keys(bios).length}/${players.length} player bios -> ${OUT_FILE}`
);
