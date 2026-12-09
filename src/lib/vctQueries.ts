import { EVENTS as MOCK_EVENTS, PARTICIPATIONS as MOCK_PARTICIPATIONS, PLAYERS, TEAMS } from "@/data/mockVctData";
import vctHistory from "@/data/vctHistory2021_2026.json";
import { EventCategory, Participation, Player, Region, Team, VctEvent } from "@/types/vct";

const HISTORY_EVENTS = vctHistory.events as VctEvent[];
const HISTORY_PARTICIPATIONS = vctHistory.participations as Participation[];

export function getAllEvents(): VctEvent[] {
  return HISTORY_EVENTS;
}

export interface EnrichedParticipation extends Participation {
  event: VctEvent;
  team: Team;
}

export interface BestPlacementSummary {
  category: EventCategory;
  bestRank: number | null;
  bestLabel: string | null;
  years: number[];
  eventLabels: string[];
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
  return TEAMS.filter((t) => t.isVct2027);
}

export function getAllTeams(): Team[] {
  return TEAMS;
}

export function getTeamById(id: string): Team | undefined {
  return TEAMS.find((t) => t.id === id);
}

export function getTeamRoster(teamId: string): Player[] {
  return PLAYERS.filter((p) => p.currentTeamId === teamId);
}

export function getAllPlayers(): Player[] {
  return PLAYERS;
}

export function getPlayerById(id: string): Player | undefined {
  return PLAYERS.find((p) => p.id === id);
}

export function getTeamParticipations(teamId: string): EnrichedParticipation[] {
  return HISTORY_PARTICIPATIONS.filter((p) => p.teamId === teamId)
    .map((p) => {
      const event = HISTORY_EVENTS.find((e) => e.id === p.eventId);
      const team = TEAMS.find((t) => t.id === p.teamId);
      if (!event || !team) return null;
      return { ...p, event, team };
    })
    .filter((item): item is EnrichedParticipation => item !== null)
    .sort((a, b) => b.event.year - a.event.year || a.placementRank - b.placementRank);
}

export function getPlayerParticipations(playerId: string): EnrichedParticipation[] {
  return MOCK_PARTICIPATIONS.filter((p) => p.rosterPlayerIds.includes(playerId))
    .map((p) => {
      const event = MOCK_EVENTS.find((e) => e.id === p.eventId);
      const team = TEAMS.find((t) => t.id === p.teamId);
      if (!event || !team) return null;
      return { ...p, event, team };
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
      titlesCount,
    };
  });
}

export function calculateAge(birthDate: string): number {
  const today = new Date("2026-12-09");
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export const COUNTRY_INFO: Record<string, { flagUrl: string; name: string }> = {
  VN: { flagUrl: "/assets/flags/vn.svg", name: "Việt Nam" },
  SG: { flagUrl: "/assets/flags/sg.svg", name: "Singapore" },
  KR: { flagUrl: "/assets/flags/kr.svg", name: "Hàn Quốc" },
  JP: { flagUrl: "/assets/flags/jp.svg", name: "Nhật Bản" },
  ID: { flagUrl: "/assets/flags/id.svg", name: "Indonesia" },
  TH: { flagUrl: "/assets/flags/th.svg", name: "Thái Lan" },
  MY: { flagUrl: "/assets/flags/my.svg", name: "Malaysia" },
  US: { flagUrl: "/assets/flags/us.svg", name: "Hoa Kỳ" },
  BR: { flagUrl: "/assets/flags/br.svg", name: "Brazil" },
  AR: { flagUrl: "/assets/flags/ar.svg", name: "Argentina" },
  CL: { flagUrl: "/assets/flags/cl.svg", name: "Chile" },
  GB: { flagUrl: "/assets/flags/gb.svg", name: "Vương quốc Anh" },
  ES: { flagUrl: "/assets/flags/es.svg", name: "Tây Ban Nha" },
  NL: { flagUrl: "/assets/flags/nl.svg", name: "Hà Lan" },
  FR: { flagUrl: "/assets/flags/fr.svg", name: "Pháp" },
  TR: { flagUrl: "/assets/flags/tr.svg", name: "Thổ Nhĩ Kỳ" },
  EU: { flagUrl: "/assets/flags/eu.svg", name: "Châu Âu" },
  CN: { flagUrl: "/assets/flags/cn.svg", name: "Trung Quốc" },
  RU: { flagUrl: "/assets/flags/ru.svg", name: "Nga" },
  MA: { flagUrl: "/assets/flags/ma.svg", name: "Ma-rốc" },
  LT: { flagUrl: "/assets/flags/lt.svg", name: "Litva" },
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
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    dot: "bg-amber-400",
    label: "VCT Americas",
  },
  EMEA: {
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    dot: "bg-emerald-400",
    label: "VCT EMEA",
  },
  CN: {
    badge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    dot: "bg-rose-400",
    label: "VCT CN",
  },
};
