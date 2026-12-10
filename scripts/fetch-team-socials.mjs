import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_FILE = path.join(ROOT, "src", "data", "teamSocials.json");

const TEAM_LIQUIPEDIA_TITLES = [
  { id: "prx", title: "Paper Rex" },
  { id: "geng", title: "Gen.G Esports" },
  { id: "t1", title: "T1" },
  { id: "zeta", title: "ZETA DIVISION" },
  { id: "rrq", title: "Rex Regum Qeon" },
  { id: "fs", title: "FULL SENSE" },
  { id: "gam", title: "GAM Esports" },
  { id: "cr", title: "Crazy Raccoon" },
  { id: "vl", title: "VARREL" },
  { id: "sen", title: "Sentinels" },
  { id: "loud", title: "LOUD" },
  { id: "100t", title: "100 Thieves" },
  { id: "nrg", title: "NRG" },
  { id: "g2", title: "G2 Esports" },
  { id: "kru", title: "KRÜ Esports" },
  { id: "lev", title: "Leviatán" },
  { id: "mibr", title: "MIBR" },
  { id: "2g", title: "2GAME Esports" },
  { id: "srb", title: "Shopify Rebellion" },
  { id: "fnc", title: "Fnatic" },
  { id: "th", title: "Team Heretics" },
  { id: "tl", title: "Team Liquid" },
  { id: "vit", title: "Team Vitality" },
  { id: "kc", title: "Karmine Corp" },
  { id: "m8", title: "Gentle Mates" },
  { id: "bbl", title: "BBL Esports" },
  { id: "fut", title: "FUT Esports" },
  { id: "fcb", title: "Barça eSports" },
  { id: "gs", title: "Galatasaray Esports" },
  { id: "mdr", title: "Mandatory" },
  { id: "mmm", title: "Mix My Miks" },
  { id: "edg", title: "EDward Gaming" },
  { id: "blg", title: "Bilibili Gaming" },
  { id: "te", title: "Trace Esports" },
  { id: "drg", title: "Dragon Ranger Gaming" },
  { id: "jdg", title: "JD Gaming" },
  { id: "ag", title: "All Gamers" },
  { id: "tyl", title: "TYLOO" },
  { id: "xlg", title: "XLG Esports" },
  { id: "wbg", title: "Weibo Gaming" },
  { id: "nova", title: "Nova Esports" },
  { id: "drx", title: "DRX" },
  { id: "fpx", title: "FunPlus Phoenix" },
  { id: "optic", title: "OpTic Gaming" },
];

const HEADERS = {
  "User-Agent": "VCT2027Wiki/1.0 (community fan wiki; contact: local)",
  "Accept-Encoding": "gzip",
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanVal(val) {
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

function buildSocialUrl(platform, raw) {
  const v = cleanVal(raw);
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  const handle = v.replace(/^@/, "").replace(/^\/+/, "");
  if (!handle) return null;
  if (platform === "x") return `https://x.com/${handle}`;
  if (platform === "twitch") return `https://www.twitch.tv/${handle}`;
  if (platform === "instagram") return `https://www.instagram.com/${handle}`;
  if (platform === "youtube") {
    if (
      handle.startsWith("channel/") ||
      handle.startsWith("c/") ||
      handle.startsWith("user/") ||
      handle.startsWith("@")
    ) {
      return `https://www.youtube.com/${handle}`;
    }
    return `https://www.youtube.com/@${handle}`;
  }
  return null;
}

const teamSocials = {};
const BATCH = 40;

for (let i = 0; i < TEAM_LIQUIPEDIA_TITLES.length; i += BATCH) {
  const batch = TEAM_LIQUIPEDIA_TITLES.slice(i, i + BATCH);
  const titleToId = new Map(batch.map((t) => [t.title.toLowerCase(), t.id]));
  const url = `https://liquipedia.net/valorant/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(
    batch.map((t) => t.title).join("|")
  )}`;

  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) continue;
  const json = await res.json();
  const query = json.query ?? {};
  const redirectMap = new Map();
  for (const r of query.redirects ?? []) {
    redirectMap.set(r.to.toLowerCase(), r.from.toLowerCase());
  }

  for (const page of Object.values(query.pages ?? {})) {
    if (page.missing !== undefined) continue;
    const wt = page.revisions?.[0]?.slots?.main?.["*"] ?? "";
    const tLower = String(page.title ?? "").toLowerCase();
    const id = titleToId.get(tLower) ?? titleToId.get(redirectMap.get(tLower) ?? "");
    if (!id) continue;

    const x = buildSocialUrl("x", wt.match(/^\|\s*twitter\s*=\s*(.+)$/im)?.[1]);
    const twitch = buildSocialUrl("twitch", wt.match(/^\|\s*twitch\s*=\s*(.+)$/im)?.[1]);
    const youtube = buildSocialUrl("youtube", wt.match(/^\|\s*youtube\s*=\s*(.+)$/im)?.[1]);
    const instagram = buildSocialUrl("instagram", wt.match(/^\|\s*instagram\s*=\s*(.+)$/im)?.[1]);

    const entry = {};
    if (x) entry.x = x;
    if (twitch) entry.twitch = twitch;
    if (youtube) entry.youtube = youtube;
    if (instagram) entry.instagram = instagram;

    if (Object.keys(entry).length > 0) {
      teamSocials[id] = entry;
    }
  }

  if (i + BATCH < TEAM_LIQUIPEDIA_TITLES.length) await sleep(2200);
}

fs.writeFileSync(OUT_FILE, JSON.stringify(teamSocials, null, 2), "utf8");
console.log(
  `Saved social links for ${Object.keys(teamSocials).length}/${TEAM_LIQUIPEDIA_TITLES.length} teams -> ${OUT_FILE}`
);
