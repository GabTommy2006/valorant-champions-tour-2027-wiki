import * as cheerio from "cheerio";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  vctEvents2027,
  vctMatches2027,
  type MatchMapResult,
  type MatchMapRound,
  type MatchMapVetoItem,
  type MatchPlayerStatRow,
} from "@/db/schema";
import { TEAMS } from "@/data/mockVctData";
import { advanceBracketInDb } from "@/lib/bracketAdvance";
import { matchTeamOrder, resolveMatchSlot } from "@/lib/vlrMatchAssignment";

const USER_AGENT =
  "Mozilla/5.0 (compatible; VCT2027WikiBot/1.0; +https://github.com)";

function normalizeName(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const TEAM_LOOKUP = new Map<string, string>();
for (const team of TEAMS) {
  TEAM_LOOKUP.set(normalizeName(team.name), team.id);
  TEAM_LOOKUP.set(normalizeName(team.tag), team.id);
  for (const alias of team.aliases) {
    TEAM_LOOKUP.set(normalizeName(alias.name), team.id);
  }
}

// Common VLR.gg short/alternate team names
const VLR_TEAM_ALIASES: Record<string, string> = {
  geng: "geng",
  gen: "geng",
  qtdig: "qtdig",
  kru: "kru",
  kruesports: "kru",
  srblack: "srb",
  shopifyrebellionblack: "srb",
  barcaesports: "fcb",
  fcbarcelona: "fcb",
  "2gameesports": "2g",
  "2game": "2g",
  gentlemates: "m8",
  karminecorp: "kc",
  teamheretics: "th",
  teamliquid: "tl",
  teamvitality: "vit",
  bblesports: "bbl",
  futesports: "fut",
  galatasarayesports: "gs",
  galatasaray: "gs",
  mixmymiks: "mmm",
  edwardgaming: "edg",
  bilibiligaming: "blg",
  jdgaming: "jdg",
  traceesports: "te",
  xilaigaming: "xlg",
  allgamers: "ag",
  weibogaming: "wbg",
  novaesports: "nova",
};
for (const [alias, id] of Object.entries(VLR_TEAM_ALIASES)) {
  if (!TEAM_LOOKUP.has(alias)) {
    TEAM_LOOKUP.set(alias, id);
  }
}

const VLR_ROUND_TO_CODES: Record<string, string[]> = {
  "upper round 1": ["M01", "M02", "M03", "M04"],
  "upper round 2": ["M05", "M06", "M07", "M08"],
  "upper quarterfinals": ["M05", "M06", "M07", "M08"],
  "upper round 3": ["M19", "M20"],
  "upper semifinals": ["M19", "M20"],
  "upper final": ["M25"],
  "middle round 1": ["M09", "M10", "M11", "M12"],
  "middle round 2": ["M13", "M14"],
  "middle round 3": ["M21", "M22"],
  "middle round 4": ["M26"],
  "middle semifinal": ["M26"],
  "middle final": ["M29"],
  "lower round 1": ["M15", "M16"],
  "lower round 2": ["M17", "M18"],
  "lower round 3": ["M23", "M24"],
  "lower round 4": ["M27"],
  "lower quarterfinal": ["M27"],
  "lower round 5": ["M28"],
  "lower semifinal": ["M28"],
  "lower final": ["M30"],
};

function getRoundCodes(round: string) {
  const label = round.split(":").at(-1) ?? "";
  return VLR_ROUND_TO_CODES[label.toLowerCase().trim().replace(/[‐‑–-]/g, "").replace(/\s+/g, " ")];
}

function getVlrEventId(url: string) {
  return /^(?:https:\/\/(?:www\.)?vlr\.gg)?\/event\/(?:matches\/)?(\d+)(?:[/?#]|$)/i.exec(url)?.[1];
}

function parseMapRounds(
  game: cheerio.Cheerio<import("domhandler").Element>,
  $: cheerio.CheerioAPI,
  teams: { id: string | null; logo: string | undefined }[],
  played: number
): MatchMapRound[] {
  const timeline = game.find(".vlr-rounds");
  if (timeline.length !== 1 || teams.some((team) => !team.id)) return [];

  const confirmed = new Map<number, MatchMapRound>();
  const duplicates = new Set<number>();
  timeline.find(".vlr-rounds-row").each((_, row) => {
    const labels = $(row).children().first().find(".team");
    if (labels.length !== 2) return;
    const teamIds = labels.map((__, label) => {
      const nameId = resolveTeamId($(label).text().trim());
      const logo = $(label).find("img").attr("src");
      const byLogo = logo ? teams.filter((team) => team.logo === logo) : [];
      const logoId = byLogo.length === 1 ? byLogo[0].id : null;
      if (nameId && logoId && nameId !== logoId) return "";
      const id = nameId ?? logoId;
      return id && teams.some((team) => team.id === id) ? id : "";
    }).get();
    if (!teamIds[0] || !teamIds[1] || teamIds[0] === teamIds[1]) return;

    $(row).children(".vlr-rounds-row-col[title]").each((__, cell) => {
      const title = $(cell).attr("title")?.trim() ?? "";
      const score = /^(\d+)\s*-\s*(\d+)$/.exec(title);
      const number = score
        ? Number(score[1]) + Number(score[2])
        : Number(/^round\s+(\d+)$/i.exec(title)?.[1]);
      if (!Number.isInteger(number) || number < 1 || number > played) return;
      const squares = $(cell).find(".rnd-sq");
      const winner = squares.filter(".mod-win");
      if (squares.length !== 2 || winner.length !== 1) return;

      const attack = winner.hasClass("mod-t");
      const defense = winner.hasClass("mod-ct");
      const side = attack === defense ? undefined : attack ? "attack" : "defense";
      const winnerIndex = squares.toArray().indexOf(winner[0]);
      if (score && Number(score[winnerIndex + 1]) === 0) return;
      if (confirmed.has(number)) duplicates.add(number);
      confirmed.set(number, { number, winnerTeamId: teamIds[winnerIndex], side });
    });
  });

  return [...confirmed.values()].filter((round) => !duplicates.has(round.number)).sort((a, b) => a.number - b.number);
}

const MONTHS: Record<string, string> = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12",
};

function parseVlrDateHeader(header: string): string | null {
  // e.g. "Mon, January 11, 2027"
  const m = /([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/.exec(header);
  if (!m) return null;
  const month = MONTHS[m[1].toLowerCase()];
  if (!month) return null;
  const day = m[2].padStart(2, "0");
  return `${m[3]}-${month}-${day}`;
}

function parseVlrTimeTo24h(rawTime: string): string | null {
  // e.g. "5:00 PM" -> "17:00"
  const m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(rawTime);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = m[2];
  const mer = m[3].toUpperCase();
  if (mer === "PM" && hour < 12) hour += 12;
  if (mer === "AM" && hour === 12) hour = 0;
  return `${String(hour).padStart(2, "0")}:${minute}`;
}

export function resolveTeamId(rawName: string): string | null {
  const norm = normalizeName(rawName);
  if (!norm) return null;
  return TEAM_LOOKUP.get(norm) ?? null;
}

function parseVetoNote(noteText: string): MatchMapVetoItem[] {
  const parts = noteText
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  const vetoes: MatchMapVetoItem[] = [];
  let order = 1;

  for (const part of parts) {
    const deciderMatch = /^([A-Za-z]+)\s+remains$/i.exec(part);
    if (deciderMatch) {
      vetoes.push({
        order: order++,
        type: "decider",
        mapName: deciderMatch[1],
      });
      continue;
    }

    const actionMatch = /^(.+?)\s+(ban|pick)\s+([A-Za-z]+)$/i.exec(part);
    if (actionMatch) {
      const teamName = actionMatch[1].trim();
      const type = actionMatch[2].toLowerCase() === "ban" ? "ban" : "pick";
      const mapName = actionMatch[3].trim();
      vetoes.push({
        order: order++,
        type,
        teamId: resolveTeamId(teamName),
        teamName,
        mapName,
      });
    }
  }

  return vetoes;
}

function parseNumber(val: string): number | null {
  const cleaned = val.replace(/[^0-9.-]/g, "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export interface ParsedVlrMatchDetail {
  vlrMatchId: string | null;
  vlrEventId: string | undefined;
  round: string;
  teamAName: string;
  teamBName: string;
  scoreA: number | null;
  scoreB: number | null;
  status: "upcoming" | "live" | "completed";
  mapVeto: MatchMapVetoItem[];
  maps: MatchMapResult[];
  playerStats: MatchPlayerStatRow[];
}

export async function fetchAndParseVlrMatch(
  vlrMatchUrl: string
): Promise<ParsedVlrMatchDetail> {
  const overviewUrl = new URL(vlrMatchUrl);
  const matchId = /^\/(\d+)(?:\/|$)/.exec(overviewUrl.pathname)?.[1];
  if (overviewUrl.protocol !== "https:" || !["vlr.gg", "www.vlr.gg"].includes(overviewUrl.hostname) || !matchId) {
    throw new Error("Invalid VLR match URL.");
  }
  overviewUrl.searchParams.set("game", "all");
  overviewUrl.searchParams.set("tab", "overview");

  const res = await fetch(overviewUrl, {
    headers: { "User-Agent": USER_AGENT },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`VLR fetch failed (${res.status}) for ${vlrMatchUrl}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  const vlrMatchId = !res.url || /^\/(\d+)(?:\/|$)/.exec(new URL(res.url).pathname)?.[1] === matchId
    ? matchId : null;

  const teamAName = $(".match-header-link-name.mod-1 .wf-title-med")
    .first()
    .text()
    .trim();
  const teamBName = $(".match-header-link-name.mod-2 .wf-title-med")
    .first()
    .text()
    .trim();

  const scoreSpans = $(".match-header-vs-score span")
    .map((_, el) => $(el).text().trim())
    .get()
    .filter((t) => /^\d+$/.test(t));

  const scoreA = scoreSpans.length >= 2 ? Number(scoreSpans[0]) : null;
  const scoreB = scoreSpans.length >= 2 ? Number(scoreSpans[1]) : null;

  const statusRaw = $(".match-header-vs-note").first().text().trim().toLowerCase();
  let status: "upcoming" | "live" | "completed" = "upcoming";
  if (statusRaw.includes("final")) {
    status = "completed";
  } else if (statusRaw.includes("live")) {
    status = "live";
  }

  const vetoText = $(".match-header-note").first().text().trim();
  const mapVeto = vetoText ? parseVetoNote(vetoText) : [];

  const maps: MatchMapResult[] = [];
  const playerStats: MatchPlayerStatRow[] = [];
  const roundTeams = [
    { id: resolveTeamId(teamAName), logo: $(".match-header-link.mod-1 img").first().attr("src") },
    { id: resolveTeamId(teamBName), logo: $(".match-header-link.mod-2 img").first().attr("src") },
  ];

  $(".vm-stats-game").each((_, gameEl) => {
    const gameId = $(gameEl).attr("data-game-id") ?? "";
    const isAll = gameId === "all";
    const mapHeader = $(gameEl).find(".vm-stats-game-header");
    const mapName = isAll
      ? "all"
      : mapHeader
          .find(".map > div > span")
          .first()
          .clone()
          .children()
          .remove()
          .end()
          .text()
          .trim() || `Map ${maps.length + 1}`;

    if (!isAll && gameId) {
      const scores = mapHeader
        .find(".score")
        .map((__, el) => parseNumber($(el).text().trim()))
        .get();
      const duration = mapHeader.find(".map-duration").text().trim() || null;

      if (scores.length >= 2 && scores[0] != null && scores[1] != null) {
        const rounds = parseMapRounds($(gameEl), $, roundTeams, scores[0] + scores[1]);
        const idA = roundTeams[0]?.id;
        const idB = roundTeams[1]?.id;
        let half1A: number | null = null;
        let half1B: number | null = null;
        let half2A: number | null = null;
        let half2B: number | null = null;
        let otA: number | null = null;
        let otB: number | null = null;
        if (rounds.length > 0 && idA && idB) {
          half1A = rounds.filter((r) => r.number <= 12 && r.winnerTeamId === idA).length;
          half1B = rounds.filter((r) => r.number <= 12 && r.winnerTeamId === idB).length;
          half2A = rounds.filter((r) => r.number >= 13 && r.number <= 24 && r.winnerTeamId === idA).length;
          half2B = rounds.filter((r) => r.number >= 13 && r.number <= 24 && r.winnerTeamId === idB).length;
          const otRounds = rounds.filter((r) => r.number >= 25);
          if (otRounds.length > 0) {
            otA = otRounds.filter((r) => r.winnerTeamId === idA).length;
            otB = otRounds.filter((r) => r.winnerTeamId === idB).length;
          }
        }

        maps.push({
          mapOrder: maps.length + 1,
          mapName,
          duration,
          scoreA: scores[0],
          scoreB: scores[1],
          half1A,
          half1B,
          half2A,
          half2B,
          otA,
          otB,
          rounds,
        });
      }
    }

    // VLR.gg 2026+ scoreboard markup (.ovw-table > .ovw-row)
    const ovwTables = $(gameEl).find(".ovw-table");
    if (ovwTables.length > 0) {
      ovwTables.each((tableIdx, tableEl) => {
        const teamName = tableIdx === 0 ? teamAName : teamBName;
        const teamId = resolveTeamId(teamName);

        $(tableEl)
          .find(".ovw-row:not(.mod-head)")
          .each((__, rowEl) => {
            const playerName =
              $(rowEl).find(".ovw-player-name").first().text().trim() ||
              $(rowEl).find(".mod-player .text-of").first().text().trim();
            if (!playerName) return;

            const agentImg = $(rowEl).find(".mod-agents img").first();
            const agent =
              agentImg.attr("title")?.trim() ||
              agentImg.attr("alt")?.trim() ||
              null;

            const readCol = (col: string) =>
              $(rowEl).find(`[data-col="${col}"] .side.mod-both`).first().text().trim();

            playerStats.push({
              mapName,
              teamId,
              teamName,
              playerName,
              agent,
              rating: parseNumber(readCol("rating2")),
              acs: parseNumber(readCol("acs")),
              kills: parseNumber(readCol("kills")),
              deaths: parseNumber(readCol("deaths")),
              assists: parseNumber(readCol("assists")),
              kast: readCol("kast") || null,
              adr: parseNumber(readCol("adr")),
              hsPct: readCol("hsp") || null,
              fk: parseNumber(readCol("fb")),
              fd: parseNumber(readCol("fd")),
            });
          });
      });
    } else {
      // Legacy VLR.gg table fallback
      $(gameEl)
        .find("table.wf-table-inset.mod-overview")
        .each((tableIdx, tableEl) => {
          const teamName = tableIdx === 0 ? teamAName : teamBName;
          const teamId = resolveTeamId(teamName);

          $(tableEl)
            .find("tbody tr")
            .each((__, rowEl) => {
              const playerName = $(rowEl)
                .find(".mod-player .text-of")
                .first()
                .text()
                .trim();
              if (!playerName) return;

              const agent =
                $(rowEl).find(".mod-agents img").first().attr("title")?.trim() ??
                null;

              const statCells = $(rowEl)
                .find("td.mod-stat")
                .map((___, cell) =>
                  $(cell).find(".side.mod-both").first().text().trim()
                )
                .get();

              playerStats.push({
                mapName,
                teamId,
                teamName,
                playerName,
                agent,
                rating: parseNumber(statCells[0] ?? ""),
                acs: parseNumber(statCells[1] ?? ""),
                kills: parseNumber(statCells[2] ?? ""),
                deaths: parseNumber(statCells[3] ?? ""),
                assists: parseNumber(statCells[4] ?? ""),
                kast: statCells[6] || null,
                adr: parseNumber(statCells[7] ?? ""),
                hsPct: statCells[8] || null,
                fk: parseNumber(statCells[9] ?? ""),
                fd: parseNumber(statCells[10] ?? ""),
              });
            });
        });
    }
  });

  return {
    vlrMatchId,
    vlrEventId: getVlrEventId($("a.match-header-event").first().attr("href") ?? ""),
    round: $(".match-header-event-series").first().text().replace(/\s+/g, " ").trim(),
    teamAName,
    teamBName,
    scoreA,
    scoreB,
    status,
    mapVeto,
    maps,
    playerStats,
  };
}

export async function syncSingleVlrMatch(
  eventId: string,
  matchCode: string,
  vlrMatchUrl: string
): Promise<{ updated: boolean; advancedSlots: number }> {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL is not configured.");

  const uid = `${eventId}:${matchCode}`;
  const [event] = await db.select().from(vctEvents2027).where(eq(vctEvents2027.id, eventId));
  const expectedEventId = getVlrEventId(event?.vlrEventUrl ?? "");
  if (!expectedEventId) return { updated: false, advancedSlots: 0 };

  const slots = await db
    .select()
    .from(vctMatches2027)
    .where(eq(vctMatches2027.eventId, eventId));
  const parsed = await fetchAndParseVlrMatch(vlrMatchUrl);
  const teamA = resolveTeamId(parsed.teamAName);
  const teamB = resolveTeamId(parsed.teamBName);
  const existing = resolveMatchSlot(slots, getRoundCodes(parsed.round), teamA, teamB);

  if (!parsed.vlrMatchId || parsed.vlrEventId !== expectedEventId || existing?.uid !== uid) {
    return { updated: false, advancedSlots: 0 };
  }

  const swapped = matchTeamOrder(existing, teamA, teamB) === "swapped";
  const scoreA = swapped ? parsed.scoreB : parsed.scoreA;
  const scoreB = swapped ? parsed.scoreA : parsed.scoreB;
  const { teamAId, teamBId } = existing;

  let winnerTeamId: string | null = null;
  let loserTeamId: string | null = null;
  if (parsed.status === "completed" && scoreA != null && scoreB != null) {
    if (scoreA > scoreB) {
      winnerTeamId = teamAId;
      loserTeamId = teamBId;
    } else if (scoreB > scoreA) {
      winnerTeamId = teamBId;
      loserTeamId = teamAId;
    }
  }

  await db
    .update(vctMatches2027)
    .set({
      teamAId,
      teamBId,
      scoreA,
      scoreB,
      winnerTeamId,
      loserTeamId,
      status: parsed.status,
      vlrMatchId: parsed.vlrMatchId,
      vlrMatchUrl,
      mapVeto: parsed.mapVeto,
      maps: swapped ? parsed.maps.map((map) => ({
        ...map,
        scoreA: map.scoreB,
        scoreB: map.scoreA,
        half1A: map.half1B,
        half1B: map.half1A,
        half2A: map.half2B,
        half2B: map.half2A,
        otA: map.otB,
        otB: map.otA,
      })) : parsed.maps,
      playerStats: parsed.playerStats,
      updatedAt: new Date(),
    })
    .where(eq(vctMatches2027.uid, uid));

  const advancedSlots = await advanceBracketInDb(eventId);
  return { updated: true, advancedSlots };
}

export async function syncEventFromVlr(eventId: string): Promise<{
  eventId: string;
  matchesUpdated: number;
  advancedSlots: number;
  skippedReason?: string;
}> {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL is not configured.");

  const [event] = await db
    .select()
    .from(vctEvents2027)
    .where(eq(vctEvents2027.id, eventId));

  if (!event || !event.vlrEventUrl) {
    return {
      eventId,
      matchesUpdated: 0,
      advancedSlots: 0,
      skippedReason: "No vlr_event_url configured yet",
    };
  }

  const res = await fetch(event.vlrEventUrl, {
    headers: {
      "User-Agent": USER_AGENT,
      Cookie: "tz=Asia/Ho_Chi_Minh",
    },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`VLR event fetch failed (${res.status}) for ${event.vlrEventUrl}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  const dbMatches = await db
    .select()
    .from(vctMatches2027)
    .where(eq(vctMatches2027.eventId, eventId));


  let matchesUpdated = 0;

  const vlrCards: Array<{
    url: string;
    vlrMatchId: string | null;
    teamA: string;
    teamB: string;
    status: string;
    round: string;
    scheduledDate: string | null;
    scheduledTime: string | null;
  }> = [];

  $("a.match-item").each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    const teams = $(el)
      .find(".match-item-vs-team-name .text-of")
      .map((__, t) => $(t).text().trim())
      .get();
    const status = $(el).find(".ml-status").text().trim().toLowerCase();
    const round = $(el).find(".match-item-event-series").text().trim();
    const rawTime = $(el).find(".match-item-time").text().trim();
    const dateHeader = $(el)
      .closest(".wf-card")
      .prev(".wf-label.mod-large")
      .text()
      .trim();
    const fullUrl = href.startsWith("http") ? href : `https://www.vlr.gg${href}`;
    const idMatch = /\/(\d+)\//.exec(fullUrl);

    if (teams.length >= 2) {
      vlrCards.push({
        url: fullUrl,
        vlrMatchId: idMatch ? idMatch[1] : null,
        teamA: teams[0],
        teamB: teams[1],
        status,
        round,
        scheduledDate: parseVlrDateHeader(dateHeader),
        scheduledTime: parseVlrTimeTo24h(rawTime),
      });
    }
  });

  const assignments = vlrCards.flatMap((card) => {
    const slot = resolveMatchSlot(dbMatches, getRoundCodes(card.round), resolveTeamId(card.teamA), resolveTeamId(card.teamB));
    return slot && card.vlrMatchId ? [{ card, slot, id: card.vlrMatchId }] : [];
  });
  const codesByMatchId = new Map<string, Set<string>>();
  const idsByCode = new Map<string, Set<string>>();
  for (const { id, slot } of assignments) {
    const codes = codesByMatchId.get(id) ?? new Set<string>();
    const ids = idsByCode.get(slot.matchCode) ?? new Set<string>();
    codes.add(slot.matchCode);
    ids.add(id);
    codesByMatchId.set(id, codes);
    idsByCode.set(slot.matchCode, ids);
  }

  const usedCodes = new Set<string>();
  for (const { id, card, slot: matchedRow } of assignments) {
    if (codesByMatchId.get(id)?.size !== 1 || idsByCode.get(matchedRow.matchCode)?.size !== 1 || usedCodes.has(matchedRow.matchCode)) continue;
    usedCodes.add(matchedRow.matchCode);

    const needsRoundData = !matchedRow.maps?.length || matchedRow.maps.some((map) =>
      (map.rounds?.length ?? 0) < map.scoreA + map.scoreB
    );
    const shouldSyncDetails = (card.status === "completed" || card.status === "live")
      && (matchedRow.status !== "completed" || needsRoundData);
    if (shouldSyncDetails) {
      const result = await syncSingleVlrMatch(eventId, matchedRow.matchCode, card.url);
      if (!result.updated) continue;
    }

    // Always sync schedule date/time & VLR match link for upcoming/live/completed matches
    const scheduleChanged =
      (card.scheduledDate && card.scheduledDate !== matchedRow.scheduledDate) ||
      (card.scheduledTime && card.scheduledTime !== matchedRow.scheduledTime) ||
      (card.url && card.url !== matchedRow.vlrMatchUrl);

    if (scheduleChanged) {
      await db
        .update(vctMatches2027)
        .set({
          scheduledDate: card.scheduledDate ?? matchedRow.scheduledDate,
          scheduledTime: card.scheduledTime ?? matchedRow.scheduledTime,
          vlrMatchId: card.vlrMatchId ?? matchedRow.vlrMatchId,
          vlrMatchUrl: card.url,
          updatedAt: new Date(),
        })
        .where(eq(vctMatches2027.uid, matchedRow.uid));
    }
    if (scheduleChanged || shouldSyncDetails) matchesUpdated++;
  }

  const advancedSlots = await advanceBracketInDb(eventId);

  await db
    .update(vctEvents2027)
    .set({ lastSyncedAt: new Date() })
    .where(and(eq(vctEvents2027.id, eventId)));

  return { eventId, matchesUpdated, advancedSlots };
}
