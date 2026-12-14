import { PLAYERS as MOCK_PLAYERS, TEAMS } from "@/data/mockVctData";
import vctHistory from "@/data/vctHistory2021_2026.json";
import rosters2027 from "@/data/rosters2027.json";
import playerCareers from "@/data/playerCareers2021_2026.json";
import playerBios from "@/data/playerBios.json";
import coachBios from "@/data/coachBios.json";
import playerSocials from "@/data/playerSocials.json";
import teamSocials from "@/data/teamSocials.json";
import { Coach, EventCategory, Participation, Player, PlayerSocials, Region, Team, VctEvent } from "@/types/vct";

interface PlayerCareerEntry {
  topAgents: string[];
  vctTeams: Array<{
    teamId: string | null;
    teamName: string;
    minYear: number;
    maxYear: number;
  }>;
  participations: Array<{
    eventId: string;
    teamId: string | null;
    teamName: string;
    placementRank: number;
    placementLabel: string;
  }>;
}

const HISTORY_EVENTS = vctHistory.events as VctEvent[];
const HISTORY_PARTICIPATIONS = vctHistory.participations as Participation[];
const PLAYER_CAREERS = playerCareers as Record<string, PlayerCareerEntry>;
const PLAYER_BIOS = playerBios as Record<
  string,
  { realName: string; birthDate: string }
>;
const COACH_BIOS = coachBios as Record<
  string,
  { realName: string; birthDate: string }
>;
const PLAYER_SOCIALS = playerSocials as Record<string, PlayerSocials>;
const TEAM_SOCIALS = teamSocials as Record<string, PlayerSocials>;
const ALL_TEAMS: Team[] = TEAMS.map((t) => ({
  ...t,
  socials: TEAM_SOCIALS[t.id],
}));
const ROSTER_COACHES: Coach[] = (rosters2027.coaches as Coach[]).map((c) => {
  const bio = COACH_BIOS[c.id];
  return {
    ...c,
    realName: bio?.realName || c.realName || "",
    birthDate: bio?.birthDate || c.birthDate || "",
  };
});

const MOCK_PLAYERS_BY_IGN = new Map(
  MOCK_PLAYERS.map((p) => [p.ign.toLowerCase(), p])
);

const ALL_PLAYERS: Player[] = (rosters2027.players as Player[]).map((p) => {
  const existing = MOCK_PLAYERS_BY_IGN.get(p.ign.toLowerCase());
  const career = PLAYER_CAREERS[p.id];

  let teamHistory = p.teamHistory;

  if (career && career.vctTeams.length > 0) {
    const pastEntries = career.vctTeams
      .filter((t) => t.teamId !== p.currentTeamId)
      .map((t) => ({
        teamId: t.teamId,
        teamName: t.teamName,
        startDate: String(t.minYear),
        endDate: String(t.maxYear),
      }));
    const currentEntry = p.teamHistory[0];
    const currentFromCareer = career.vctTeams.find(
      (t) => t.teamId === p.currentTeamId
    );
    teamHistory = [
      ...pastEntries,
      ...(currentEntry
        ? [
            {
              ...currentEntry,
              startDate: currentFromCareer
                ? String(currentFromCareer.minYear)
                : currentEntry.startDate,
              endDate: null,
            },
          ]
        : []),
    ];
  }

  const bio = PLAYER_BIOS[p.id];

  return {
    ...p,
    realName: bio?.realName || existing?.realName || p.realName,
    birthDate: bio?.birthDate || existing?.birthDate || p.birthDate,
    role: p.isIgl ? "IGL" : existing?.role || p.role,
    socials: PLAYER_SOCIALS[p.id],
    teamHistory,
  };
});

export function getAllEvents(): VctEvent[] {
  return HISTORY_EVENTS;
}

export function getTeamCoaches(teamId: string): Coach[] {
  return ROSTER_COACHES.filter((c) => c.teamId === teamId);
}

export function getPlayerTopAgents(playerId: string): string[] {
  return PLAYER_CAREERS[playerId]?.topAgents ?? [];
}

export interface EnrichedParticipation extends Participation {
  event: VctEvent;
  team: Team | null;
  teamName: string;
}

export interface BestPlacementSummary {
  category: EventCategory;
  bestRank: number | null;
  bestLabel: string | null;
  years: number[];
  eventLabels: string[];
  eventRegions: VctEvent["region"][];
  titlesCount: number;
}

