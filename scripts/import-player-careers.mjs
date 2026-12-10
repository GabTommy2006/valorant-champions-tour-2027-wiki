import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";

const ROOT = process.cwd();
const KAGGLE_DIR = path.join(ROOT, "data", "kaggle-slim");
const ROSTERS_FILE = path.join(ROOT, "src", "data", "rosters2027.json");
const HISTORY_FILE = path.join(ROOT, "src", "data", "vctHistory2021_2026.json");
const OUT_FILE = path.join(ROOT, "src", "data", "playerCareers2021_2026.json");

const rosters = JSON.parse(fs.readFileSync(ROSTERS_FILE, "utf8"));
const history = JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"));

// Map official event (year + tournament lowercase) -> event object
const officialEventsByKey = new Map();
for (const ev of history.events) {
  officialEventsByKey.set(`${ev.year}::${ev.name.toLowerCase()}`, ev);
}

// Map (eventId::teamId) and (eventId::rawTeamName) -> participation placement
const teamEventPlacement = new Map();
for (const p of history.participations) {
  teamEventPlacement.set(`${p.eventId}::${p.teamId}`, {
    placementRank: p.placementRank,
    placementLabel: p.placementLabel,
  });
}
const rawTeamEventPlacement = history.allTeamPlacements ?? {};

// Map lowercase player IGN -> player object from rosters2027.json
const playersByIgn = new Map();
for (const p of rosters.players) {
  playersByIgn.set(p.ign.toLowerCase(), p);
}

const TEAM_NAME_MAP = new Map([
  ["paper rex", "prx"],
  ["prx", "prx"],
  ["gen.g", "geng"],
  ["gen.g esports", "geng"],
  ["gen", "geng"],
  ["t1", "t1"],
  ["zeta division", "zeta"],
  ["zeta", "zeta"],
  ["rex regum qeon", "rrq"],
  ["rrq", "rrq"],
  ["full sense", "fs"],
  ["fs", "fs"],
  ["gam esports", "gam"],
  ["crazy raccoon", "cr"],
  ["cr", "cr"],
  ["varrel", "vl"],
  ["sentinels", "sen"],
  ["sen", "sen"],
  ["loud", "loud"],
  ["100 thieves", "100t"],
  ["100t", "100t"],
  ["nrg", "nrg"],
  ["nrg esports", "nrg"],
  ["mega minors", "nrg"],
  ["g2 esports", "g2"],
  ["g2", "g2"],
  ["krü esports", "kru"],
  ["kru esports", "kru"],
  ["krü", "kru"],
  ["kru", "kru"],
  ["leviatán", "lev"],
  ["leviatan", "lev"],
  ["lev", "lev"],
  ["mibr", "mibr"],
  ["2game esports", "2g"],
  ["2g", "2g"],
  ["shopify rebellion", "srb"],
  ["shopify rebellion black", "srb"],
  ["nova esports", "nova"],
  ["fnatic", "fnc"],
  ["fnc", "fnc"],
  ["team heretics", "th"],
  ["th", "th"],
  ["team liquid", "tl"],
  ["tl", "tl"],
  ["team vitality", "vit"],
  ["vit", "vit"],
  ["karmine corp", "kc"],
  ["kc", "kc"],
  ["gentle mates", "m8"],
  ["m8", "m8"],
  ["bbl esports", "bbl"],
  ["bbl", "bbl"],
  ["fut esports", "fut"],
  ["futbolist", "fut"],
  ["fut", "fut"],
  ["barça esports", "fcb"],
  ["barca esports", "fcb"],
  ["galatasaray esports", "gs"],
  ["mandatory", "mdr"],
  ["mix my miks", "mmm"],
  ["edward gaming", "edg"],
  ["edg", "edg"],
  ["bilibili gaming", "blg"],
  ["blg", "blg"],
  ["trace esports", "te"],
  ["te", "te"],
  ["dragon ranger gaming", "drg"],
  ["drg", "drg"],
  ["jd gaming", "jdg"],
  ["jdg esports", "jdg"],
  ["jdg", "jdg"],
  ["all gamers", "ag"],
  ["ag", "ag"],
  ["tyloo", "tyl"],
  ["tyl", "tyl"],
  ["xlg esports", "xlg"],
  ["xi lai gaming", "xlg"],
  ["xlg", "xlg"],
  ["weibo gaming", "wbg"],
  ["wbg", "wbg"],
  ["drx", "drx"],
  ["kiwoom drx", "drx"],
  ["vision strikers", "drx"],
  ["vs", "drx"],
  ["funplus phoenix", "fpx"],
  ["fpx", "fpx"],
  ["optic gaming", "optic"],
  ["optc", "optic"],
  ["team envy", "optic"],
  ["envy", "optic"],
  ["nv", "optic"],
]);

