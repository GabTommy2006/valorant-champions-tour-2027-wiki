import { TeamRosterHub } from "@/components/TeamRosterHub";
import {
  getAllTeams,
  getTeamParticipations,
  getTeamRoster,
} from "@/lib/vctQueries";

export default function TeamsPage() {
  const teams = getAllTeams();

  const teamItems = teams.map((team) => {
    const participations = getTeamParticipations(team.id);
    const titlesCount = participations.filter((p) => p.placementRank === 1).length;
    const internationalTitles = participations.filter(
      (p) =>
        p.placementRank === 1 &&
        (p.event.category === "Champions" || p.event.category === "Masters")
    ).length;

    return {
      team,
      roster: getTeamRoster(team.id),
      titlesCount,
      internationalTitles,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-3xl uppercase tracking-wide text-white">
          Danh sách Đội tuyển VCT
        </h1>
        <p className="text-sm text-[#8b9bb4] mt-1">
          Tra cứu đội hình VCT 2027 hoặc bật bộ lọc để xem thêm các đội tuyển lịch sử (2021–2026).
        </p>
      </div>

      <TeamRosterHub items={teamItems} showLegacyToggle />
    </div>
  );
}
