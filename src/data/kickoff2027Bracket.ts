import type { Region } from "@/types/vct";

export type BracketTrack = "upper" | "middle" | "lower";

export interface KickoffMatch {
  id: string; // M01..M30
  bracket: BracketTrack;
  round: number;
  roundLabel: string;
  slotA: string;
  slotB: string;
  teamAId?: string | null;
  teamBId?: string | null;
  scoreA?: number | null;
  scoreB?: number | null;
  status?: "upcoming" | "live" | "completed";
  bo: "BO3" | "BO5";
  date?: string; // e.g. "2027-01-16"
  time?: string; // e.g. "17:00 GMT+7"
  qualificationTag?: string;
}

export interface KickoffRegionMeta {
  region: Region;
  title: string;
  subtitle: string;
  dates: string;
  venue: string;
  accent: string;
}

export const KICKOFF_REGIONS: KickoffRegionMeta[] = [
  {
    region: "Pacific",
    title: "VCT 2027: Pacific Kickoff",
    subtitle: "12 đội · Triple Elimination · 3 vé Masters Seoul",
    dates: "11/01 – 31/01/2027",
    venue: "Bangkok, Thái Lan",
    accent: "#00C8FF",
  },
  {
    region: "Americas",
    title: "VCT 2027: Americas Kickoff",
    subtitle: "12 đội · Triple Elimination · 3 vé Masters Seoul",
    dates: "14/01 – 08/02/2027",
    venue: "São Paulo, Brazil",
    accent: "#FF7A00",
  },
  {
    region: "EMEA",
    title: "VCT 2027: EMEA Kickoff",
    subtitle: "12 đội · Triple Elimination · 3 vé Masters Seoul",
    dates: "14/01 – 07/02/2027",
    venue: "Berlin, Đức",
    accent: "#A855F7",
  },
  {
    region: "CN",
    title: "VCT 2027: China Kickoff",
    subtitle: "12 đội · Triple Elimination · 3 vé Masters Seoul",
    dates: "14/01 – 31/01/2027",
    venue: "Hàng Châu, Trung Quốc",
    accent: "#FF4655",
  },
];

// Official 30-match Triple Elimination bracket template (M01 - M30)
export function createTripleEliminationTemplate(): KickoffMatch[] {
  return [
    // ================= UPPER BRACKET (11 matches) =================
    { id: "M01", bracket: "upper", round: 1, roundLabel: "Upper Round 1", slotA: "SEED 8", slotB: "SEED 9", bo: "BO3" },
    { id: "M02", bracket: "upper", round: 1, roundLabel: "Upper Round 1", slotA: "SEED 5", slotB: "SEED 12", bo: "BO3" },
    { id: "M03", bracket: "upper", round: 1, roundLabel: "Upper Round 1", slotA: "SEED 7", slotB: "SEED 10", bo: "BO3" },
    { id: "M04", bracket: "upper", round: 1, roundLabel: "Upper Round 1", slotA: "SEED 6", slotB: "SEED 11", bo: "BO3" },

    { id: "M05", bracket: "upper", round: 2, roundLabel: "Upper Quarter-finals", slotA: "SEED 1", slotB: "WINNER M01", bo: "BO3" },
    { id: "M06", bracket: "upper", round: 2, roundLabel: "Upper Quarter-finals", slotA: "SEED 4", slotB: "WINNER M02", bo: "BO3" },
    { id: "M07", bracket: "upper", round: 2, roundLabel: "Upper Quarter-finals", slotA: "SEED 2", slotB: "WINNER M03", bo: "BO3" },
    { id: "M08", bracket: "upper", round: 2, roundLabel: "Upper Quarter-finals", slotA: "SEED 3", slotB: "WINNER M04", bo: "BO3" },

    { id: "M19", bracket: "upper", round: 3, roundLabel: "Upper Semi-finals", slotA: "WINNER M05", slotB: "WINNER M06", bo: "BO3" },
    { id: "M20", bracket: "upper", round: 3, roundLabel: "Upper Semi-finals", slotA: "WINNER M07", slotB: "WINNER M08", bo: "BO3" },

    {
      id: "M25",
      bracket: "upper",
      round: 4,
      roundLabel: "Upper Final",
      slotA: "WINNER M19",
      slotB: "WINNER M20",
      bo: "BO5",
      qualificationTag: "Vô địch · Vé #1 Masters Seoul",
    },

    // ================= MIDDLE BRACKET (10 matches) =================
    { id: "M09", bracket: "middle", round: 1, roundLabel: "Middle Round 1", slotA: "LOSER M01", slotB: "LOSER M08", bo: "BO3" },
    { id: "M10", bracket: "middle", round: 1, roundLabel: "Middle Round 1", slotA: "LOSER M02", slotB: "LOSER M07", bo: "BO3" },
    { id: "M11", bracket: "middle", round: 1, roundLabel: "Middle Round 1", slotA: "LOSER M03", slotB: "LOSER M06", bo: "BO3" },
    { id: "M12", bracket: "middle", round: 1, roundLabel: "Middle Round 1", slotA: "LOSER M04", slotB: "LOSER M05", bo: "BO3" },

    { id: "M13", bracket: "middle", round: 2, roundLabel: "Middle Round 2", slotA: "WINNER M09", slotB: "WINNER M10", bo: "BO3" },
    { id: "M14", bracket: "middle", round: 2, roundLabel: "Middle Round 2", slotA: "WINNER M11", slotB: "WINNER M12", bo: "BO3" },

    { id: "M21", bracket: "middle", round: 3, roundLabel: "Middle Round 3", slotA: "WINNER M13", slotB: "LOSER M19", bo: "BO3" },
    { id: "M22", bracket: "middle", round: 3, roundLabel: "Middle Round 3", slotA: "WINNER M14", slotB: "LOSER M20", bo: "BO3" },

    { id: "M26", bracket: "middle", round: 4, roundLabel: "Middle Semi-final", slotA: "WINNER M21", slotB: "WINNER M22", bo: "BO3" },

    {
      id: "M29",
      bracket: "middle",
      round: 5,
      roundLabel: "Middle Final",
      slotA: "WINNER M26",
      slotB: "LOSER M25",
      bo: "BO5",
      qualificationTag: "Á quân · Vé #2 Masters Seoul",
    },

    // ================= LOWER BRACKET (9 matches) =================
    { id: "M15", bracket: "lower", round: 1, roundLabel: "Lower Round 1", slotA: "LOSER M09", slotB: "LOSER M10", bo: "BO3" },
    { id: "M16", bracket: "lower", round: 1, roundLabel: "Lower Round 1", slotA: "LOSER M11", slotB: "LOSER M12", bo: "BO3" },

    { id: "M17", bracket: "lower", round: 2, roundLabel: "Lower Round 2", slotA: "WINNER M15", slotB: "LOSER M14", bo: "BO3" },
    { id: "M18", bracket: "lower", round: 2, roundLabel: "Lower Round 2", slotA: "WINNER M16", slotB: "LOSER M13", bo: "BO3" },

    { id: "M23", bracket: "lower", round: 3, roundLabel: "Lower Round 3", slotA: "WINNER M17", slotB: "LOSER M21", bo: "BO3" },
    { id: "M24", bracket: "lower", round: 3, roundLabel: "Lower Round 3", slotA: "WINNER M18", slotB: "LOSER M22", bo: "BO3" },

    { id: "M27", bracket: "lower", round: 4, roundLabel: "Lower Quarter-final", slotA: "WINNER M23", slotB: "WINNER M24", bo: "BO3" },

    { id: "M28", bracket: "lower", round: 5, roundLabel: "Lower Semi-final", slotA: "WINNER M27", slotB: "LOSER M26", bo: "BO3" },

    {
      id: "M30",
      bracket: "lower",
      round: 6,
      roundLabel: "Lower Final",
      slotA: "WINNER M28",
      slotB: "LOSER M29",
      bo: "BO5",
      qualificationTag: "Hạng 3 · Vé #3 Masters Seoul",
    },
  ];
}

