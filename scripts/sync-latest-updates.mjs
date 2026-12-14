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

// 0. Download bg.svg flag
const bgRes = await fetch("https://flagcdn.com/bg.svg");
if (bgRes.ok) {
  fs.writeFileSync(path.join(ROOT, "public/assets/flags/bg.svg"), Buffer.from(await bgRes.arrayBuffer()));
  console.log("Downloaded bg.svg");
}

// 1. Fetch logos & socials for QT DIG∞ and Xipto Esports
const newTeams = [
  { id: "qtdig", title: "QT DIG∞" },
  { id: "xipto", title: "Xipto Esports" },
];
const tRes = await fetch(
  `https://liquipedia.net/valorant/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(
    newTeams.map((t) => t.title).join("|")
  )}`,
  { headers: HEADERS }
);
const tJson = await tRes.json();
const teamSocials = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/teamSocials.json"), "utf8"));
const teamLogoFiles = new Map();

for (const page of Object.values(tJson.query?.pages ?? {})) {
  if (page.missing !== undefined) continue;
  const wt = page.revisions?.[0]?.slots?.main?.["*"] ?? "";
  const tLower = String(page.title ?? "").toLowerCase();
  const team = newTeams.find((t) => t.title.toLowerCase() === tLower);
  if (!team) continue;

  const imgDark = wt.match(/^\|\s*imagedark\s*=\s*(.+)$/im)?.[1]?.trim();
  const imgLight = wt.match(/^\|\s*image\s*=\s*(.+)$/im)?.[1]?.trim();
  const file = (imgDark || imgLight || "").replace(/^File:/i, "").trim();
  if (file) teamLogoFiles.set(team.id, file);

  const entry = {};
  const x = buildSocialUrl("x", wt.match(/^\|\s*twitter\s*=\s*(.+)$/im)?.[1]);
  const twitch = buildSocialUrl("twitch", wt.match(/^\|\s*twitch\s*=\s*(.+)$/im)?.[1]);
  const youtube = buildSocialUrl("youtube", wt.match(/^\|\s*youtube\s*=\s*(.+)$/im)?.[1]);
  const instagram = buildSocialUrl("instagram", wt.match(/^\|\s*instagram\s*=\s*(.+)$/im)?.[1]);
  if (x) entry.x = x;
  if (twitch) entry.twitch = twitch;
  if (youtube) entry.youtube = youtube;
  if (instagram) entry.instagram = instagram;
  if (Object.keys(entry).length > 0) teamSocials[team.id] = entry;
}
fs.writeFileSync(path.join(ROOT, "src/data/teamSocials.json"), JSON.stringify(teamSocials, null, 2), "utf8");

if (teamLogoFiles.size > 0) {
  const iRes = await fetch(
    `https://liquipedia.net/valorant/api.php?action=query&prop=imageinfo&iiprop=url&format=json&titles=${encodeURIComponent(
      [...teamLogoFiles.values()].map((f) => `File:${f}`).join("|")
    )}`,
    { headers: HEADERS }
  );
  const iJson = await iRes.json();
  for (const page of Object.values(iJson.query?.pages ?? {})) {
    const u = page.imageinfo?.[0]?.url;
    if (!u) continue;
    const fn = String(page.title ?? "").replace(/^File:/i, "").replace(/\s+/g, "_");
    const r = await fetch(u, { headers: HEADERS });
    if (r.ok) {
      fs.writeFileSync(path.join(ROOT, "public/assets/teams", fn), Buffer.from(await r.arrayBuffer()));
      console.log("Downloaded team logo:", fn);
    }
  }
}

// 2. Fetch bios + socials for 11 new players + 7 new coaches
const PEOPLE = [
  { id: "misaya", ign: "Misaya", title: "Misaya", isCoach: false },
  { id: "kippei", ign: "Kippei", title: "Kippei", isCoach: false },
  { id: "yuran", ign: "Yuran", title: "Yuran", isCoach: false },
  { id: "meteor", ign: "Meteor", title: "Meteor", isCoach: false },
  { id: "tenten", ign: "TenTen", title: "TenTen", isCoach: false },
  { id: "canady", ign: "Canady", title: "Canady", isCoach: false },
  { id: "alert", ign: "aLerT", title: "aLerT", isCoach: false },
  { id: "doffy", ign: "doffy", title: "Doffy", isCoach: false },
  { id: "endoistzin", ign: "endoistzin", title: "Endoistzin", isCoach: false },
  { id: "surf", ign: "Surf", title: "Surf", isCoach: false },
  { id: "f4ngeer", ign: "f4ngeer", title: "f4ngeer", isCoach: false },
  { id: "pho-coach-rrq", ign: "pho", title: "Pho", isCoach: true },
  { id: "relife-coach-qtdig", ign: "Relife", title: "Relife", isCoach: true },
  { id: "asi-coach-xipto", ign: "ASI", title: "ASI", isCoach: true },
  { id: "poomonelove-coach-xipto", ign: "PoomOneLove", title: "PoomOneLove", isCoach: true },
  { id: "itopata-coach-blg", ign: "itopata", title: "Itopata", isCoach: true },
  { id: "fayde-coach-ag", ign: "Fayde", title: "Fayde", isCoach: true },
  { id: "mitch-coach-nrg", ign: "mitch", title: "Mitch", isCoach: true },
];

