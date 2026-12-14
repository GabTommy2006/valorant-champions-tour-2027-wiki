import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";

const ROOT = process.cwd();
const KAGGLE_DIR = path.join(ROOT, "data", "kaggle-slim");
const HISTORY_FILE = path.join(ROOT, "src", "data", "vctHistory2021_2026.json");
const OUT_FILE = path.join(ROOT, "src", "data", "vctH2H2021_2026.json");

const history = JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"));
const officialEventsByKey = new Map();
for (const ev of history.events) {
  officialEventsByKey.set(`${ev.year}::${ev.name.toLowerCase()}`, ev);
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
  ["qt dig∞", "qtdig"],
  ["sengoku gaming", "qtdig"],
  ["xipto esports", "xipto"],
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

function pairKey(a, b) {
  return a < b ? `${a}__${b}` : `${b}__${a}`;
}

// 1. Collect all H2H matches between our tracked teams from scores.csv
const matches = [];
// Lookup map: `${year}::${tournamentLower}::${stageLower}::${matchTypeLower}::${teamId}` -> pairKey[]
const matchContextToPair = new Map();

for (const year of [2021, 2022, 2023, 2024, 2025, 2026]) {
  const csvPath = path.join(KAGGLE_DIR, `vct_${year}`, "matches", "scores.csv");
  if (!fs.existsSync(csvPath)) continue;

  const lines = fs.readFileSync(csvPath, "utf8").split(/\r?\n/).slice(1).filter(Boolean);
  let seq = 0;
  for (const line of lines) {
    const cols = parseCsvLine(line);
    if (cols.length < 9) continue;
    const [tournament, stage, matchType, , teamA, teamB, scoreA, scoreB] = cols;
    const stLower = stage.trim().toLowerCase();
    const mtLower = matchType.trim().toLowerCase();
    if (stLower.includes("showmatch") || mtLower.includes("showmatch")) continue;

    const ev = officialEventsByKey.get(`${year}::${tournament.trim().toLowerCase()}`);
    if (!ev) continue;

    const aId = TEAM_NAME_MAP.get(teamA.trim().toLowerCase());
    const bId = TEAM_NAME_MAP.get(teamB.trim().toLowerCase());
    if (!aId || !bId || aId === bId) continue;

    const sA = Number(scoreA);
    const sB = Number(scoreB);
    if (Number.isNaN(sA) || Number.isNaN(sB)) continue;
    const winnerId = sA > sB ? aId : sB > sA ? bId : null;
    if (!winnerId) continue;

    seq++;
    matches.push({
      id: `m-${year}-${seq}-${aId}-${bId}`,
      year,
      eventId: ev.id,
      eventName: ev.name,
      category: ev.category,
      region: ev.region,
      stage: stage.trim(),
      matchType: matchType.trim(),
      teamA: aId,
      teamB: bId,
      scoreA: sA,
      scoreB: sB,
      winnerId,
    });

    const pk = pairKey(aId, bId);
    for (const tid of [aId, bId]) {
      const ctxKey = `${year}::${tournament.trim().toLowerCase()}::${stLower}::${mtLower}::${tid}`;
      if (!matchContextToPair.has(ctxKey)) matchContextToPair.set(ctxKey, new Set());
      matchContextToPair.get(ctxKey).add(pk);
    }
  }
}

// 2. Collect per-pair top player stats from players_stats.csv
// pairKey -> Map<`${playerLower}::${teamId}`, { ign, teamId, ratingSum, ratingCount, acsSum, acsCount, kdSum, kdCount, matches }>
const pairPlayerStats = new Map();

for (const year of [2021, 2022, 2023, 2024, 2025, 2026]) {
  const csvPath = path.join(KAGGLE_DIR, `vct_${year}`, "players_stats", "players_stats.csv");
  if (!fs.existsSync(csvPath)) continue;

  const rl = readline.createInterface({
    input: fs.createReadStream(csvPath, { encoding: "utf8" }),
    crlfDelay: Infinity,
  });

  let isHeader = true;
  let sideIdx = -1;
  let ratingIdx = -1;
  let acsIdx = -1;
  let kdIdx = -1;

  for await (const line of rl) {
    if (isHeader) {
      isHeader = false;
      const h = parseCsvLine(line).map((x) => x.trim());
      sideIdx = h.indexOf("Side");
      ratingIdx = h.indexOf("Rating");
      acsIdx = h.indexOf("Average Combat Score");
      kdIdx = h.indexOf("Kills:Deaths");
      continue;
    }
    if (!line) continue;

    const cols = parseCsvLine(line);
    if (cols.length < 10) continue;

    if (sideIdx !== -1 && cols[sideIdx]?.trim() !== "Both") continue;
    const agent = cols[5]?.trim();
    const mapName = cols[6]?.trim();
    if (agent !== "All Agents" || mapName !== "All Maps") continue;

    const tournament = cols[0].trim().toLowerCase();
    const stage = cols[1].trim().toLowerCase();
    const matchType = cols[2].trim().toLowerCase();
    if (stage.includes("showmatch") || stage === "all stages" || matchType === "all match types") {
      continue;
    }

    const playerIgn = cols[3].trim();
    const teamId = TEAM_NAME_MAP.get(cols[4].trim().toLowerCase());
    if (!playerIgn || !teamId) continue;

    const ctxKey = `${year}::${tournament}::${stage}::${matchType}::${teamId}`;
    const pairs = matchContextToPair.get(ctxKey);
    if (!pairs || pairs.size !== 1) continue; // Only unambiguous match contexts

    const pk = [...pairs][0];
    const rating = ratingIdx !== -1 ? Number(cols[ratingIdx]) : NaN;
    const acs = acsIdx !== -1 ? Number(cols[acsIdx]) : NaN;
    const kd = kdIdx !== -1 ? Number(cols[kdIdx]) : NaN;
    if (Number.isNaN(acs) && Number.isNaN(rating)) continue;

    if (!pairPlayerStats.has(pk)) pairPlayerStats.set(pk, new Map());
    const pMap = pairPlayerStats.get(pk);
    const pKey = `${playerIgn.toLowerCase()}::${teamId}`;
    const cur = pMap.get(pKey) ?? {
      ign: playerIgn,
      teamId,
      ratingSum: 0,
      ratingCount: 0,
      acsSum: 0,
      acsCount: 0,
      kdSum: 0,
      kdCount: 0,
      matches: 0,
    };
    if (!Number.isNaN(rating) && rating > 0) {
      cur.ratingSum += rating;
      cur.ratingCount += 1;
    }
    if (!Number.isNaN(acs) && acs > 0) {
      cur.acsSum += acs;
      cur.acsCount += 1;
    }
    if (!Number.isNaN(kd) && kd > 0) {
      cur.kdSum += kd;
      cur.kdCount += 1;
    }
    cur.matches += 1;
    pMap.set(pKey, cur);
  }
}

// Keep top 6 performers per team pair (sorted by avgRating desc, then avgAcs desc)
const topPerformers = {};
for (const [pk, pMap] of pairPlayerStats.entries()) {
  const list = [...pMap.values()]
    .map((x) => ({
      ign: x.ign,
      teamId: x.teamId,
      matches: x.matches,
      avgRating: x.ratingCount > 0 ? Number((x.ratingSum / x.ratingCount).toFixed(2)) : null,
      avgAcs: x.acsCount > 0 ? Math.round(x.acsSum / x.acsCount) : null,
      avgKd: x.kdCount > 0 ? Number((x.kdSum / x.kdCount).toFixed(2)) : null,
    }))
    .sort((a, b) => {
      const rDiff = (b.avgRating ?? 0) - (a.avgRating ?? 0);
      if (Math.abs(rDiff) > 0.001) return rDiff;
      return (b.avgAcs ?? 0) - (a.avgAcs ?? 0);
    })
    .slice(0, 6);
  if (list.length > 0) {
    topPerformers[pk] = list;
  }
}

matches.sort((a, b) => b.year - a.year);

fs.writeFileSync(
  OUT_FILE,
  JSON.stringify({ matches, topPerformers }, null, 2),
  "utf8"
);

console.log(
  `Generated ${matches.length} H2H matches across ${Object.keys(topPerformers).length} team pairs with MVP stats -> ${OUT_FILE}`
);
