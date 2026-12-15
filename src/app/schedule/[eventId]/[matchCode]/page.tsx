import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MatchDetailView } from "@/components/MatchDetailView";
import { createTripleEliminationTemplate } from "@/data/kickoff2027Bracket";
import h2hData from "@/data/vctH2H2021_2026.json";
import {
  EVENT_ID_TO_REGION,
  getKickoffMatchDetail,
} from "@/lib/kickoffDb";
import {
  getAllPlayers,
  getPlayerTopAgents,
  getTeamById,
  getTeamCoaches,
  getTeamRoster,
} from "@/lib/vctQueries";
import type { H2HMatch } from "@/components/H2HComparator";

export const metadata: Metadata = {
  title: "Chi tiết trận đấu VCT 2027 | VCT 2027 Wiki",
  description:
    "Chi tiết trận đấu VCT 2027: tỷ số, cấm chọn bản đồ (Map Veto), chỉ số tuyển thủ (Scoreboard), đội hình ra sân và lịch sử đối đầu H2H.",
};

export function generateStaticParams() {
  const eventIds = Object.keys(EVENT_ID_TO_REGION);
  const template = createTripleEliminationTemplate();
  const params: Array<{ eventId: string; matchCode: string }> = [];

  for (const eventId of eventIds) {
    for (const m of template) {
      params.push({ eventId, matchCode: m.id });
    }
  }

  return params;
}

type MatchPageParams = Promise<{ eventId: string; matchCode: string }>;

export default function MatchDetailPage({
  params,
}: {
  params: MatchPageParams;
}) {
  return (
    <Suspense
      fallback={
        <p role="status" className="text-sm text-[#aab9cc]">
          Đang tải chi tiết trận đấu…
        </p>
      }
    >
      <MatchDetailContent params={params} />
    </Suspense>
  );
}

async function MatchDetailContent({ params }: { params: MatchPageParams }) {
  const { eventId, matchCode } = await params;
  const match = await getKickoffMatchDetail(eventId, matchCode);

  if (!match) {
    notFound();
  }

  const teamA = match.teamAId ? getTeamById(match.teamAId) ?? null : null;
  const teamB = match.teamBId ? getTeamById(match.teamBId) ?? null : null;

  const rosterA = teamA ? getTeamRoster(teamA.id) : [];
  const rosterB = teamB ? getTeamRoster(teamB.id) : [];
  const coachesA = teamA ? getTeamCoaches(teamA.id) : [];
  const coachesB = teamB ? getTeamCoaches(teamB.id) : [];

  const topAgentsByPlayerId: Record<string, string[]> = {};
  for (const p of [...rosterA, ...rosterB]) {
    topAgentsByPlayerId[p.id] = getPlayerTopAgents(p.id).slice(0, 3);
  }

  const allH2H = (h2hData as { matches: H2HMatch[] }).matches ?? [];
  const h2hMatches =
    teamA && teamB
      ? allH2H
          .filter(
            (m) =>
              (m.teamA === teamA.id && m.teamB === teamB.id) ||
              (m.teamA === teamB.id && m.teamB === teamA.id)
          )
          .sort((a, b) => b.year - a.year)
      : [];

  const playerIdByIgn: Record<string, string> = {};
  const playerCountryByIgn: Record<string, string> = {};
  if (match.playerStats.length > 0) {
    const neededIgns = new Set(
      match.playerStats.map((row) => row.playerName.toLowerCase())
    );
    for (const p of getAllPlayers()) {
      const key = p.ign.toLowerCase();
      if (neededIgns.has(key)) {
        playerIdByIgn[key] = p.id;
        playerCountryByIgn[key] = p.country;
      }
    }
  }

  return (
    <MatchDetailView
      match={match}
      teamA={teamA}
      teamB={teamB}
      rosterA={rosterA}
      rosterB={rosterB}
      coachesA={coachesA}
      coachesB={coachesB}
      topAgentsByPlayerId={topAgentsByPlayerId}
      h2hMatches={h2hMatches}
      playerIdByIgn={playerIdByIgn}
      playerCountryByIgn={playerCountryByIgn}
    />
  );
}
