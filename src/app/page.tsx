import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { TeamRosterHub } from "@/components/TeamRosterHub";
import {
  getAllEvents,
  getAllPlayers,
  getTeamParticipations,
  getTeamRoster,
  getVct2027Teams,
} from "@/lib/vctQueries";

export default function HomePage() {
  const teams = getVct2027Teams();
  const teamItems = teams.map((team) => {
    const titles = getTeamParticipations(team.id).filter((p) => p.placementRank === 1);

    return {
      team,
      roster: getTeamRoster(team.id),
      titlesCount: titles.length,
      internationalTitles: titles.filter((p) => (p.event.category === "Champions" || p.event.category === "Masters")).length,
    };
  });

  return (
    <div className="space-y-12 sm:space-y-16">
      <section className="wiki-intro relative isolate overflow-hidden rounded-2xl border border-[#334052] px-6 py-10 sm:px-12 sm:py-16">
        <div className="wiki-intro-art" aria-hidden="true">2027</div>
        <div className="relative">
          <h1 className="font-display text-[clamp(1.75rem,6.2vw,5.25rem)] leading-[1.02] font-bold tracking-[-0.025em] uppercase text-white">
            VALORANT<br />
            Champions Tour<br />
            <span className="text-[#ff6572]">2027 Wiki</span>
          </h1>
          <p className="mt-6 max-w-[48ch] text-sm leading-relaxed text-[#d2dae5] sm:text-base">
            Wiki tiếng Việt do cộng đồng người hâm mộ thực hiện. Tra cứu đội hình VCT 2027,
            tìm hiểu hành trình của các tuyển thủ và xem lại thành tích VCT giai đoạn 2021–2026.
          </p>
          <a href="#doi-tuyen" className="mt-7 inline-flex min-h-11 items-center gap-3 rounded-md bg-[#ff6572] px-4 text-sm font-bold text-[#161016] transition-colors hover:bg-[#ff8a94]">
            Khám phá đội tuyển <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
      </section>

      <section id="doi-tuyen" aria-labelledby="doi-tuyen-title" className="scroll-mt-36 space-y-5 sm:scroll-mt-28">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h2 id="doi-tuyen-title" className="font-display text-4xl font-bold uppercase leading-none text-white">Đội tuyển VCT 2027</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#aab9cc]">
              Dữ liệu hiện có {teams.length} đội mùa 2027, {getAllPlayers().length} tuyển thủ và {getAllEvents().length} giải VCT chính thức (2021–2026).
            </p>
          </div>
          <Link href="/teams" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#ff8993] hover:underline">
            Danh mục đội tuyển <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <TeamRosterHub items={teamItems} />
      </section>
    </div>
  );
}
