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

// Map (eventId::teamId) -> participation placement
const teamEventPlacement = new Map();
for (const p of history.participations) {
  teamEventPlacement.set(`${p.eventId}::${p.teamId}`, {
    placementRank: p.placementRank,
    placementLabel: p.placementLabel,
  });
}

// Map lowercase player IGN -> player object from rosters2027.json
const playersByIgn = new Map();
for (const p of rosters.players) {
  playersByIgn.set(p.ign.toLowerCase(), p);
}

const TEAM_NAME_MAP = new Map([
  ["paper rex", "prx"],
  ["gen.g", "geng"],
  ["gen.g esports", "geng"],
  ["t1", "t1"],
  ["zeta division", "zeta"],
  ["rex regum qeon", "rrq"],
  ["full sense", "fs"],
  ["gam esports", "gam"],
  ["crazy raccoon", "cr"],
  ["varrel", "vl"],
  ["sentinels", "sen"],
  ["loud", "loud"],
  ["100 thieves", "100t"],
  ["nrg", "nrg"],
  ["nrg esports", "nrg"],
  ["g2 esports", "g2"],
  ["krü esports", "kru"],
  ["kru esports", "kru"],
  ["leviatán", "lev"],
  ["leviatan", "lev"],
  ["mibr", "mibr"],
  ["2game esports", "2g"],
  ["shopify rebellion", "srb"],
  ["shopify rebellion black", "srb"],
  ["nova esports", "nova"],
  ["fnatic", "fnc"],
  ["team heretics", "th"],
  ["team liquid", "tl"],
  ["team vitality", "vit"],
  ["karmine corp", "kc"],
  ["gentle mates", "m8"],
  ["bbl esports", "bbl"],
  ["fut esports", "fut"],
  ["futbolist", "fut"],
  ["barça esports", "fcb"],
  ["barca esports", "fcb"],
  ["galatasaray esports", "gs"],
  ["mandatory", "mdr"],
  ["mix my miks", "mmm"],
  ["edward gaming", "edg"],
  ["bilibili gaming", "blg"],
  ["trace esports", "te"],
  ["dragon ranger gaming", "drg"],
  ["jd gaming", "jdg"],
  ["jdg esports", "jdg"],
  ["all gamers", "ag"],
  ["tyloo", "tyl"],
  ["xlg esports", "xlg"],
  ["xi lai gaming", "xlg"],
  ["weibo gaming", "wbg"],
  ["drx", "drx"],
  ["kiwoom drx", "drx"],
  ["vision strikers", "drx"],
  ["funplus phoenix", "fpx"],
  ["optic gaming", "optic"],
  ["team envy", "optic"],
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
  for await (const line of rl) {
    if (isHeader) {
      isHeader = false;
      continue;
    }
    if (!line) continue;

    // Fast pre-check before full CSV parse: Side === "Both"
    const cols = parseCsvLine(line);
    if (cols.length < 9) continue;

    const tournament = cols[0].trim();
    const ev = officialEventsByKey.get(`${year}::${tournament.toLowerCase()}`);
    if (!ev) continue;

    const playerName = cols[3].trim();
    const player = playersByIgn.get(playerName.toLowerCase());
    if (!player) continue;

    const teamRaw = cols[4].trim();
    const agent = cols[5].trim();
    const mapName = cols[6].trim();
    const side = cols[7].trim();
    const mapsPlayed = Number(cols[8]) || 1;

    if (side !== "Both") continue;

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
    const placement = info.teamId
      ? teamEventPlacement.get(`${eventId}::${info.teamId}`)
      : null;
    participations.push({
      eventId,
      teamId: info.teamId,
      teamName: info.teamName,
      placementRank: placement?.placementRank ?? 11,
      placementLabel: placement?.placementLabel ?? "Vòng bảng",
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
