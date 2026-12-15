import { cacheLife, cacheTag } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  vctMatches2027,
  type MatchMapResult,
  type MatchMapVetoItem,
  type MatchPlayerStatRow,
} from "@/db/schema";
import {
  createTripleEliminationTemplate,
  getKickoffMatches,
  KICKOFF_REGIONS,
  type BracketTrack,
  type KickoffMatch,
} from "@/data/kickoff2027Bracket";
import type { Region } from "@/types/vct";

export const REGION_TO_EVENT_ID: Record<Region, string> = {
  Pacific: "kickoff-2027-pacific",
  Americas: "kickoff-2027-americas",
  EMEA: "kickoff-2027-emea",
  CN: "kickoff-2027-cn",
};

export const EVENT_ID_TO_REGION: Record<string, Region> = {
  "kickoff-2027-pacific": "Pacific",
  "kickoff-2027-americas": "Americas",
  "kickoff-2027-emea": "EMEA",
  "kickoff-2027-cn": "CN",
};

const ALL_REGIONS: Region[] = ["Pacific", "Americas", "EMEA", "CN"];
const TEMPLATE_MATCHES = createTripleEliminationTemplate();
const MATCH_ORDER = new Map(TEMPLATE_MATCHES.map((m, idx) => [m.id, idx]));

// Dev-only in-memory cache so `next dev` doesn't re-hit Neon over the internet on every click
const globalCache = globalThis as typeof globalThis & {
  __vctKickoffRegions?: Record<Region, KickoffMatch[]>;
  __vctKickoffDetails?: Map<string, KickoffMatchDetail>;
};

export function invalidateKickoffMemoryCache() {
  globalCache.__vctKickoffRegions = undefined;
  globalCache.__vctKickoffDetails?.clear();
}

export interface BracketProgressionTarget {
  matchCode: string;
  roundLabel: string;
  bracket: BracketTrack;
}

export interface KickoffMatchDetail {
  uid: string;
  eventId: string;
  eventTitle: string;
  venue: string;
  region: Region;
  matchCode: string;
  bracket: BracketTrack;
  round: number;
  roundLabel: string;
  slotA: string;
  slotB: string;
  teamAId: string | null;
  teamBId: string | null;
  scoreA: number | null;
  scoreB: number | null;
  winnerTeamId: string | null;
  loserTeamId: string | null;
  bo: "BO3" | "BO5";
  status: "upcoming" | "live" | "completed";
  scheduledDate: string | null;
  scheduledTime: string | null;
  qualificationTag: string | null;
  vlrMatchUrl: string | null;
  mapVeto: MatchMapVetoItem[];
  maps: MatchMapResult[];
  playerStats: MatchPlayerStatRow[];
  nextWinnerMatch: BracketProgressionTarget | null;
  nextLoserMatch: BracketProgressionTarget | null;
}

function findProgressionTargets(matchCode: string): {
  nextWinnerMatch: BracketProgressionTarget | null;
  nextLoserMatch: BracketProgressionTarget | null;
} {
  const winSlot = `WINNER ${matchCode}`;
  const loseSlot = `LOSER ${matchCode}`;

  const winTarget = TEMPLATE_MATCHES.find(
    (m) => m.slotA === winSlot || m.slotB === winSlot
  );
  const loseTarget = TEMPLATE_MATCHES.find(
    (m) => m.slotA === loseSlot || m.slotB === loseSlot
  );

  return {
    nextWinnerMatch: winTarget
      ? {
          matchCode: winTarget.id,
          roundLabel: winTarget.roundLabel,
          bracket: winTarget.bracket,
        }
      : null,
    nextLoserMatch: loseTarget
      ? {
          matchCode: loseTarget.id,
          roundLabel: loseTarget.roundLabel,
          bracket: loseTarget.bracket,
        }
      : null,
  };
}

function getFallbackMatchesByRegion(): Record<Region, KickoffMatch[]> {
  return {
    Pacific: getKickoffMatches("Pacific"),
    Americas: getKickoffMatches("Americas"),
    EMEA: getKickoffMatches("EMEA"),
    CN: getKickoffMatches("CN"),
  };
}

export async function getAllKickoffMatchesByRegion(): Promise<
  Record<Region, KickoffMatch[]>
