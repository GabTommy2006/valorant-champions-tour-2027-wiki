import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ROSTERS_FILE = path.join(ROOT, "src", "data", "rosters2027.json");
const COACH_BIOS_OUT = path.join(ROOT, "src", "data", "coachBios.json");
const PLAYER_SOCIALS_OUT = path.join(ROOT, "src", "data", "playerSocials.json");

const rosters = JSON.parse(fs.readFileSync(ROSTERS_FILE, "utf8"));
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
    if (handle.startsWith("channel/") || handle.startsWith("c/") || handle.startsWith("user/") || handle.startsWith("@")) {
      return `https://www.youtube.com/${handle}`;
    }
    return `https://www.youtube.com/@${handle}`;
  }
  return null;
}

async function fetchPages(items, getTitle) {
  const results = new Map();
  const BATCH = 40;

  for (let i = 0; i < items.length; i += BATCH) {
    const batch = items.slice(i, i + BATCH);
    const titleToItems = new Map();
    const titles = [];

    for (const item of batch) {
      const t = getTitle(item);
      titles.push(t);
      const key = t.toLowerCase().replace(/_/g, " ");
      if (!titleToItems.has(key)) titleToItems.set(key, []);
      titleToItems.get(key).push(item);
    }

    const url = `https://liquipedia.net/valorant/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(
      titles.join("|")
    )}`;
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) {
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
      if (!wt) continue;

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
        const matched = titleToItems.get(c);
        if (matched) {
          for (const item of matched) {
            results.set(item.id, wt);
          }
        }
      }
    }

    if (i + BATCH < items.length) await sleep(2200);
  }
  return results;
}

// 1. Fetch Coach Bios (realName + birthDate)
const coachWikitexts = await fetchPages(rosters.coaches, (c) => c.ign);
const coachBios = {};
let coachWithBirth = 0;

for (const coach of rosters.coaches) {
  const wt = coachWikitexts.get(coach.id);
  if (!wt) continue;
  const romanized = wt.match(/^\|\s*romanized_name\s*=\s*(.+)$/im)?.[1];
  const name = wt.match(/^\|\s*name\s*=\s*(.+)$/im)?.[1];
  const birthRaw = wt.match(/^\|\s*birth_date\s*=\s*(.+)$/im)?.[1];

  const realName = cleanVal(romanized) || cleanVal(name) || "";
  let birthDate = "";
  if (birthRaw) {
    const m = birthRaw.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) {
      birthDate = `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
      coachWithBirth++;
    }
  }
  if (realName || birthDate) {
    coachBios[coach.id] = { realName, birthDate };
  }
}

fs.writeFileSync(COACH_BIOS_OUT, JSON.stringify(coachBios, null, 2), "utf8");
console.log(
  `Coaches: ${Object.keys(coachBios).length}/${rosters.coaches.length} bios (${coachWithBirth} with birthDate) -> ${COACH_BIOS_OUT}`
);

await sleep(2200);

// 2. Fetch Player Socials (X/Twitter, Twitch, YouTube, Instagram)
const playerWikitexts = await fetchPages(
  rosters.players,
  (p) => ALIAS_TITLES[p.id] ?? p.ign
);
const playerSocials = {};

for (const player of rosters.players) {
  const wt = playerWikitexts.get(player.id);
  if (!wt) continue;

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
    playerSocials[player.id] = entry;
  }
}

fs.writeFileSync(PLAYER_SOCIALS_OUT, JSON.stringify(playerSocials, null, 2), "utf8");
console.log(
  `Players with social links: ${Object.keys(playerSocials).length}/${rosters.players.length} -> ${PLAYER_SOCIALS_OUT}`
);