const pRes = await fetch(
  `https://liquipedia.net/valorant/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(
    PEOPLE.map((p) => p.title).join("|")
  )}`,
  { headers: HEADERS }
);
const pJson = await pRes.json();

const playerBios = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/playerBios.json"), "utf8"));
const coachBios = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/coachBios.json"), "utf8"));
const playerSocials = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/playerSocials.json"), "utf8"));

const redirectMap = new Map();
for (const r of pJson.query?.redirects ?? []) {
  redirectMap.set(r.to.toLowerCase(), r.from.toLowerCase());
}

for (const page of Object.values(pJson.query?.pages ?? {})) {
  if (page.missing !== undefined) continue;
  const wt = page.revisions?.[0]?.slots?.main?.["*"] ?? "";
  const tLower = String(page.title ?? "").toLowerCase();
  const fromLower = redirectMap.get(tLower);
  const person = PEOPLE.find(
    (p) => p.title.toLowerCase() === tLower || (fromLower && p.title.toLowerCase() === fromLower)
  );
  if (!person) continue;

  const romanized = wt.match(/^\|\s*romanized_name\s*=\s*(.+)$/im)?.[1];
  const name = wt.match(/^\|\s*name\s*=\s*(.+)$/im)?.[1];
  const birthRaw = wt.match(/^\|\s*birth_date\s*=\s*(.+)$/im)?.[1];
  const realName = cleanVal(romanized) || cleanVal(name) || "";
  let birthDate = "";
  if (birthRaw) {
    const m = birthRaw.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) birthDate = `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  }

  if (person.isCoach) {
    coachBios[person.id] = { realName, birthDate };
  } else {
    playerBios[person.id] = { realName, birthDate };
    const x = buildSocialUrl("x", wt.match(/^\|\s*twitter\s*=\s*(.+)$/im)?.[1]);
    const twitch = buildSocialUrl("twitch", wt.match(/^\|\s*twitch\s*=\s*(.+)$/im)?.[1]);
    const youtube = buildSocialUrl("youtube", wt.match(/^\|\s*youtube\s*=\s*(.+)$/im)?.[1]);
    const instagram = buildSocialUrl("instagram", wt.match(/^\|\s*instagram\s*=\s*(.+)$/im)?.[1]);
    const entry = {};
    if (x) entry.x = x;
    if (twitch) entry.twitch = twitch;
    if (youtube) entry.youtube = youtube;
    if (instagram) entry.instagram = instagram;
    if (Object.keys(entry).length > 0) playerSocials[person.id] = entry;
  }
}

fs.writeFileSync(path.join(ROOT, "src/data/playerBios.json"), JSON.stringify(playerBios, null, 2), "utf8");
fs.writeFileSync(path.join(ROOT, "src/data/coachBios.json"), JSON.stringify(coachBios, null, 2), "utf8");
fs.writeFileSync(path.join(ROOT, "src/data/playerSocials.json"), JSON.stringify(playerSocials, null, 2), "utf8");

// 3. Fetch VLR.gg studio portraits for all 18 people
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
let vlrCount = 0;

for (const person of PEOPLE) {
  const vlrId = vlrIdByIgn.get(person.ign.toLowerCase());
  if (!vlrId) continue;
  try {
    const r = await fetch(`https://www.vlr.gg/player/${vlrId}`, { headers: VLR_HEADERS });
    if (!r.ok) continue;
    const html = await r.text();
    const m = html.match(/class="wf-avatar mod-player"[\s\S]*?<img[^>]+src="([^"]+)"/i);
    const src = m?.[1];
    if (!src || src.includes("sil.png") || src.includes("/img/base/")) continue;
    const imgUrl = src.startsWith("//") ? `https:${src}` : src.startsWith("/") ? `https://www.vlr.gg${src}` : src;
    const ir = await fetch(imgUrl, { headers: VLR_HEADERS });
    if (!ir.ok) continue;
    const buf = Buffer.from(await ir.arrayBuffer());
    if (buf.length < 2000) continue;
    if (person.isCoach) {
      fs.writeFileSync(path.join(ROOT, "public/assets/coaches", `${person.id}.png`), buf);
      coachPhotos[person.id] = `/assets/coaches/${person.id}.png`;
    } else {
      fs.writeFileSync(path.join(ROOT, "public/assets/players", `${person.id}.png`), buf);
      playerPhotos[person.id] = `/assets/players/${person.id}.png`;
    }
    vlrCount++;
  } catch {}
}

fs.writeFileSync(path.join(ROOT, "src/data/playerPhotos.json"), JSON.stringify(playerPhotos, null, 2), "utf8");
fs.writeFileSync(path.join(ROOT, "src/data/coachPhotos.json"), JSON.stringify(coachPhotos, null, 2), "utf8");
console.log(`Synced 18 new members! VLR portraits downloaded: ${vlrCount}/18`);
