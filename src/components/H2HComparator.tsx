"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeftRight, Award, Check, ChevronDown, Shuffle, Swords, Trophy, X } from "lucide-react";
import teamProfileColors from "@/data/teamProfileColors.json";
import { wikiAssets } from "@/data/wikiAssets";
import { normalizeSearch } from "@/lib/normalizeSearch";
import { RegionFilter } from "@/components/RegionFilter";
import { TeamHistorySwitch } from "@/components/TeamHistorySwitch";
import type { BestPlacementSummary } from "@/lib/vctQueries";
import type { EventCategory, Region, Team } from "@/types/vct";

export interface H2HMatch {
  id: string;
  year: number;
  eventId: string;
  eventName: string;
  category: EventCategory;
  region: Region | "International";
  stage: string;
  matchType: string;
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  winnerId: string;
}

export interface H2HPerformer {
  ign: string;
  teamId: string;
  matches: number;
  avgRating: number | null;
  avgAcs: number | null;
  avgKd: number | null;
}

export interface H2HTeamSummary {
  team: Team;
  countryFlag: { url: string; name: string } | null;
  totalTitles: number;
  championsTitles: number;
  mastersTitles: number;
  regionalTitles: number;
  bestPlacements: BestPlacementSummary[];
}

interface H2HComparatorProps {
  teams: H2HTeamSummary[];
  matches: H2HMatch[];
  topPerformers: Record<string, H2HPerformer[]>;
  playerIdByIgn: Record<string, string>;
}

const palettes = teamProfileColors as Partial<Record<string, string[]>>;
const regions: Region[] = ["Pacific", "Americas", "EMEA", "CN"];
const scopes = [
  { id: "all", label: "Tất cả giải" },
  { id: "international", label: "Quốc tế" },
  { id: "regional", label: "Khu vực" },
] as const;

function getTeamColor(team: Team): string {
  return palettes[team.id]?.[0] ?? team.logoColor;
}

function getPairKey(a: string, b: string): string {
  return a < b ? `${a}__${b}` : `${b}__${a}`;
}

