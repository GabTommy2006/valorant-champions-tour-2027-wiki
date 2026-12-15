import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronDown, Swords } from "lucide-react";
import type { H2HMatch } from "@/components/H2HComparator";
import { wikiAssets } from "@/data/wikiAssets";
import type { Team } from "@/types/vct";

export function MatchHeadToHead({ teams, colors, matches }: {
  teams: [Team | null, Team | null];
  colors: [string, string];
  matches: H2HMatch[];
}) {
  const [year, setYear] = useState("all");
  const [teamA, teamB] = teams;
  const groups = new Map<number, H2HMatch[]>();
  for (const match of matches) {
    const yearMatches = groups.get(match.year) ?? [];
    yearMatches.push(match);
    groups.set(match.year, yearMatches);
  }
  const years = [...groups.keys()].sort((a, b) => b - a);
  const visibleYears = years.filter((value) => year === "all" || String(value) === year);
  const visibleCount = visibleYears.reduce((count, value) => count + (groups.get(value)?.length ?? 0), 0);
  const wins = teams.map((team) => matches.filter((match) => match.winnerId === team?.id).length);
  const totalWins = wins[0] + wins[1];

  return (
    <section aria-labelledby="match-h2h-heading" className="min-w-0 space-y-5 rounded-2xl border border-[#293545] bg-[#121b24] p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="match-h2h-heading" className="flex items-center gap-2 font-display text-xl font-bold text-white sm:text-2xl">
            <Swords size={21} className="shrink-0 text-[#ff6572]" aria-hidden="true" />
            Lịch sử đối đầu
          </h2>
          <p className="mt-1 text-sm text-[#aab9cc]">VCT 2021–2026</p>
        </div>
        <Link href="/h2h" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#425269] px-3 text-sm font-semibold text-[#e1e9f4] hover:bg-[#243243] focus-visible:outline-2 focus-visible:outline-[#ff8993]">
          Mở trang Đối đầu H2H <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>

      {!teamA || !teamB ? (
        <p className="rounded-xl border border-[#293545] bg-[#0e151d] p-4 text-sm text-[#aab9cc]">Lịch sử đối đầu sẽ hiện khi xác định được cả hai đội.</p>
      ) : matches.length === 0 ? (
        <p className="rounded-xl border border-[#293545] bg-[#0e151d] p-4 text-sm text-[#aab9cc]">Chưa ghi nhận trận đối đầu giữa {teamA.name} và {teamB.name} trong dữ liệu VCT 2021–2026.</p>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-[#344356] bg-[#0e151d]">
            <div className="grid grid-cols-2 divide-x divide-[#344356]">
              {[teamA, teamB].map((team, index) => {
                const logo = wikiAssets.teamLogos[team.id];
                return (
                  <div key={team.id} className="flex min-w-0 flex-col items-center gap-1 p-3 text-center sm:p-5"
                    style={{ backgroundImage: `radial-gradient(ellipse at top, color-mix(in srgb, ${colors[index]} 24%, transparent), transparent 80%)` }}>
                    <div className="grid size-14 place-items-center sm:size-18">
                      {logo ? <Image src={logo} alt="" width={72} height={72} unoptimized className="size-full object-contain p-1" /> : <span className="font-bold text-white">{team.tag}</span>}
                    </div>
                    <p className="break-words text-sm font-semibold text-[#e1e9f4] sm:text-base">{team.name}</p>
                    <p className="mt-auto font-display text-4xl leading-none font-bold tabular-nums text-white">{wins[index]}</p>
                    <p className="text-sm text-[#aab9cc]">trận thắng</p>
                  </div>
                );
              })}
            </div>
            {totalWins > 0 && (
              <div aria-hidden="true" className="flex h-2 bg-[#293545]">
                {wins.map((count, index) => (
                  <div key={index} style={{ width: `${count / totalWins * 100}%`, backgroundColor: colors[index] }} />
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p aria-live="polite" className="text-sm font-semibold tabular-nums text-[#d8e0ec]">
              {year === "all" ? `${matches.length} trận đã gặp` : `${visibleCount} / ${matches.length} trận`}
            </p>
            {years.length > 1 && (
              <label className="group relative isolate inline-flex w-full min-w-40 sm:w-auto">
                <span className="sr-only">Lọc lịch sử đối đầu theo năm</span>
                <CalendarDays size={16} aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-[#ff8993]" />
                <select value={year} onChange={(event) => setYear(event.target.value)}
                  className={`min-h-11 w-full cursor-pointer appearance-none rounded-lg border bg-[#0e151d] bg-gradient-to-r from-[#ff6572]/10 to-transparent py-2 pr-9 pl-9 font-display text-sm font-bold tabular-nums text-white scheme-dark hover:border-[#ff8993]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8993] motion-safe:transition-colors ${year === "all" ? "border-[#425269]" : "border-[#ff8993]/65"}`}>
                  <option value="all">Tất cả các năm</option>
                  {years.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[#aab9cc] group-hover:text-[#ff8993]" />
              </label>
            )}
          </div>

          <div className="space-y-3">
            {visibleYears.map((value) => (
              <div key={value} className="overflow-hidden rounded-xl border border-[#293545]">
                <h3 className="border-b border-[#293545] bg-[#17222e] px-3 py-2 font-display text-base font-bold text-white sm:px-4">{value}</h3>
                <ul className="divide-y divide-[#293545] bg-[#0e151d]">
                  {groups.get(value)?.map((match) => {
                    const first = match.teamA === teamA.id;
                    const scoreA = first ? match.scoreA : match.scoreB;
                    const scoreB = first ? match.scoreB : match.scoreA;
                    const winner = [teamA, teamB].find((team) => team.id === match.winnerId);
                    const icon = match.category === "Regional"
                      ? wikiAssets.regionIcons[match.region]
                      : wikiAssets.categoryIcons[match.category];
                    return (
                      <li key={match.id} className="grid gap-2 px-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4 sm:px-4">
                        <div className="flex min-w-0 items-center gap-2.5">
                          {icon && <Image src={icon} width={28} height={28} alt="" unoptimized className="size-7 shrink-0 object-contain" />}
                          <div>
                            <p className="text-sm font-semibold text-white">{match.eventName}</p>
                            <p className="mt-0.5 text-xs text-[#aab9cc]">{[match.stage, match.matchType].filter(Boolean).join(" · ")}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:flex-col sm:items-end">
                          <p className="inline-flex items-center gap-2 rounded-md bg-[#17222e] px-2.5 py-1 font-display text-base font-bold tabular-nums text-[#d8e0ec]">
                            <span className={winner?.id === teamA.id ? "text-emerald-200" : undefined}>{teamA.tag} {scoreA}</span>
                            <span aria-hidden="true">–</span>
                            <span className={winner?.id === teamB.id ? "text-emerald-200" : undefined}>{scoreB} {teamB.tag}</span>
                          </p>
                          {winner && <span className="text-xs font-semibold text-emerald-200">{winner.tag} thắng</span>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
