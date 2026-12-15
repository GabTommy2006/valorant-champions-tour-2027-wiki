import type { Metadata } from "next";
import { KickoffScheduleHub } from "@/components/KickoffScheduleHub";
import { getAllKickoffMatchesByRegion } from "@/lib/kickoffDb";
import { getAllTeams } from "@/lib/vctQueries";
import type { Team } from "@/types/vct";

export const metadata: Metadata = {
  title: "Lịch thi đấu VCT 2027 | VCT 2027 Wiki",
  description:
    "Lịch thi đấu và nhánh đấu Triple Elimination của 4 giải VCT Kickoff 2027 (Pacific, Americas, EMEA, CN) tranh 3 vé dự VCT Masters Seoul 2027.",
};

export default async function SchedulePage() {
  const teamsById: Record<string, Team> = {};
  for (const team of getAllTeams()) {
    teamsById[team.id] = team;
  }

  const matchesByRegion = await getAllKickoffMatchesByRegion();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-white">
          Lịch thi đấu <span className="text-[#ff6572]">VCT 2027</span>
        </h1>
        <p className="mt-1 text-sm text-[#aab9cc]">
          Theo dõi nhánh đấu Triple Elimination (30 trận) và lịch thi đấu của 4 giải VCT Kickoff 2027 tranh suất dự <strong>VCT Masters Seoul 2027</strong>.
        </p>
      </div>

      <KickoffScheduleHub teamsById={teamsById} matchesByRegion={matchesByRegion} />
    </div>
  );
}