function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

// Track per-player data
// playerId -> { events: Map<eventId, { teamName, teamId }>, agents: Map<agent, number>, teams: Map<teamKey, { teamId, teamName, minYear, maxYear }> }
const careerMap = new Map();

function ensureCareer(playerId) {
  if (!careerMap.has(playerId)) {
    careerMap.set(playerId, {
      events: new Map(),
      agents: new Map(),
      teams: new Map(),
    });
  }
  return careerMap.get(playerId);
}

for (const year of [2021, 2022, 2023, 2024, 2025, 2026]) {
  const csvPath = path.join(
    KAGGLE_DIR,
    `vct_${year}`,
    "players_stats",
    "players_stats.csv"
  );
  if (!fs.existsSync(csvPath)) continue;

  const rl = readline.createInterface({
    input: fs.createReadStream(csvPath, { encoding: "utf8" }),
    crlfDelay: Infinity,
  });

  let isHeader = true;
  let sideIdx = -1;
  let mapsPlayedIdx = -1;
  for await (const line of rl) {
    if (isHeader) {
      isHeader = false;
      const headerCols = parseCsvLine(line).map((h) => h.trim());
      sideIdx = headerCols.indexOf("Side");
      mapsPlayedIdx = headerCols.indexOf("Maps Played");
      continue;
    }
    if (!line) continue;

    const cols = parseCsvLine(line);
    if (cols.length < 7) continue;

    if (sideIdx !== -1 && cols[sideIdx]?.trim() !== "Both") continue;

    const tournament = cols[0].trim();
    const stage = cols[1].trim().toLowerCase();
    const matchType = cols[2].trim().toLowerCase();
    if (
      stage.includes("showmatch") ||
      matchType.includes("showmatch") ||
      stage === "all stages"
    ) {
      continue;
    }
    const ev = officialEventsByKey.get(`${year}::${tournament.toLowerCase()}`);
    if (!ev) continue;

    const playerName = cols[3].trim();
    const player = playersByIgn.get(playerName.toLowerCase());
    if (!player) continue;

    const teamRaw = cols[4].trim();
    const agent = cols[5].trim();
    const mapName = cols[6].trim();
    const mapsPlayed = mapsPlayedIdx !== -1 ? Number(cols[mapsPlayedIdx]) || 1 : 1;

    const career = ensureCareer(player.id);
    const teamId = TEAM_NAME_MAP.get(teamRaw.toLowerCase()) ?? null;

    if (!career.events.has(ev.id)) {
      career.events.set(ev.id, { teamName: teamRaw, teamId });
    }

    const teamKey = teamId ?? teamRaw.toLowerCase();
    const prevTeam = career.teams.get(teamKey);
    if (!prevTeam) {
      career.teams.set(teamKey, {
        teamId,
        teamName: teamRaw,
        minYear: year,
        maxYear: year,
      });
    } else {
      if (year < prevTeam.minYear) prevTeam.minYear = year;
      if (year > prevTeam.maxYear) prevTeam.maxYear = year;
    }

    // Count specific agent picks on All Maps summary rows
    if (
      agent &&
      agent !== "All Agents" &&
      !agent.includes(",") &&
      mapName === "All Maps"
    ) {
      career.agents.set(agent, (career.agents.get(agent) ?? 0) + mapsPlayed);
    }
  }
}

const output = {};
let matchedCount = 0;
let totalParticipations = 0;

for (const [playerId, data] of careerMap.entries()) {
  matchedCount++;
  const participations = [];
  for (const [eventId, info] of data.events.entries()) {
    const rawKey = `${eventId}::${info.teamName.toLowerCase()}`;
    const placement =
      (info.teamId ? teamEventPlacement.get(`${eventId}::${info.teamId}`) : null) ??
      rawTeamEventPlacement[rawKey] ??
      null;
    participations.push({
      eventId,
      teamId: info.teamId,
      teamName: info.teamName,
      placementRank: placement?.rank ?? placement?.placementRank ?? 11,
      placementLabel: placement?.label ?? placement?.placementLabel ?? "Vòng bảng",
    });
    totalParticipations++;
  }

  const topAgents = [...data.agents.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([agent]) => agent);

  const vctTeams = [...data.teams.values()].sort(
    (a, b) => a.minYear - b.minYear || a.maxYear - b.maxYear
  );

  output[playerId] = {
    topAgents,
    vctTeams,
    participations,
  };
}

fs.writeFileSync(OUT_FILE, JSON.stringify(output, null, 2), "utf8");
console.log(
  `Matched ${matchedCount}/${rosters.players.length} players with ${totalParticipations} VCT Tier-1 participations -> ${OUT_FILE}`
);