const REGION_MATCH_OVERRIDES: Partial<Record<Region, Record<string, Partial<KickoffMatch>>>> = {
  Pacific: {
    // Upper Round 1
    M01: { teamAId: "qtdig", teamBId: "geng" },
    M02: { teamAId: "zeta", teamBId: "cr" },
    M03: { teamAId: "rrq", teamBId: "gam" },
    M04: { slotA: "Đội giành vé LCQ (CXĐ)", teamBId: "xipto" },
    // Upper Quarter-finals (4 seeded teams with Bye; keep slotB = "WINNER M0x" for connectors)
    M05: { teamAId: "t1" },
    M06: { teamAId: "vl" },
    M07: { teamAId: "prx" },
    M08: { teamAId: "fs" },
  },
  EMEA: {
    // Upper Round 1
    M01: { teamAId: "mmm", teamBId: "m8" },
    M02: { teamAId: "mdr", teamBId: "gs" },
    M03: { teamAId: "th", teamBId: "fcb" },
    M04: { teamAId: "fnc", teamBId: "bbl" },
    // Upper Quarter-finals (4 seeded teams with Bye; keep slotB = "WINNER M0x" for connectors)
    M05: { teamAId: "fut" },
    M06: { teamAId: "vit" },
    M07: { teamAId: "tl" },
    M08: { teamAId: "kc" },
  },
  Americas: {
    // Upper Round 1
    M01: { teamAId: "lev", teamBId: "mibr" },
    M02: { slotA: "Đội giành vé LATAM (CXĐ)", teamBId: "2g" },
    M03: { teamAId: "kru", slotB: "Đội giành vé LCQ (CXĐ)" },
    M04: { teamAId: "srb", teamBId: "sen" },
    // Upper Quarter-finals (4 seeded teams with Bye; keep slotB = "WINNER M0x" for connectors)
    M05: { teamAId: "nrg" },
    M06: { teamAId: "g2" },
    M07: { teamAId: "100t" },
    M08: { teamAId: "loud" },
  },
};

export function getKickoffMatches(region: Region): KickoffMatch[] {
  const base = createTripleEliminationTemplate();
  const overrides = REGION_MATCH_OVERRIDES[region];
  if (!overrides) return base;

  return base.map((match) => {
    const patch = overrides[match.id];
    return patch ? { ...match, ...patch } : match;
  });
}
