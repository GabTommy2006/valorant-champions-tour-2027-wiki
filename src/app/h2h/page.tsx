import type { Metadata } from "next";
import h2hData from "@/data/vctH2H2021_2026.json";
import {
  H2HComparator,
  type H2HMatch,
  type H2HPerformer,
  type H2HTeamSummary,
} from "@/components/H2HComparator";
import {
  getAllPlayers,
  getAllTeams,
  getBestPlacements,
  getCountryDisplay,
  getTeamParticipations,
} from "@/lib/vctQueries";

export const metadata: Metadata = {
  title: "So sánh Đối đầu (H2H) | VCT 2027 Wiki",
  description:
    "Tra cứu lịch sử đối đầu, danh hiệu và chỉ số tuyển thủ của các đội VCT giai đoạn 2021–2026.",
};

export default function H2HPage() {
  const teams: H2HTeamSummary[] = getAllTeams().map((team) => {
    const parts = getTeamParticipations(team.id);
    const titles = parts.filter((p) => p.placementRank === 1);
    const { flagUrl, name } = getCountryDisplay(team.country);
    return {
      team,
      countryFlag: flagUrl && team.country !== "EU" && team.country !== "UN" ? { url: flagUrl, name } : null,
      totalTitles: titles.length,
      championsTitles: titles.filter((p) => p.event.category === "Champions").length,
      mastersTitles: titles.filter((p) => p.event.category === "Masters").length,
      regionalTitles: titles.filter((p) => p.event.category === "Regional").length,
      bestPlacements: getBestPlacements(parts),
    };
  });

  const playerIdByIgn: Record<string, string> = {};
  for (const p of getAllPlayers()) {
    playerIdByIgn[p.ign.toLowerCase()] = p.id;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-white">
          So sánh Đối đầu <span className="text-[#ff6572]">(H2H)</span>
        </h1>
        <p className="mt-1 text-sm text-[#aab9cc]">
          Chọn hai đội để xem kết quả đối đầu tại VCT giai đoạn 2021–2026.
        </p>
      </div>

      <H2HComparator
        teams={teams}
        matches={h2hData.matches as H2HMatch[]}
        topPerformers={h2hData.topPerformers as Record<string, H2HPerformer[]>}
        playerIdByIgn={playerIdByIgn}
      />
    </div>
  );
}
