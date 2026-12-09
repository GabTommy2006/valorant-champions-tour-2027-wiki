import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const KAGGLE_DIR = path.join(ROOT, "data", "kaggle-slim");
const OUT_FILE = path.join(ROOT, "src", "data", "vctHistory2021_2026.json");

// Official Tier-1 VCT filter:
// 2021-2022: ONLY International Masters (Reykjavik, Berlin, Copenhagen) & Champions (NO Challengers, NO LCQ)
// 2023-2026: ONLY International Leagues (Kickoff, Stage 1, Stage 2, League), LOCK//IN, Masters, Champions (NO LCQ / China Qualifier)
function isOfficialTier1Event(year, tournament) {
  const t = tournament.trim();
  const lower = t.toLowerCase();

  if (lower.includes("last chance qualifier") || lower.includes("lcq")) {
    return false;
  }
  if (lower.includes("china qualifier")) {
    return false;
  }

  if (year === 2021 || year === 2022) {
    if (lower.includes("challengers")) return false;
    return (
      lower === "valorant champions 2021" ||
      lower === "valorant champions 2022" ||
      lower.includes("masters reykjav") ||
      lower.includes("masters berlin") ||
      lower.includes("masters copenhagen")
    );
  }

  // 2023-2026
  return (
    lower.includes("champions") ||
    lower.includes("masters") ||
    lower.includes("lock-in") ||
    lower.includes("kickoff") ||
    lower.includes("stage 1") ||
    lower.includes("stage 2") ||
    lower.includes("league")
  );
}

function classifyEvent(year, tournament) {
  const lower = tournament.toLowerCase().trim();
  let category = "Regional";
  if (lower.includes("masters") || lower.includes("lock-in")) {
    category = "Masters";
  } else if (/^valorant champions \d{4}$/.test(lower)) {
    category = "Champions";
  }

  let region = "International";
  if (category === "Regional") {
    if (lower.includes("pacific")) region = "Pacific";
    else if (lower.includes("americas")) region = "Americas";
    else if (lower.includes("emea")) region = "EMEA";
    else if (lower.includes("china") || lower.includes("cn")) region = "CN";
  }

  const slug = `${year}-${tournament}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return { id: slug, name: tournament, year, category, region };
}

// Normalize Kaggle team names to our canonical team IDs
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

function normalizeTeamId(rawName) {
  const clean = rawName.trim().toLowerCase();
  return TEAM_NAME_MAP.get(clean) ?? null;
}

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

const eventsMap = new Map();
const eventMatches = new Map();

for (const year of [2021, 2022, 2023, 2024, 2025, 2026]) {
  const csvPath = path.join(KAGGLE_DIR, `vct_${year}`, "matches", "scores.csv");
  if (!fs.existsSync(csvPath)) continue;

  const content = fs.readFileSync(csvPath, "utf8");
  const lines = content.split(/\r?\n/).slice(1).filter(Boolean);

  for (const line of lines) {
    const cols = parseCsvLine(line);
    if (cols.length < 9) continue;
    const [tournament, stage, matchType, , teamA, teamB, scoreA, scoreB] = cols;

    if (!isOfficialTier1Event(year, tournament)) continue;

    const ev = classifyEvent(year, tournament);
    if (!eventsMap.has(ev.id)) {
      eventsMap.set(ev.id, ev);
      eventMatches.set(ev.id, []);
    }

    const aId = normalizeTeamId(teamA);
    const bId = normalizeTeamId(teamB);
    const sA = Number(scoreA);
    const sB = Number(scoreB);
    const winnerId = sA > sB ? aId : sB > sA ? bId : null;
    const loserId = sA > sB ? bId : sB > sA ? aId : null;

    eventMatches.get(ev.id).push({
      stage: stage.trim(),
      matchType: matchType.trim(),
      aId,
      bId,
      winnerId,
      loserId,
    });
  }
}

const participations = [];

function getEliminationInfo(stage, matchType) {
  const st = stage.toLowerCase();
  const mt = matchType.toLowerCase();

  if (mt === "grand final" || mt === "grand finals") {
    return { rank: 2, label: "Á quân" };
  }
  if (mt === "lower final" || mt === "3rd place decider") {
    return { rank: 3, label: "Hạng 3" };
  }
  if (
    mt === "lower round 3" ||
    mt === "lower semifinal" ||
    mt === "lower semifinals"
  ) {
    return { rank: 4, label: "Hạng 4" };
  }
  if (mt === "semifinals" && (st.includes("playoff") || st.includes("knockout") || st.includes("bracket"))) {
    return { rank: 3, label: "Hạng 3–4" };
  }
  if (mt === "lower round 2") {
    return { rank: 5, label: "Top 5–6" };
  }
  if (mt === "lower round 1" || mt === "quarterfinals") {
    return { rank: 7, label: "Top 7–8" };
  }
  if (st.includes("playoff") || st.includes("knockout") || st.includes("bracket")) {
    return { rank: 8, label: "Playoffs" };
  }
  if (st.includes("swiss")) {
    return { rank: 9, label: "Swiss Stage" };
  }
  if (st.includes("play-in") || st.includes("play in")) {
    return { rank: 10, label: "Play-In" };
  }
  if (st.includes("group") || st.includes("regular")) {
    return { rank: 11, label: "Vòng bảng" };
  }
  return { rank: 12, label: stage || "Vòng bảng" };
}

for (const [eventId, matches] of eventMatches.entries()) {
  const teamsInEvent = new Set();
  const teamPlacement = new Map();

  for (const m of matches) {
    if (m.aId) teamsInEvent.add(m.aId);
    if (m.bId) teamsInEvent.add(m.bId);

    const mt = m.matchType.toLowerCase();
    if (mt === "grand final" || mt === "grand finals") {
      if (m.winnerId) teamPlacement.set(m.winnerId, { rank: 1, label: "Vô địch" });
      if (m.loserId) teamPlacement.set(m.loserId, { rank: 2, label: "Á quân" });
      continue;
    }

    if (m.loserId) {
      const elim = getEliminationInfo(m.stage, m.matchType);
      const prev = teamPlacement.get(m.loserId);
      if (!prev || elim.rank < prev.rank) {
        teamPlacement.set(m.loserId, elim);
      }
    }
  }

  for (const teamId of teamsInEvent) {
    const p = teamPlacement.get(teamId) ?? { rank: 11, label: "Vòng bảng" };
    participations.push({
      id: `k-${eventId}-${teamId}`,
      teamId,
      eventId,
      placementRank: p.rank,
      placementLabel: p.label,
      rosterPlayerIds: [],
    });
  }
}

const events = [...eventsMap.values()].sort(
  (a, b) => b.year - a.year || a.name.localeCompare(b.name)
);

fs.writeFileSync(
  OUT_FILE,
  JSON.stringify({ events, participations }, null, 2),
  "utf8"
);

console.log(
  `Generated ${events.length} official VCT events (2021-2026) and ${participations.length} team participations -> ${OUT_FILE}`
);
