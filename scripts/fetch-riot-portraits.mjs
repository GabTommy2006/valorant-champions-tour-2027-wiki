import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ROSTERS_FILE = path.join(ROOT, "src", "data", "rosters2027.json");
const PHOTOS_JSON = path.join(ROOT, "src", "data", "playerPhotos.json");
const OUT_DIR = path.join(ROOT, "public", "assets", "players");

const API_BASE = "https://esports-api.service.valorantesports.com/persisted/val";
const HEADERS = { "x-api-key": "0TvQnueqKa5mxJntVWt0w4LpLfEkrV1Ta8rQBb9Z" };

const rosters = JSON.parse(fs.readFileSync(ROSTERS_FILE, "utf8"));
const photoMap = JSON.parse(fs.readFileSync(PHOTOS_JSON, "utf8"));
const KEEP_CUSTOM = new Set(["f0rsaken", "tenz", "sato", "lukxo"]);

const playerByIgn = new Map();
for (const p of rosters.players) {
  playerByIgn.set(p.ign.toLowerCase(), p);
}

async function apiGet(endpoint, params = {}) {
  const qs = new URLSearchParams({ hl: "en-US", ...params }).toString();
  const res = await fetch(`${API_BASE}/${endpoint}?${qs}`, { headers: HEADERS });
  if (!res.ok) return null;
  return res.json();
}

// 1. Get major VCT leagues
const leaguesRes = await apiGet("getLeagues", { sport: "val" });
const leagues = (leaguesRes?.data?.leagues ?? []).filter((l) =>
  /champions|masters|vct_pacific|vct_americas|vct_emea|vct_china|pacific|americas|emea|china/i.test(
    l.slug || l.name
  )
);
console.log("Matched Riot VCT leagues:", leagues.length);

// 2. Get recent tournaments (2024-2026) and collect team IDs
const teamIds = new Set();
for (const league of leagues.slice(0, 10)) {
  const tRes = await apiGet("getTournamentsForLeague", { leagueId: league.id });
  const tournaments = (tRes?.data?.leagues?.[0]?.tournaments ?? []).slice(0, 4);
  for (const t of tournaments) {
    const sRes = await apiGet("getStandings", { tournamentId: t.id });
    const stages = sRes?.data?.standings?.[0]?.stages ?? [];
    for (const st of stages) {
      for (const sec of st.sections ?? []) {
        for (const rank of sec.rankings ?? []) {
          for (const team of rank.teams ?? []) {
            if (team.id) teamIds.add(team.id);
          }
        }
      }
    }
  }
}

console.log("Collected Riot team IDs:", teamIds.size);

// 3. Fetch teams and extract official Riot player portrait URLs
const riotPortraits = new Map();
for (const teamId of teamIds) {
  const tRes = await apiGet("getTeams", { id: teamId });
  for (const team of tRes?.data?.teams ?? []) {
    for (const p of team.players ?? []) {
      const ign = (p.summonerName || p.name || "").trim().toLowerCase();
      const img = p.image;
      if (ign && img && !img.includes("placeholder") && !img.includes("default")) {
        riotPortraits.set(ign, img);
      }
    }
  }
}

console.log("Total Riot player portraits found:", riotPortraits.size);

// 4. Download matching official Riot portraits
let updated = 0;
for (const [ign, player] of playerByIgn.entries()) {
  if (KEEP_CUSTOM.has(player.id)) continue;
  const imgUrl = riotPortraits.get(ign);
  if (!imgUrl) continue;

  try {
    const r = await fetch(imgUrl);
    if (!r.ok) continue;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 2000) continue;
    const outFile = `${player.id}.png`;
    fs.writeFileSync(path.join(OUT_DIR, outFile), buf);
    photoMap[player.id] = `/assets/players/${outFile}`;
    updated++;
  } catch {
    // keep existing photo
  }
}

fs.writeFileSync(PHOTOS_JSON, JSON.stringify(photoMap, null, 2), "utf8");
console.log(`Updated ${updated}/${rosters.players.length} players with official Riot Games studio PNGs!`);