function TeamPicker({ side, teams, selected, opponent, onChange }: {
  side: "A" | "B";
  teams: H2HTeamSummary[];
  selected: Team;
  opponent: string;
  onChange: (id: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [regionFilter, setRegionFilter] = useState<Region | "All">("All");
  const term = normalizeSearch(query.trim());
  const matching = teams.filter(({ team }) =>
    (team.isVct2027 || showHistory) &&
    (regionFilter === "All" || team.region === regionFilter) &&
    [team.name, team.tag, ...team.aliases.flatMap(({ name, tag }) => [name, tag])]
      .some((name) => normalizeSearch(name).includes(term))
  );
  const logo = wikiAssets.teamLogos[selected.id];

  return (
    <div className="min-w-0">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setQuery("");
          setShowHistory(!selected.isVct2027);
          setRegionFilter("All");
          dialog.current?.showModal();
          search.current?.focus();
        }}
        className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-xl border border-[#596b81] bg-[#0b1117] px-3 py-2 text-left text-white hover:border-[#ff8993] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8993]"
      >
        {logo && <Image src={logo} width={32} height={32} alt="" unoptimized className="size-8 shrink-0 object-contain" />}
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-[#aab9cc]">Đội tuyển {side}</span>
          <span className="block break-words font-semibold">{selected.name}</span>
        </span>
        <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-[#aab9cc]" />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`h2h-picker-${side}`}
        className="fixed inset-0 m-auto max-h-[min(88dvh,50rem)] w-[calc(100%-1.5rem)] max-w-4xl overflow-y-auto overscroll-contain rounded-2xl border border-[#596b81] bg-[#101720] text-white backdrop:bg-black/75"
      >
        <div className="sticky top-0 z-10 space-y-3 border-b border-[#293545] bg-[#101720] p-4 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id={`h2h-picker-${side}`} className="font-display text-xl font-bold">Chọn đội tuyển {side}</h2>
            <button type="button" aria-label="Đóng bảng chọn đội" onClick={() => dialog.current?.close()} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg border border-[#596b81] hover:bg-white/10">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <input
            ref={search}
            type="search"
            aria-label={`Tìm đội ${side} theo tên hoặc tag`}
            placeholder="Tìm theo tên hoặc tag"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-h-11 w-full rounded-lg border border-[#596b81] bg-[#0b1117] px-3 text-base text-white placeholder:text-[#aab9cc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8993]"
          />
          <div className="flex flex-wrap items-center gap-3">
            <RegionFilter value={regionFilter} onChange={setRegionFilter} />
            <TeamHistorySwitch checked={showHistory} onChange={setShowHistory} label="Hiện đội ngoài mùa 2027" />
          </div>
        </div>
        <div className="space-y-5 p-4 sm:px-6">
          {!matching.length && <p role="status" className="py-4 text-sm text-[#d8e0ec]">Không tìm thấy đội phù hợp.</p>}
          {regions.map((region) => {
            const options = matching.filter(({ team }) => team.region === region);
            if (!options.length) return null;

            return (
              <section key={region} data-region={region} className="h2h-picker-region space-y-2.5">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-white">
                  <Image src={wikiAssets.regionIcons[region]} width={22} height={22} alt="" unoptimized className="size-5 object-contain" />
                  VCT {region}
                </h3>
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {options.map(({ team }) => {
                    const teamLogo = wikiAssets.teamLogos[team.id];
                    const isSelected = team.id === selected.id;
                    const isOpponent = team.id === opponent;

                    return (
                      <li key={team.id} className="min-w-0">
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          disabled={isOpponent}
                          onClick={() => {
                            onChange(team.id);
                            dialog.current?.close();
                          }}
                          className="h2h-picker-card relative flex h-full min-h-32 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 text-center text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-default disabled:opacity-55"
                        >
                          {isSelected && <Check aria-hidden="true" size={16} className="absolute top-2 right-2" />}
                          {teamLogo ? <Image src={teamLogo} width={48} height={48} alt="" unoptimized className="size-12 object-contain" /> : <span className="grid h-12 place-items-center font-display text-lg font-bold">{team.tag}</span>}
                          <span className="text-sm leading-tight font-semibold [overflow-wrap:anywhere]">{team.name}</span>
                          <span className="text-xs text-[#d8e0ec]">{isOpponent ? "Đã chọn bên kia" : team.isVct2027 ? team.tag : "Ngoài mùa 2027"}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </dialog>
    </div>
  );
}

export function H2HComparator({
  teams,
  matches,
  topPerformers,
  playerIdByIgn,
}: H2HComparatorProps) {
  const [teamAId, setTeamAId] = useState<string>("prx");
  const [teamBId, setTeamBId] = useState<string>("geng");
  const [scope, setScope] = useState<"all" | "international" | "regional">("all");

  const teamMap = useMemo(
    () => new Map(teams.map((item) => [item.team.id, item])),
    [teams]
  );

  const teamA = teamMap.get(teamAId) ?? teams[0];
  const teamB = teamMap.get(teamBId) ?? teams[1];

  const scopedMatches = useMemo(() => matches.filter((match) =>
    scope === "all" || (scope === "regional" ? match.category === "Regional" : match.category !== "Regional")
  ), [matches, scope]);
  const activePairs = useMemo(() => [...new Set(scopedMatches.map((match) =>
    getPairKey(match.teamA, match.teamB)
  ))], [scopedMatches]);
  const pairKey = getPairKey(teamA.team.id, teamB.team.id);
  const h2hMatches = useMemo(() => scopedMatches.filter((match) =>
    getPairKey(match.teamA, match.teamB) === pairKey
  ), [scopedMatches, pairKey]);
  const matchesByYear = new Map<number, H2HMatch[]>();
  for (const match of h2hMatches) {
    const yearMatches = matchesByYear.get(match.year) ?? [];
    yearMatches.push(match);
    matchesByYear.set(match.year, yearMatches);
  }
  const scopeLabel = scopes.find(({ id }) => id === scope)?.label;

  const stats = useMemo(() => {
    let winsA = 0;
    let winsB = 0;
    for (const m of h2hMatches) {
      if (m.winnerId === teamA.team.id) winsA++;
      else if (m.winnerId === teamB.team.id) winsB++;
    }
    const total = winsA + winsB;
    const pctA = total > 0 ? Math.round((winsA / total) * 100) : 50;
    const pctB = total > 0 ? 100 - pctA : 50;
    return { winsA, winsB, total, pctA, pctB };
  }, [h2hMatches, teamA.team.id, teamB.team.id]);

  const performers = useMemo(() => {
    return topPerformers[getPairKey(teamA.team.id, teamB.team.id)] ?? [];
  }, [topPerformers, teamA.team.id, teamB.team.id]);

  function handleRandomPair() {
    if (activePairs.length === 0) return;
    const currentKey = getPairKey(teamAId, teamBId);
    const pool = activePairs.filter((key) => key !== currentKey);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? activePairs[0];
    const [first, second] = pick.split("__");
    setTeamAId(first);
    setTeamBId(second);
  }

  function handleSwap() {
    setTeamAId(teamBId);
    setTeamBId(teamAId);
  }

  const colorA = getTeamColor(teamA.team);
  const colorB = getTeamColor(teamB.team);
  const logoA = wikiAssets.teamLogos[teamA.team.id];
  const logoB = wikiAssets.teamLogos[teamB.team.id];

  return (
    <div className="space-y-8">
      {/* Selector Bar */}
      <section className="rounded-2xl border border-[#293545] bg-[#121b24] p-4 sm:p-6 space-y-4">
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <TeamPicker side="A" teams={teams} selected={teamA.team} opponent={teamB.team.id} onChange={setTeamAId} />
          <TeamPicker side="B" teams={teams} selected={teamB.team} opponent={teamA.team.id} onChange={setTeamBId} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleSwap} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#596b81] px-3 text-sm font-semibold text-white hover:border-[#ff8993]">
            <ArrowLeftRight size={16} aria-hidden="true" />
            Đổi bên
          </button>
          <button type="button" onClick={handleRandomPair} disabled={!activePairs.length} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#d8e0ec] hover:bg-white/10 disabled:cursor-default disabled:opacity-50">
            <Shuffle size={16} aria-hidden="true" />
            Ngẫu nhiên
          </button>
        </div>

        {/* Scope Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1f2d3a] pt-3">
          <div role="group" aria-label="Lọc cấp giải đấu" className="flex flex-wrap gap-1.5">
            {scopes.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={scope === opt.id}
                onClick={() => setScope(opt.id)}
                className={`min-h-11 cursor-pointer rounded-md px-3 text-xs font-semibold transition-colors ${
                  scope === opt.id
                    ? "bg-[#ff6572] text-[#161016]"
                    : "bg-[#172330] text-[#aab9cc] hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p role="status" className="text-sm text-[#aab9cc]">
            {teamA.team.tag} – {teamB.team.tag} · {scopeLabel} · <strong className="text-white">{h2hMatches.length} trận</strong>
          </p>
        </div>
      </section>

      <section aria-labelledby="h2h-score" className="overflow-hidden rounded-2xl border border-[#293545] bg-[#121b24]">
        <h2 id="h2h-score" className="sr-only">Tổng kết đối đầu</h2>
        <div
          className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-3 py-6 sm:gap-6 sm:p-9"
          style={{
            background: `linear-gradient(110deg, ${colorA}52 0%, #121b24 46%, #121b24 54%, ${colorB}52 100%)`,
          }}
        >
          {[
            { team: teamA.team, flag: teamA.countryFlag, logo: logoA, color: colorA, wins: stats.winsA, rate: stats.pctA },
            { team: teamB.team, flag: teamB.countryFlag, logo: logoB, color: colorB, wins: stats.winsB, rate: stats.pctB },
          ].map(({ team, flag, logo, color, wins, rate }, index) => (
            <div key={team.id} className={`flex min-w-0 flex-col items-center gap-3 text-center ${index === 0 ? "col-start-1 row-start-1" : "col-start-3 row-start-1"}`}>
              <Link href={`/teams/${team.id}`} className="group flex max-w-full flex-col items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff8993]">
                <span
                  className="relative block size-[clamp(4rem,17vw,9.5rem)] rounded-2xl border bg-[#0b1117]"
                  style={{ borderColor: `color-mix(in srgb, ${color} 62%, #596b81)` }}
                >
                  <span className="absolute inset-2.5 grid min-w-0 place-items-center overflow-hidden sm:inset-5">
                    {logo ? (
                      <Image src={logo} width={144} height={144} alt="" unoptimized className="absolute inset-0 size-full object-contain" />
                    ) : (
                      <span className="max-w-full text-center font-display text-sm font-bold [overflow-wrap:anywhere] sm:text-lg">{team.tag}</span>
                    )}
                  </span>
                  {flag && (
                    <span className="absolute -right-2 -bottom-1.5 rounded-md border border-white/25 bg-[#0b1117] p-0.5 sm:-right-2.5 sm:-bottom-2 sm:p-1" title={flag.name}>
                      <Image src={flag.url} width={36} height={25} alt={flag.name} unoptimized className="h-5 w-7 rounded-[2px] object-cover sm:h-[25px] sm:w-9" />
                    </span>
                  )}
                </span>
                <span className="font-display text-sm leading-tight font-bold text-white [overflow-wrap:anywhere] group-hover:text-[#ffb2ba] sm:text-2xl">{team.name}</span>
              </Link>
              <p className="flex flex-col items-center gap-1">
                <strong className="font-display text-4xl leading-none font-bold text-white tabular-nums sm:text-7xl">{wins}</strong>
                <span className="text-sm font-semibold text-[#d8e0ec]">trận thắng</span>
                {stats.total > 0 && <span className="text-sm text-[#aab9cc]">{rate}%</span>}
              </p>
            </div>
          ))}
          <div className="col-start-2 row-start-1 flex flex-col items-center gap-1 text-center">
            <Swords aria-hidden="true" className="size-5 text-[#ff8993] sm:size-8" />
            <p className="text-xs font-semibold whitespace-nowrap text-[#d8e0ec] sm:text-sm">{h2hMatches.length} trận</p>
          </div>
        </div>

        {stats.total > 0 && (
          <div aria-hidden="true" className="flex h-2.5 w-full overflow-hidden bg-[#0b1117]">
            <div style={{ width: `${stats.pctA}%`, backgroundColor: colorA }} className="motion-safe:transition-[width] motion-safe:duration-300" />
            <div style={{ width: `${stats.pctB}%`, backgroundColor: colorB }} className="motion-safe:transition-[width] motion-safe:duration-300" />
          </div>
        )}
      </section>

      <section className="space-y-3" aria-labelledby="h2h-history">
        <h2 id="h2h-history" className="flex items-center gap-2 font-display text-xl font-bold text-white">
          <Swords aria-hidden="true" className="size-5 text-[#ff6572]" />
          Lịch sử đối đầu ({h2hMatches.length} trận)
        </h2>
        {h2hMatches.length === 0 ? (
          <div className="rounded-xl border border-[#293545] bg-[#121b24] p-5">
            <p className="text-sm text-[#d8e0ec]">Không có trận trong phạm vi đã chọn.</p>
            {scope !== "all" && (
              <button type="button" onClick={() => setScope("all")} className="mt-2 min-h-11 cursor-pointer text-sm font-semibold text-[#ff8993] underline underline-offset-4">
                Xem tất cả giải
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {[...matchesByYear].map(([year, yearMatches]) => (
              <div key={year} className="overflow-hidden rounded-xl border border-[#293545] bg-[#121b24]">
                <h3 className="border-b border-[#293545] bg-[#0e161e] px-4 py-2 font-display text-base font-bold tabular-nums text-white">{year}</h3>
                <ul className="divide-y divide-[#293545]">
                  {yearMatches.map((match) => {
                    const isAFirst = match.teamA === teamA.team.id;
                    const scoreA = isAFirst ? match.scoreA : match.scoreB;
                    const scoreB = isAFirst ? match.scoreB : match.scoreA;
                    const icon = match.category === "Regional" ? wikiAssets.regionIcons[match.region] : wikiAssets.categoryIcons[match.category];

                    return (
                      <li key={match.id} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          {icon && <Image src={icon} width={24} height={24} alt="" unoptimized className="size-6 shrink-0 object-contain" />}
                          <div>
                            <p className="text-sm font-semibold text-white">{match.eventName}</p>
                            <p className="mt-0.5 text-xs text-[#aab9cc]">{match.stage} · {match.matchType}</p>
                          </div>
                        </div>
                        <p className="inline-flex items-center gap-2 rounded-md bg-[#0b1117] px-2.5 py-1.5 font-display text-base font-bold tabular-nums">
                          <span className={scoreA > scoreB ? "text-[#a7f3d0]" : "text-[#d8e0ec]"}>{teamA.team.tag} {scoreA}</span>
                          <span className="text-[#aab9cc]">–</span>
                          <span className={scoreB > scoreA ? "text-[#a7f3d0]" : "text-[#d8e0ec]"}>{scoreB} {teamB.team.tag}</span>
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Trophy & Achievements Comparison */}
      <section className="space-y-3">
        <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white flex items-center gap-2">
          <Trophy className="size-5 text-amber-400" />
          Danh hiệu VCT (2021–2026)
        </h3>
        <p className="text-sm text-[#aab9cc]">Tổng danh hiệu của từng đội trong giai đoạn 2021–2026.</p>
        <div className="rounded-xl border border-[#1f2d3a] bg-[#121b24] divide-y divide-[#1f2d3a]/80">
          <div className="grid grid-cols-[1fr_2fr_1fr] gap-2 px-3 py-3 text-center text-sm font-bold text-white">
            <span>{teamA.team.tag}</span><span>Hạng mục</span><span>{teamB.team.tag}</span>
          </div>
          {[
            {
              label: "Tổng danh hiệu VCT",
              valA: teamA.totalTitles,
              valB: teamB.totalTitles,
              icon: null,
            },
            {
              label: "Vô địch Champions",
              valA: teamA.championsTitles,
              valB: teamB.championsTitles,
              icon: wikiAssets.categoryIcons.Champions,
            },
            {
              label: "Vô địch Masters / LOCK//IN",
              valA: teamA.mastersTitles,
              valB: teamB.mastersTitles,
              icon: wikiAssets.categoryIcons.Masters,
            },
            {
              label: "Vô địch Khu vực (Regional)",
              valA: teamA.regionalTitles,
              valB: teamB.regionalTitles,
              icon: null,
            },
          ].map((row) => (
            <div key={row.label} className="grid grid-cols-[1fr_2fr_1fr] items-center gap-2 px-3 py-3.5 text-center text-sm">
              <div className="font-mono-hud text-lg font-bold tabular-nums">
                <span className={row.valA > row.valB ? "text-amber-400" : "text-white"}>
                  {row.valA}
                </span>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase text-[#aab9cc]">
                {row.icon && (
                  <Image src={row.icon} width={18} height={18} alt="" unoptimized className="size-4.5 object-contain" />
                )}
                {row.label}
              </div>
              <div className="font-mono-hud text-lg font-bold tabular-nums">
                <span className={row.valB > row.valA ? "text-amber-400" : "text-white"}>
                  {row.valB}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top H2H Performers */}
      <section className="space-y-3">
        <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white flex items-center gap-2">
          <Award className="size-5 text-[#ff6572]" />
          Chỉ số tuyển thủ đối đầu
        </h3>
        <p className="text-sm text-[#aab9cc]">Tổng hợp từ các bản ghi có dữ liệu của cặp đấu trên toàn bộ giải. Thứ hạng dựa trên Rating trung bình, sau đó đến ACS.</p>
        {performers.length === 0 ? (
          <div className="rounded-xl border border-[#1f2d3a] bg-[#121b24] p-6 text-sm text-[#8b9bb4]">
            Chưa có dữ liệu chỉ số tuyển thủ cho cặp đối đầu này.
          </div>
        ) : (
          <div className="rounded-xl border border-[#1f2d3a] bg-[#121b24] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#1f2d3a] bg-[#0e161e] text-xs font-mono-hud uppercase tracking-wider text-[#8b9bb4]">
                    <th className="py-3.5 px-4">#</th>
                    <th className="py-3.5 px-4">Tuyển thủ</th>
                    <th className="hidden px-4 py-3.5 lg:table-cell">Đội tuyển</th>
                    <th className="py-3.5 px-4 text-right">Rating TB</th>
                    <th className="hidden px-4 py-3.5 text-right lg:table-cell">ACS TB</th>
                    <th className="hidden px-4 py-3.5 text-right lg:table-cell">K:D TB</th>
                    <th className="hidden px-4 py-3.5 text-right lg:table-cell">Bản ghi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1f2d3a]/70 text-sm">
                  {performers.map((p, idx) => {
                    const pId = playerIdByIgn[p.ign.toLowerCase()];
                    const portrait = pId ? wikiAssets.playerPortraits[pId] : undefined;
                    const pTeam = teamMap.get(p.teamId)?.team;
                    const pTeamLogo = wikiAssets.teamLogos[p.teamId];

                    return (
                      <tr key={`${p.ign}-${p.teamId}`} className="hover:bg-[#172330]/50">
                        <td className="py-3 px-4 font-mono-hud font-bold text-xs">
                          <span className={idx === 0 ? "text-amber-400" : "text-[#8b9bb4]"}>
                            {idx + 1}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="size-9 shrink-0 overflow-hidden rounded-lg border border-[#293545] bg-[#172330] flex items-center justify-center font-display text-xs font-bold text-[#8b9bb4]">
                              {portrait ? (
                                <Image src={portrait} width={36} height={36} alt="" unoptimized className="size-full object-cover object-top" />
                              ) : (
                                p.ign.slice(0, 2).toUpperCase()
                              )}
                            </div>
                            {pId ? (
                              <Link href={`/players/${pId}`} className="font-semibold text-white hover:text-[#ff8993] transition-colors">
                                {p.ign}
                              </Link>
                            ) : (
                              <span className="font-semibold text-white">{p.ign}</span>
                            )}
                          </div>
                          <details className="mt-1 text-xs text-[#aab9cc] lg:hidden">
                            <summary className="flex w-fit cursor-pointer flex-wrap items-center gap-x-2 py-1">
                              <span>{pTeam?.tag ?? p.teamId.toUpperCase()}</span>
                              <span className="underline underline-offset-2">Chỉ số khác</span>
                            </summary>
                            <p className="mt-1">ACS {p.avgAcs ?? "—"} · K:D {p.avgKd?.toFixed(2) ?? "—"} · {p.matches} bản ghi</p>
                          </details>
                        </td>
                        <td className="hidden px-4 py-3 lg:table-cell">
                          <span className="inline-flex items-center gap-2 text-xs text-[#cbd5e1]">
                            {pTeamLogo && (
                              <Image src={pTeamLogo} width={22} height={22} alt="" unoptimized className="size-5.5 object-contain" />
                            )}
                            {pTeam?.name ?? p.teamId.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono-hud font-bold text-amber-300 tabular-nums">
                          {p.avgRating !== null ? p.avgRating.toFixed(2) : "—"}
                        </td>
                        <td className="hidden px-4 py-3 text-right font-mono-hud text-white tabular-nums lg:table-cell">
                          {p.avgAcs ?? "—"}
                        </td>
                        <td className="hidden px-4 py-3 text-right font-mono-hud text-[#cbd5e1] tabular-nums lg:table-cell">
                          {p.avgKd !== null ? p.avgKd.toFixed(2) : "—"}
                        </td>
                        <td className="hidden px-4 py-3 text-right font-mono-hud text-[#8b9bb4] tabular-nums lg:table-cell">
                          {p.matches}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

    </div>
  );
}
