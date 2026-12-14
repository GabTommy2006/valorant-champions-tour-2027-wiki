import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const HEADERS = {
  "User-Agent": "VCT2027Wiki/1.0 (community fan wiki; contact: local)",
  "Accept-Encoding": "gzip",
};
const VLR_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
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

const TARGETS = [
  { id: "xavi8k", ign: "xavi8k", title: "Xavi8k", isCoach: false },
  { id: "autumn", ign: "autumn", title: "Autumn", isCoach: false },
  { id: "valyn", ign: "valyn", title: "Valyn", isCoach: false },
  { id: "minny", ign: "Minny", title: "Minny", isCoach: false },
  { id: "faded-coach-rrq", ign: "Faded", title: "Faded", isCoach: true },
];

// 1. Liquipedia bios + socials
const url = `https://liquipedia.net/valorant/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(
  TARGETS.map((t) => t.title).join("|")
)}`;
const res = await fetch(url, { headers: HEADERS });
const json = await res.json();

const playerBios = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/playerBios.json"), "utf8"));
const coachBios = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/coachBios.json"), "utf8"));
const playerSocials = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/playerSocials.json"), "utf8"));

for (const page of Object.values(json.query?.pages ?? {})) {
  if (page.missing !== undefined) continue;
  const wt = page.revisions?.[0]?.slots?.main?.["*"] ?? "";
  const tLower = String(page.title ?? "").toLowerCase();
  const target = TARGETS.find((t) => t.title.toLowerCase() === tLower);
  if (!target) continue;

  const romanized = wt.match(/^\|\s*romanized_name\s*=\s*(.+)$/im)?.[1];
  const name = wt.match(/^\|\s*name\s*=\s*(.+)$/im)?.[1];
  const birthRaw = wt.match(/^\|\s*birth_date\s*=\s*(.+)$/im)?.[1];
  const realName = cleanVal(romanized) || cleanVal(name) || "";
  let birthDate = "";
  if (birthRaw) {
    const m = birthRaw.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) birthDate = `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  }

  if (target.isCoach) {
    coachBios[target.id] = { realName, birthDate };
  } else {
    playerBios[target.id] = { realName, birthDate };
    const x = buildSocialUrl("x", wt.match(/^\|\s*twitter\s*=\s*(.+)$/im)?.[1]);
    const twitch = buildSocialUrl("twitch", wt.match(/^\|\s*twitch\s*=\s*(.+)$/im)?.[1]);
    const youtube = buildSocialUrl("youtube", wt.match(/^\|\s*youtube\s*=\s*(.+)$/im)?.[1]);
    const instagram = buildSocialUrl("instagram", wt.match(/^\|\s*instagram\s*=\s*(.+)$/im)?.[1]);
    const entry = {};
    if (x) entry.x = x;
    if (twitch) entry.twitch = twitch;
    if (youtube) entry.youtube = youtube;
    if (instagram) entry.instagram = instagram;
    if (Object.keys(entry).length > 0) playerSocials[target.id] = entry;
  }
  console.log(`Bio ${target.ign}: ${realName} | ${birthDate}`);
}

fs.writeFileSync(path.join(ROOT, "src/data/playerBios.json"), JSON.stringify(playerBios, null, 2), "utf8");
fs.writeFileSync(path.join(ROOT, "src/data/coachBios.json"), JSON.stringify(coachBios, null, 2), "utf8");
fs.writeFileSync(path.join(ROOT, "src/data/playerSocials.json"), JSON.stringify(playerSocials, null, 2), "utf8");

// 2. VLR.gg studio portraits
const vlrIdByIgn = new Map();
for (const rel of [
  "data/kaggle-slim/all_ids/all_players_ids.csv",
  "data/kaggle-slim/vct_2025/ids/players_ids.csv",
  "data/kaggle-slim/vct_2026/ids/players_ids.csv",
]) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  for (const line of fs.readFileSync(full, "utf8").split(/\r?\n/).slice(1).filter(Boolean)) {
    const idx = line.lastIndexOf(",");
    if (idx === -1) continue;
    const n = line.slice(0, idx).replace(/^"|"$/g, "").trim();
    const id = line.slice(idx + 1).trim();
    if (n && /^\d+$/.test(id)) vlrIdByIgn.set(n.toLowerCase(), id);
  }
}

const playerPhotos = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/playerPhotos.json"), "utf8"));
const coachPhotos = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/coachPhotos.json"), "utf8"));

for (const target of TARGETS) {
  const vlrId = vlrIdByIgn.get(target.ign.toLowerCase());
  if (!vlrId) {
    console.log(`No VLR ID for ${target.ign}`);
    continue;
  }
  const r = await fetch(`https://www.vlr.gg/player/${vlrId}`, { headers: VLR_HEADERS });
  if (!r.ok) continue;
  const html = await r.text();
  const m = html.match(/class="wf-avatar mod-player"[\s\S]*?<img[^>]+src="([^"]+)"/i);
  const src = m?.[1];
  if (!src || src.includes("sil.png") || src.includes("/img/base/")) {
    console.log(`No VLR photo for ${target.ign}`);
    continue;
  }
  const imgUrl = src.startsWith("//") ? `https:${src}` : src.startsWith("/") ? `https://www.vlr.gg${src}` : src;
  const ir = await fetch(imgUrl, { headers: VLR_HEADERS });
  if (!ir.ok) continue;
  const buf = Buffer.from(await ir.arrayBuffer());
  if (target.isCoach) {
    fs.writeFileSync(path.join(ROOT, "public/assets/coaches", `${target.id}.png`), buf);
    coachPhotos[target.id] = `/assets/coaches/${target.id}.png`;
  } else {
    fs.writeFileSync(path.join(ROOT, "public/assets/players", `${target.id}.png`), buf);
    playerPhotos[target.id] = `/assets/players/${target.id}.png`;
  }
  console.log(`Downloaded VLR portrait for ${target.ign} (${buf.length} bytes)`);
}

fs.writeFileSync(path.join(ROOT, "src/data/playerPhotos.json"), JSON.stringify(playerPhotos, null, 2), "utf8");
fs.writeFileSync(path.join(ROOT, "src/data/coachPhotos.json"), JSON.stringify(coachPhotos, null, 2), "utf8");
