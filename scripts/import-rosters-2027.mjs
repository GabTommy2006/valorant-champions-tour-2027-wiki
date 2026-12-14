import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const XLSX_DIR = path.join(ROOT, "data", "rosters_xlsx_unpacked", "xl");
const OUT_FILE = path.join(ROOT, "src", "data", "rosters2027.json");

const RUMOR_YELLOW_RGB = "FFFFF2CC";

const TEAM_NAME_TO_ID = new Map([
  ["t1", "t1"],
  ["paper rex", "prx"],
  ["gen.g esports", "geng"],
  ["full sense", "fs"],
  ["zeta division", "zeta"],
  ["rex regum qeon", "rrq"],
  ["crazy raccoon", "cr"],
  ["gam esports", "gam"],
  ["varrel", "vl"],
  ["qt dig∞", "qtdig"],
  ["qt dig", "qtdig"],
  ["xipto esports", "xipto"],
  ["team vitality", "vit"],
  ["karmine corp", "kc"],
  ["fut esports", "fut"],
  ["team liquid", "tl"],
  ["bbl esports", "bbl"],
  ["fnatic", "fnc"],
  ["team heretics", "th"],
  ["gentle mates", "m8"],
  ["barça esports", "fcb"],
  ["barca esports", "fcb"],
  ["fc barcelona", "fcb"],
  ["galatasaray esports", "gs"],
  ["mandatory", "mdr"],
  ["mix my miks", "mmm"],
  ["edward gaming", "edg"],
  ["jd gaming", "jdg"],
  ["tyloo", "tyl"],
  ["xi lai gaming", "xlg"],
  ["xlg esports", "xlg"],
  ["bilibili gaming", "blg"],
  ["all gamers", "ag"],
  ["trace esports", "te"],
  ["weibo gaming", "wbg"],
  ["dragon ranger gaming", "drg"],
  ["nova gaming", "nova"],
  ["nova esports", "nova"],
  ["loud", "loud"],
  ["100 thieves", "100t"],
  ["g2 esports", "g2"],
  ["nrg", "nrg"],
  ["leviatán", "lev"],
  ["leviatan", "lev"],
  ["mibr", "mibr"],
  ["krü esports", "kru"],
  ["kru esports", "kru"],
  ["sentinels", "sen"],
  ["sr black", "srb"],
  ["shopify rebellion black", "srb"],
  ["2game esports", "2g"],
]);

const COUNTRY_3_TO_2 = {
  KOR: "KR",
  SGP: "SG",
  THA: "TH",
  JPN: "JP",
  IDN: "ID",
  VIE: "VN",
  PHI: "PH",
  RUS: "RU",
  ROU: "RO",
  AUS: "AU",
  CAN: "CA",
  CUB: "CU",
  USA: "US",
  BRA: "BR",
  FRA: "FR",
  IRL: "IE",
  FIN: "FI",
  MDA: "MD",
  POL: "PL",
  EGY: "EG",
  ITA: "IT",
  KAZ: "KZ",
  TUR: "TR",
  POR: "PT",
  SRB: "RS",
  GBR: "GB",
  NED: "NL",
  CHN: "CN",
  TPE: "TW",
  HKG: "HK",
  BUL: "BG",
  ARG: "AR",
  LTU: "LT",
  SWE: "SE",
  SVK: "SK",
  CHI: "CL",
  COL: "CO",
  RSA: "ZA",
  MAR: "MA",
  LBN: "LB",
  GER: "DE",
  ESP: "ES",
  CZE: "CZ",
  BEL: "BE",
  DEN: "DK",
  NOR: "NO",
  UKR: "UA",
  MYS: "MY",
  MAS: "MY",
  EST: "EE",
  LVA: "LV",
  HUN: "HU",
  CRO: "HR",
  HRV: "HR",
  ISR: "IL",
  JOR: "JO",
  KSA: "SA",
  UAE: "AE",
  TUN: "TN",
  ALG: "DZ",
  PER: "PE",
  MEX: "MX",
  NON: "UN",
};

function parsePersonCell(raw) {
  const s = raw.trim();
  if (!s || s === "-") return null;
  const m = s.match(/^(.+?)\s*\(([A-Z]{2,4})\)$/);
  if (!m) {
    return { ign: s, country: "UN" };
  }
  const ign = m[1].trim();
  const c3 = m[2].trim();
  const country = COUNTRY_3_TO_2[c3] ?? c3.slice(0, 2);
  return { ign, country };
}

function slugifyId(ign) {
  return ign
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// 1. Parse sharedStrings.xml
const ssXml = fs.readFileSync(path.join(XLSX_DIR, "sharedStrings.xml"), "utf8");
const sharedStrings = [];
for (const m of ssXml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
  const texts = [...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) =>
    t[1]
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
  );
  sharedStrings.push(texts.join(""));
}