function formatShortEventLabel(event: VctEvent): string {
  const name = event.name
    .replace(/^Champions Tour \d{4}:\s*/i, "")
    .replace(/^VCT \d{4}:\s*/i, "")
    .replace(/^Valorant Champions Tour Stage \d+:\s*/i, "")
    .replace(/^Valorant\s+/i, "")
    .replace(/^VCT\s+/i, "")
    .trim();

  if (name.includes(String(event.year))) {
    return name;
  }
  return `${name} ${event.year}`;
}

export function getVct2027Teams(): Team[] {
  return ALL_TEAMS.filter((t) => t.isVct2027);
}

export function getAllTeams(): Team[] {
  return ALL_TEAMS;
}

export function getTeamById(id: string): Team | undefined {
  return ALL_TEAMS.find((t) => t.id === id);
}

export function getTeamRoster(teamId: string): Player[] {
  return ALL_PLAYERS.filter((p) => p.currentTeamId === teamId).sort(
    (a, b) => Number(Boolean(b.isIgl)) - Number(Boolean(a.isIgl))
  );
}

export function getAllPlayers(): Player[] {
  return ALL_PLAYERS;
}

export function getPlayerById(id: string): Player | undefined {
  return ALL_PLAYERS.find((p) => p.id === id);
}

export function getTeamParticipations(teamId: string): EnrichedParticipation[] {
  return HISTORY_PARTICIPATIONS.filter((p) => p.teamId === teamId)
    .map((p): EnrichedParticipation | null => {
      const event = HISTORY_EVENTS.find((e) => e.id === p.eventId);
      const team = TEAMS.find((t) => t.id === p.teamId);
      if (!event || !team) return null;
      return { ...p, event, team, teamName: team.name };
    })
    .filter((item): item is EnrichedParticipation => item !== null)
    .sort((a, b) => b.event.year - a.event.year || a.placementRank - b.placementRank);
}

export function getPlayerParticipations(playerId: string): EnrichedParticipation[] {
  const career = PLAYER_CAREERS[playerId];
  if (!career) return [];

  return career.participations
    .map((p) => {
      const event = HISTORY_EVENTS.find((e) => e.id === p.eventId);
      if (!event) return null;
      const team = p.teamId ? TEAMS.find((t) => t.id === p.teamId) ?? null : null;
      return {
        id: `pc-${playerId}-${p.eventId}`,
        teamId: p.teamId ?? "",
        eventId: p.eventId,
        placementRank: p.placementRank,
        placementLabel: p.placementLabel,
        rosterPlayerIds: [playerId],
        event,
        team,
        teamName: team?.name ?? p.teamName,
      };
    })
    .filter((item): item is EnrichedParticipation => item !== null)
    .sort((a, b) => b.event.year - a.event.year || a.placementRank - b.placementRank);
}

export function getBestPlacements(
  participations: EnrichedParticipation[]
): BestPlacementSummary[] {
  const categories: EventCategory[] = ["Champions", "Masters", "Regional"];

  return categories.map((category) => {
    const items = participations.filter((p) => p.event.category === category);
    if (items.length === 0) {
      return {
        category,
        bestRank: null,
        bestLabel: null,
        years: [],
        eventLabels: [],
        eventRegions: [],
        titlesCount: 0,
      };
    }

    const bestRank = Math.min(...items.map((i) => i.placementRank));
    const bestItems = items
      .filter((i) => i.placementRank === bestRank)
      .sort((a, b) => b.event.year - a.event.year);
    const titlesCount = items.filter((i) => i.placementRank === 1).length;

    return {
      category,
      bestRank,
      bestLabel: bestItems[0].placementLabel,
      years: bestItems.map((i) => i.event.year),
      eventLabels: bestItems.map((i) => formatShortEventLabel(i.event)),
      eventRegions: [...new Set(bestItems.map((i) => i.event.region))],
      titlesCount,
    };
  });
}

