import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "assets", "teams");

const LEGACY_TEAMS = [
  { key: "drx", title: "DRX" },
  { key: "fpx", title: "FunPlus Phoenix" },
  { key: "giantx", title: "GIANTX" },
  { key: "wolves", title: "Wolves Esports" },
  { key: "dfm", title: "DetonatioN FocusMe" },
  { key: "ge", title: "Global Esports" },
  { key: "talon", title: "Talon Esports" },
  { key: "navi", title: "Natus Vincere" },
  { key: "c9", title: "Cloud9" },
  { key: "eg", title: "Evil Geniuses" },
  { key: "furia", title: "FURIA Esports" },
  { key: "koi", title: "KOI" },
  { key: "ts", title: "Team Secret" },
  { key: "ns", title: "Nongshim RedForce" },
  { key: "optic", title: "OpTic Gaming" },
  { key: "gambit", title: "Gambit Esports" },
  { key: "tec", title: "Titan Esports Club" },
  { key: "boom", title: "BOOM Esports" },
  { key: "m80", title: "M80" },
  { key: "apeks", title: "Apeks" },
  { key: "acend", title: "Acend" },
  { key: "bleed", title: "BLEED Esports" },
  { key: "xset", title: "XSET" },
  { key: "enterprise", title: "Enterprise Esports" },
  { key: "joblife", title: "Joblife" },
  { key: "fireflux", title: "Fire Flux Esports" },
  { key: "vikings", title: "Team Vikings" },
  { key: "ef", title: "Eternal Fire" },
  { key: "guard", title: "The Guard" },
  { key: "sharks", title: "Sharks Esports" },
  { key: "fluxo", title: "Fluxo" },
  { key: "ulf", title: "ULF Esports" },
  { key: "onside", title: "ONSIDE GAMING" },
];

const HEADERS = {
  "User-Agent": "VCT2027Wiki/1.0 (community fan wiki; contact: local)",
  "Accept-Encoding": "gzip",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Step 1: Query team infoboxes in 1 batch (33 titles < 50 limit!)
const titlesParam = LEGACY_TEAMS.map((t) => t.title).join("|");
const pageUrl = `https://liquipedia.net/valorant/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(
  titlesParam
)}`;

const res = await fetch(pageUrl, { headers: HEADERS });
if (!res.ok) throw new Error(`API failed: ${res.status}`);
const data = await res.json();
const query = data.query ?? {};

const redirectFrom = new Map();
for (const r of query.redirects ?? []) {
  redirectFrom.set(r.to.toLowerCase(), r.from.toLowerCase());
}
const titleToKey = new Map(LEGACY_TEAMS.map((t) => [t.title.toLowerCase(), t.key]));

const keyToFile = new Map();
for (const page of Object.values(query.pages ?? {})) {
  if (page.missing !== undefined) continue;
  const wt = page.revisions?.[0]?.slots?.main?.["*"] ?? "";
  const imgDark = wt.match(/^\|\s*imagedark\s*=\s*(.+)$/im)?.[1]?.trim();
  const imgLight = wt.match(/^\|\s*image\s*=\s*(.+)$/im)?.[1]?.trim();
  const file = (imgDark || imgLight || "").replace(/^File:/i, "").trim();
  if (!file) continue;

  const tLower = String(page.title ?? "").toLowerCase();
  const key = titleToKey.get(tLower) ?? titleToKey.get(redirectFrom.get(tLower) ?? "");
  if (key) keyToFile.set(key, file);
}

console.log(`Found ${keyToFile.size}/${LEGACY_TEAMS.length} logo filenames from Liquipedia`);

await sleep(2500);

// Step 2: Resolve direct image URLs in 1 batch
const fileTitles = [...new Set(keyToFile.values())].map((f) => `File:${f}`).join("|");
const imgApiUrl = `https://liquipedia.net/valorant/api.php?action=query&prop=imageinfo&iiprop=url&format=json&titles=${encodeURIComponent(
  fileTitles
)}`;
const imgRes = await fetch(imgApiUrl, { headers: HEADERS });
if (!imgRes.ok) throw new Error(`ImageInfo API failed: ${imgRes.status}`);
const imgData = await imgRes.json();

const fileToUrl = new Map();
for (const page of Object.values(imgData.query?.pages ?? {})) {
  const url = page.imageinfo?.[0]?.url;
  const title = String(page.title ?? "").replace(/^File:/i, "");
  if (url && title) {
    fileToUrl.set(title.toLowerCase(), { url, filename: title.replace(/\s+/g, "_") });
  }
}

// Step 3: Download images
const downloaded = {};
for (const [key, rawFile] of keyToFile.entries()) {
  const info =
    fileToUrl.get(rawFile.toLowerCase()) ??
    fileToUrl.get(rawFile.replace(/_/g, " ").toLowerCase());
  if (!info) continue;

  const outPath = path.join(OUT_DIR, info.filename);
  if (!fs.existsSync(outPath)) {
    const r = await fetch(info.url, { headers: HEADERS });
    if (r.ok) {
      const buf = Buffer.from(await r.arrayBuffer());
      fs.writeFileSync(outPath, buf);
    } else {
      console.error(`Failed download ${key}: HTTP ${r.status}`);
      continue;
    }
    await sleep(300);
  }
  downloaded[key] = `/assets/teams/${info.filename}`;
}

console.log("Downloaded logos:", Object.keys(downloaded).length);
console.log(JSON.stringify(downloaded, null, 2));