// 2. Parse styles.xml
const stylesXml = fs.readFileSync(path.join(XLSX_DIR, "styles.xml"), "utf8");
const fillsBlock = stylesXml.match(/<fills[^>]*>([\s\S]*?)<\/fills>/)?.[1] ?? "";
const fills = [...fillsBlock.matchAll(/<fill>([\s\S]*?)<\/fill>/g)].map(
  (m) => m[1].match(/fgColor[^>]*rgb="([^"]+)"/)?.[1] ?? null
);
const xfsBlock = stylesXml.match(/<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/)?.[1] ?? "";
const cellXfs = [...xfsBlock.matchAll(/<xf\b([^>]*)\/?>/g)].map((m) => {
  const fillId = Number(m[1].match(/fillId="(\d+)"/)?.[1] ?? 0);
  return fills[fillId] ?? null;
});

// 3. Parse sheet1.xml
const sheetXml = fs.readFileSync(
  path.join(XLSX_DIR, "worksheets", "sheet1.xml"),
  "utf8"
);

let currentRegion = "Pacific";
const players = [];
const coaches = [];
const skippedRumors = [];
const unmatchedTeams = [];
const usedPlayerIds = new Set();

for (const rMatch of sheetXml.matchAll(
  /<row\b[^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g
)) {
  const cellMap = new Map();
  for (const cMatch of rMatch[2].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/g)) {
    const attrs = cMatch[1];
    const body = cMatch[2];
    const col = attrs.match(/r="([A-Z]+)\d+"/)?.[1] ?? "";
    const type = attrs.match(/t="([^"]+)"/)?.[1] ?? "";
    const styleIdx = Number(attrs.match(/s="(\d+)"/)?.[1] ?? 0);
    const rgb = cellXfs[styleIdx] ?? null;

    let val = "";
    const vMatch = body.match(/<v>([\s\S]*?)<\/v>/);
    if (vMatch) {
      val = type === "s" ? sharedStrings[Number(vMatch[1])] ?? "" : vMatch[1];
    } else {
      const isMatch = body.match(/<t[^>]*>([\s\S]*?)<\/t>/);
      if (isMatch) val = isMatch[1];
    }
    if (val.trim()) {
      cellMap.set(col, { val: val.trim(), rgb });
    }
  }

  const bVal = cellMap.get("B")?.val ?? "";
  if (bVal.includes("PACIFIC")) {
    currentRegion = "Pacific";
    continue;
  }
  if (bVal.includes("EMEA")) {
    currentRegion = "EMEA";
    continue;
  }
  if (bVal.includes("CN") || bVal.includes("CHINA")) {
    currentRegion = "CN";
    continue;
  }
  if (bVal.includes("AMERICAS")) {
    currentRegion = "Americas";
    continue;
  }

  const teamCell = cellMap.get("C");
  if (!teamCell || teamCell.val === "-" || teamCell.val === "Team Name") continue;

  const cleanTeamName = teamCell.val.replace(/\s*\([^)]*\)\s*$/, "").trim();
  const teamId = TEAM_NAME_TO_ID.get(cleanTeamName.toLowerCase());
  if (!teamId) {
    unmatchedTeams.push(cleanTeamName);
    continue;
  }

  // Coaches: D = Head Coach, E = Assistant Coach
  for (const [col, role] of [
    ["D", "Head Coach"],
    ["E", "Assistant Coach"],
  ]) {
    const c = cellMap.get(col);
    if (!c) continue;
    if (c.rgb === RUMOR_YELLOW_RGB) {
      skippedRumors.push({ teamId, role, val: c.val });
      continue;
    }
    const person = parsePersonCell(c.val);
    if (!person) continue;
    coaches.push({
      id: `${slugifyId(person.ign)}-coach-${teamId}`,
      ign: person.ign,
      country: person.country,
      role,
      teamId,
    });
  }

  // Players: F = IGL, G..J = Players 2..5
  for (const col of ["F", "G", "H", "I", "J"]) {
    const c = cellMap.get(col);
    if (!c) continue;
    if (c.rgb === RUMOR_YELLOW_RGB) {
      skippedRumors.push({ teamId, role: col === "F" ? "IGL" : "Player", val: c.val });
      continue;
    }
    const person = parsePersonCell(c.val);
    if (!person) continue;

    let id = slugifyId(person.ign);
    if (usedPlayerIds.has(id)) {
      id = `${id}-${teamId}`;
    }
    usedPlayerIds.add(id);

    players.push({
      id,
      ign: person.ign,
      realName: "",
      birthDate: "",
      country: person.country,
      countryName: person.country,
      region: currentRegion,
      currentTeamId: teamId,
      role: col === "F" ? "IGL" : "Flex",
      isIgl: col === "F",
      teamHistory: [
        {
          teamId,
          teamName: cleanTeamName,
          startDate: "2027",
          endDate: null,
        },
      ],
    });
  }
}

fs.writeFileSync(
  OUT_FILE,
  JSON.stringify({ players, coaches }, null, 2),
  "utf8"
);

console.log(`Confirmed players: ${players.length}`);
console.log(`Confirmed coaches: ${coaches.length}`);
console.log(`Skipped yellow rumors: ${skippedRumors.length}`);
console.log(`Unmatched teams: ${JSON.stringify(unmatchedTeams)}`);