export function calculateAge(birthDate: string): number | null {
  if (!birthDate) return null;
  const today = new Date();
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return null;
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export const COUNTRY_INFO: Record<string, { flagUrl: string; name: string }> = {
  UN: { flagUrl: "/assets/flags/un.svg", name: "Liên Hiệp Quốc" },
  VN: { flagUrl: "/assets/flags/vn.svg", name: "Việt Nam" },
  SG: { flagUrl: "/assets/flags/sg.svg", name: "Singapore" },
  KR: { flagUrl: "/assets/flags/kr.svg", name: "Hàn Quốc" },
  JP: { flagUrl: "/assets/flags/jp.svg", name: "Nhật Bản" },
  ID: { flagUrl: "/assets/flags/id.svg", name: "Indonesia" },
  TH: { flagUrl: "/assets/flags/th.svg", name: "Thái Lan" },
  MY: { flagUrl: "/assets/flags/my.svg", name: "Malaysia" },
  PH: { flagUrl: "/assets/flags/ph.svg", name: "Philippines" },
  AU: { flagUrl: "/assets/flags/au.svg", name: "Úc" },
  US: { flagUrl: "/assets/flags/us.svg", name: "Hoa Kỳ" },
  CA: { flagUrl: "/assets/flags/ca.svg", name: "Canada" },
  CU: { flagUrl: "/assets/flags/cu.svg", name: "Cuba" },
  BR: { flagUrl: "/assets/flags/br.svg", name: "Brazil" },
  AR: { flagUrl: "/assets/flags/ar.svg", name: "Argentina" },
  CL: { flagUrl: "/assets/flags/cl.svg", name: "Chile" },
  GB: { flagUrl: "/assets/flags/gb.svg", name: "Vương quốc Anh" },
  IE: { flagUrl: "/assets/flags/ie.svg", name: "Ireland" },
  ES: { flagUrl: "/assets/flags/es.svg", name: "Tây Ban Nha" },
  PT: { flagUrl: "/assets/flags/pt.svg", name: "Bồ Đào Nha" },
  NL: { flagUrl: "/assets/flags/nl.svg", name: "Hà Lan" },
  FR: { flagUrl: "/assets/flags/fr.svg", name: "Pháp" },
  DE: { flagUrl: "/assets/flags/de.svg", name: "Đức" },
  IT: { flagUrl: "/assets/flags/it.svg", name: "Ý" },
  PL: { flagUrl: "/assets/flags/pl.svg", name: "Ba Lan" },
  CZ: { flagUrl: "/assets/flags/cz.svg", name: "Séc" },
  SK: { flagUrl: "/assets/flags/sk.svg", name: "Slovakia" },
  SE: { flagUrl: "/assets/flags/se.svg", name: "Thụy Điển" },
  FI: { flagUrl: "/assets/flags/fi.svg", name: "Phần Lan" },
  DK: { flagUrl: "/assets/flags/dk.svg", name: "Đan Mạch" },
  EE: { flagUrl: "/assets/flags/ee.svg", name: "Estonia" },
  LT: { flagUrl: "/assets/flags/lt.svg", name: "Litva" },
  RO: { flagUrl: "/assets/flags/ro.svg", name: "Romania" },
  BG: { flagUrl: "/assets/flags/bg.svg", name: "Bulgaria" },
  RS: { flagUrl: "/assets/flags/rs.svg", name: "Serbia" },
  MD: { flagUrl: "/assets/flags/md.svg", name: "Moldova" },
  MK: { flagUrl: "/assets/flags/mk.svg", name: "Bắc Macedonia" },
  UA: { flagUrl: "/assets/flags/ua.svg", name: "Ukraine" },
  TR: { flagUrl: "/assets/flags/tr.svg", name: "Thổ Nhĩ Kỳ" },
  EU: { flagUrl: "/assets/flags/eu.svg", name: "Châu Âu" },
  CN: { flagUrl: "/assets/flags/cn.svg", name: "Trung Quốc" },
  TW: { flagUrl: "/assets/flags/tw.svg", name: "Đài Loan" },
  RU: { flagUrl: "/assets/flags/ru.svg", name: "Nga" },
  KZ: { flagUrl: "/assets/flags/kz.svg", name: "Kazakhstan" },
  EG: { flagUrl: "/assets/flags/eg.svg", name: "Ai Cập" },
  MA: { flagUrl: "/assets/flags/ma.svg", name: "Ma-rốc" },
  LB: { flagUrl: "/assets/flags/lb.svg", name: "Liban" },
  ZA: { flagUrl: "/assets/flags/za.svg", name: "Nam Phi" },
};

export function getCountryDisplay(code: string): {
  flagUrl: string | null;
  name: string;
} {
  return COUNTRY_INFO[code] ?? { flagUrl: null, name: code };
}

export const REGION_STYLES: Record<
  Region,
  { badge: string; dot: string; label: string }
> = {
  Pacific: {
    badge: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    dot: "bg-cyan-400",
    label: "VCT Pacific",
  },
  Americas: {
    badge: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    dot: "bg-orange-400",
    label: "VCT Americas",
  },
  EMEA: {
    badge: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    dot: "bg-purple-400",
    label: "VCT EMEA",
  },
  CN: {
    badge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    dot: "bg-rose-400",
    label: "VCT CN",
  },
};