> {
  "use cache";
  cacheTag("kickoff-2027");
  cacheLife("hours");

  if (process.env.NODE_ENV === "development" && globalCache.__vctKickoffRegions) {
    return globalCache.__vctKickoffRegions;
  }

  const db = getDb();
  if (!db) {
    return getFallbackMatchesByRegion();
  }

  try {
    // Select only lightweight bracket/schedule columns (skip heavy JSONB stats/maps/veto)
    const rows = await db
      .select({
        region: vctMatches2027.region,
        matchCode: vctMatches2027.matchCode,
        bracket: vctMatches2027.bracket,
        round: vctMatches2027.round,
        roundLabel: vctMatches2027.roundLabel,
        slotA: vctMatches2027.slotA,
        slotB: vctMatches2027.slotB,
        teamAId: vctMatches2027.teamAId,
        teamBId: vctMatches2027.teamBId,
        scoreA: vctMatches2027.scoreA,
        scoreB: vctMatches2027.scoreB,
        status: vctMatches2027.status,
        bo: vctMatches2027.bo,
        scheduledDate: vctMatches2027.scheduledDate,
        scheduledTime: vctMatches2027.scheduledTime,
        qualificationTag: vctMatches2027.qualificationTag,
      })
      .from(vctMatches2027);
    if (!rows.length) {
      return getFallbackMatchesByRegion();
    }

    const grouped: Record<Region, KickoffMatch[]> = {
      Pacific: [],
      Americas: [],
      EMEA: [],
      CN: [],
    };

    for (const row of rows) {
      const region = row.region as Region;
      if (!ALL_REGIONS.includes(region)) continue;

      grouped[region].push({
        id: row.matchCode,
        bracket: row.bracket as BracketTrack,
        round: row.round,
        roundLabel: row.roundLabel,
        slotA: row.slotA,
        slotB: row.slotB,
        teamAId: row.teamAId,
        teamBId: row.teamBId,
        scoreA: row.scoreA,
        scoreB: row.scoreB,
        status: row.status === "live" || row.status === "completed" ? row.status : "upcoming",
        bo: row.bo === "BO5" ? "BO5" : "BO3",
        date: row.scheduledDate ?? undefined,
        time: row.scheduledTime ?? undefined,
        qualificationTag: row.qualificationTag ?? undefined,
      });
    }

    for (const region of ALL_REGIONS) {
      if (!grouped[region].length) {
        grouped[region] = getKickoffMatches(region);
      } else {
        grouped[region].sort(
          (a, b) =>
            (MATCH_ORDER.get(a.id) ?? 999) - (MATCH_ORDER.get(b.id) ?? 999)
        );
      }
    }

    if (process.env.NODE_ENV === "development") {
      globalCache.__vctKickoffRegions = grouped;
    }

    return grouped;
  } catch (err) {
    console.warn(
      "[kickoffDb] Falling back to static bracket template:",
      err instanceof Error ? err.message : err
    );
    return getFallbackMatchesByRegion();
  }
}

export async function getKickoffMatchDetail(
  eventId: string,
  rawMatchCode: string
): Promise<KickoffMatchDetail | null> {
  "use cache";
  cacheTag("kickoff-2027");
  cacheLife("hours");

  const region = EVENT_ID_TO_REGION[eventId];
  const matchCode = rawMatchCode.toUpperCase();
  if (!region) return null;

  const regionMeta = KICKOFF_REGIONS.find((r) => r.region === region);
  const progression = findProgressionTargets(matchCode);
  const uid = `${eventId}:${matchCode}`;

  if (process.env.NODE_ENV === "development") {
    const cached = globalCache.__vctKickoffDetails?.get(uid);
    if (cached) return cached;
  }

  const db = getDb();
  if (db) {
    try {
      const [row] = await db
        .select()
        .from(vctMatches2027)
        .where(eq(vctMatches2027.uid, uid));

      if (row) {
        const detail: KickoffMatchDetail = {
          uid: row.uid,
          eventId: row.eventId,
          eventTitle: regionMeta?.title ?? eventId,
          venue: regionMeta?.venue ?? "Đang cập nhật",
          region,
          matchCode: row.matchCode,
          bracket: row.bracket as BracketTrack,
          round: row.round,
          roundLabel: row.roundLabel,
          slotA: row.slotA,
          slotB: row.slotB,
          teamAId: row.teamAId,
          teamBId: row.teamBId,
          scoreA: row.scoreA,
          scoreB: row.scoreB,
          winnerTeamId: row.winnerTeamId,
          loserTeamId: row.loserTeamId,
          bo: row.bo === "BO5" ? "BO5" : "BO3",
          status:
            row.status === "live" || row.status === "completed"
              ? row.status
              : "upcoming",
          scheduledDate: row.scheduledDate,
          scheduledTime: row.scheduledTime,
          qualificationTag: row.qualificationTag,
          vlrMatchUrl: row.vlrMatchUrl,
          mapVeto: Array.isArray(row.mapVeto) ? row.mapVeto : [],
          maps: Array.isArray(row.maps) ? row.maps : [],
          playerStats: Array.isArray(row.playerStats) ? row.playerStats : [],
          ...progression,
        };

        if (process.env.NODE_ENV === "development") {
          globalCache.__vctKickoffDetails ??= new Map();
          globalCache.__vctKickoffDetails.set(uid, detail);
        }

        return detail;
      }
    } catch (err) {
      console.warn(
        "[kickoffDb] Match detail fallback:",
        err instanceof Error ? err.message : err
      );
    }
  }

  // Fallback to static template
  const staticMatch = getKickoffMatches(region).find((m) => m.id === matchCode);
  if (!staticMatch) return null;

  return {
    uid,
    eventId,
    eventTitle: regionMeta?.title ?? eventId,
    venue: regionMeta?.venue ?? "Đang cập nhật",
    region,
    matchCode: staticMatch.id,
    bracket: staticMatch.bracket,
    round: staticMatch.round,
    roundLabel: staticMatch.roundLabel,
    slotA: staticMatch.slotA,
    slotB: staticMatch.slotB,
    teamAId: staticMatch.teamAId ?? null,
    teamBId: staticMatch.teamBId ?? null,
    scoreA: staticMatch.scoreA ?? null,
    scoreB: staticMatch.scoreB ?? null,
    winnerTeamId: null,
    loserTeamId: null,
    bo: staticMatch.bo,
    status: "upcoming",
    scheduledDate: staticMatch.date ?? null,
    scheduledTime: staticMatch.time ?? null,
    qualificationTag: staticMatch.qualificationTag ?? null,
    vlrMatchUrl: null,
    mapVeto: [],
    maps: [],
    playerStats: [],
    ...progression,
  };
}
