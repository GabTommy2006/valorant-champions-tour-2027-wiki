import Image from "next/image";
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

const featuredPlayers = [
  { id: "sato", name: "Sato" },
  { id: "f0rsaken", name: "f0rsakeN" },
  { id: "tenz", name: "TenZ" },
  { id: "lukxo", name: "lukxo" },
];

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
      <section className="wiki-intro relative isolate grid items-center gap-7 overflow-hidden rounded-2xl border border-[#334052] px-6 pt-10 sm:px-12 sm:pt-14 lg:grid-cols-[minmax(0,44fr)_minmax(0,56fr)] lg:items-end lg:gap-0 lg:pr-4">
        <div className="relative z-10 lg:pb-14">
          <h1 className="font-display text-[clamp(1.75rem,6.2vw,5.25rem)] leading-[1.02] font-bold tracking-[-0.025em] uppercase text-white lg:text-[clamp(2.75rem,4.55vw,5.25rem)]">
            VALORANT<br />
            Champions Tour<br />
            <span className="text-[#ff6572]">2027 Wiki</span>
          </h1>
          <p className="mt-6 max-w-[48ch] text-sm leading-relaxed text-[#d2dae5] sm:text-base">
            Wiki tiếng Việt do cộng đồng người hâm mộ thực hiện. Tra cứu đội hình VCT 2027,
            tìm hiểu hành trình của các tuyển thủ và xem lại thành tích VCT giai đoạn 2021–2026.
          </p>
          <a href="#doi-tuyen" className="group mt-7 inline-flex min-h-12 items-stretch rounded-md bg-[#ff6572] text-sm font-bold text-[#161016] hover:bg-[#ff939b] hover:shadow-[0_6px_18px_#ff46553d] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#101014] motion-safe:transition-[background-color,box-shadow,transform] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0">
            <span className="flex items-center px-4 py-2.5">Khám phá đội tuyển</span>
            <span aria-hidden="true" className="grid w-12 shrink-0 place-items-center border-l border-[#161016]/20">
              <ArrowDown size={19} className="motion-safe:transition-transform motion-safe:group-hover:translate-y-0.5" />
            </span>
          </a>
        </div>
        <div className="wiki-intro-lineup lg:-mt-14 lg:grid lg:content-end lg:self-stretch">
          <svg className="wiki-intro-art" viewBox="0 0 600 316" preserveAspectRatio="none" aria-hidden="true">
            <text x="26" y="305" textLength="546" lengthAdjust="spacingAndGlyphs">
              2027
            </text>
          </svg>
          <ul aria-label="Tuyển thủ nổi bật" className="wiki-intro-portraits">
            {featuredPlayers.map(({ id, name }) => (
              <li key={id} className={`wiki-intro-portrait wiki-intro-portrait--${id}`}>
                <Image
                  src={`/assets/players/${id}.png`}
                  width={200}
                  height={200}
                  alt={name}
                  unoptimized
                  loading="eager"
                  className="block h-auto w-full"
                />
              </li>
            ))}
          </ul>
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
          <Link href="/teams" className="group inline-flex min-h-11 items-center gap-3 rounded-lg border border-[#a74d5c] bg-[#ff6572]/12 px-4 text-sm font-semibold text-[#ffb2ba] transition-colors hover:border-[#ff8993] hover:bg-[#ff6572]/22 hover:text-white">
            Danh mục đội tuyển
            <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
          </Link>
        </div>
        <TeamRosterHub items={teamItems} />
      </section>
    </div>
  );
}
