"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  GitFork,
  ExternalLink,
  MapPin,
  Shield,
  Trophy,
  Users,
} from "lucide-react";
import { MatchHeadToHead } from "@/components/MatchHeadToHead";
import { MatchRoundTimeline } from "@/components/MatchRoundTimeline";
import { CountryFlag } from "@/components/CountryFlag";
import teamProfileColors from "@/data/teamProfileColors.json";
import { wikiAssets } from "@/data/wikiAssets";
import type { KickoffMatchDetail } from "@/lib/kickoffDb";
import type { Coach, Player, Team } from "@/types/vct";
import type { H2HMatch } from "@/components/H2HComparator";

interface MatchDetailViewProps {
  match: KickoffMatchDetail;
  teamA: Team | null;
  teamB: Team | null;
  rosterA: Player[];
  rosterB: Player[];
  coachesA: Coach[];
  coachesB: Coach[];
  topAgentsByPlayerId: Record<string, string[]>;
  h2hMatches: H2HMatch[];
  playerIdByIgn: Record<string, string>;
  playerCountryByIgn: Record<string, string>;
}

const palettes = teamProfileColors as Partial<Record<string, string[]>>;

const STATUS_BADGE: Record<
  KickoffMatchDetail["status"],
  { label: string; className: string }
> = {
  upcoming: {
    label: "Sắp diễn ra",
    className: "border-[#38bdf8]/40 bg-[#38bdf8]/15 text-[#7dd3fc]",
  },
  live: {
    label: "ĐANG DIỄN RA · LIVE",
    className: "border-[#ff4655]/60 bg-[#ff4655]/20 text-[#ff8993]",
  },
  completed: {
    label: "Đã kết thúc",
    className: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
  },
};

function getTeamAccent(team: Team | null, fallback: string): string {
  if (!team) return fallback;
  const pal = palettes[team.id];
  return pal?.[0] ?? team.logoColor ?? fallback;
}

function formatProgressionRound(target: NonNullable<KickoffMatchDetail["nextWinnerMatch"]>): string {
  const branch = { upper: "nhánh trên", middle: "nhánh giữa", lower: "nhánh dưới" }[target.bracket];
  const round = target.roundLabel.replace(/^(Upper|Middle|Lower)\s+/i, "");
  const label = round
    .replace(/^Quarter-finals?$/i, "Tứ kết")
    .replace(/^Semi-finals?$/i, "Bán kết")
    .replace(/^Final$/i, "Chung kết")
    .replace(/^Round (\d+)$/i, "Vòng $1");
  return branch && label !== round ? `${label} ${branch}` : target.roundLabel;
}


function formatDateVi(isoDate: string | null): string {
  if (!isoDate) return "Đang cập nhật";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getAgentIconSrc(agent?: string | null): string | null {
  if (!agent) return null;
  const slug = agent.toLowerCase().replace(/[^a-z0-9]/g, "");
  return slug ? `/assets/agents/${slug}.png` : null;
}

export function MatchDetailView({
  match,
  teamA,
  teamB,
  rosterA,
  rosterB,
  coachesA,
  coachesB,
  topAgentsByPlayerId,
  h2hMatches,
  playerIdByIgn,
  playerCountryByIgn,
}: MatchDetailViewProps) {
  const [selectedMap, setSelectedMap] = useState<string>("all");
  const [showFullStats, setShowFullStats] = useState(false);

  const logoA = teamA ? wikiAssets.teamLogos[teamA.id] : undefined;
  const logoB = teamB ? wikiAssets.teamLogos[teamB.id] : undefined;
  const colorA = getTeamAccent(teamA, "#38bdf8");
  const colorB = getTeamAccent(teamB, "#ff4655");
  const regionIcon = wikiAssets.regionIcons[match.region];
  const badge = STATUS_BADGE[match.status];

  const activeMapObj = useMemo(
    () => match.maps.find((m) => m.mapName === selectedMap) ?? null,
    [match.maps, selectedMap]
  );

  const vetoSteps = [...match.mapVeto].sort((a, b) => a.order - b.order);
  const playableVeto = vetoSteps.filter((step) => step.type !== "ban");
  const mapOptions = match.maps.length
    ? match.maps.map((map) => ({ key: map.mapName, order: map.mapOrder, name: map.mapName, result: map }))
    : Array.from({ length: match.bo === "BO5" ? 5 : 3 }, (_, index) => ({
        key: `pending-${index + 1}`, order: index + 1, name: playableVeto[index]?.mapName, result: undefined,
      }));
  const timelineMap = mapOptions.find((map) => map.key === selectedMap)
    ?? (match.maps.length === 0 ? mapOptions[0] : undefined);
  const pickForMap = (name: string | undefined) => playableVeto.find((step) => name && step.mapName.toLowerCase() === name.toLowerCase());
  const describePick = (name: string | undefined, teamId?: string | null) => {
    const step = pickForMap(name);
    const picker = teamId ?? step?.teamId;
    if (step?.type === "decider") return "Map quyết định";
    const pickerName = picker === teamA?.id && teamA ? teamA.name : picker === teamB?.id && teamB ? teamB.name : step?.teamName;
    return pickerName ? `${pickerName} chọn` : "Chưa xác định đội chọn";
  };

  const filteredStats = useMemo(
    () => match.playerStats.filter((row) => row.mapName === selectedMap),
    [match.playerStats, selectedMap]
  );

  const teamAStats = useMemo(() => {
    if (!filteredStats.length) return [];
    if (teamA) {
      return filteredStats.filter(
        (r) =>
          r.teamId === teamA.id ||
          r.teamName.toLowerCase() === teamA.name.toLowerCase()
      );
    }
    return filteredStats.slice(0, 5);
  }, [filteredStats, teamA]);

  const teamBStats = useMemo(() => {
    if (!filteredStats.length) return [];
    if (teamB) {
      return filteredStats.filter(
        (r) =>
          r.teamId === teamB.id ||
          r.teamName.toLowerCase() === teamB.name.toLowerCase()
      );
    }
    return filteredStats.slice(5, 10);
  }, [filteredStats, teamB]);

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/schedule"
          className="inline-flex items-center gap-2 rounded-lg border border-[#2d3b4d] bg-[#121b24] px-3.5 py-2 text-sm font-semibold text-[#e1e9f4] transition-colors hover:border-[#ff6572] hover:text-white"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Trở lại lịch thi đấu
        </Link>

        {match.vlrMatchUrl && (
          <a
            href={match.vlrMatchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2d3b4d] bg-[#121b24] px-3.5 py-2 text-xs font-semibold text-[#cbd5e1] transition-colors hover:border-[#ff6572] hover:text-white"
          >
            Xem trận gốc trên VLR.gg
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </div>

      <section aria-labelledby="match-title" className="overflow-hidden rounded-2xl border border-[#293545] bg-[#121b24]">
        <header className="space-y-3 border-b border-[#293545] bg-[#0c131a] px-4 py-4 sm:px-7">
          <div className="flex flex-wrap items-center gap-2.5">
            {regionIcon && <Image src={regionIcon} width={28} height={28} alt="" unoptimized className="size-7 shrink-0 object-contain" />}
            <h1 id="match-title" className="min-w-0 font-display text-xl leading-tight font-bold text-white sm:text-3xl">{match.eventTitle}</h1>
            <span className={`rounded-md border px-2.5 py-1 text-sm font-semibold ${badge.className}`}>{badge.label}</span>
          </div>
          <p className="flex flex-wrap gap-x-2 gap-y-1 text-sm text-[#d8e0ec] sm:text-base">
            <span>{match.roundLabel}</span><span aria-hidden="true">·</span><span>{match.matchCode} · {match.bo}</span>
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#d8e0ec] sm:text-base">
            <span className="inline-flex items-center gap-2">
              <Calendar size={17} aria-hidden="true" className="shrink-0" />
              {match.scheduledDate
                ? <>{formatDateVi(match.scheduledDate)} · {match.scheduledTime ? `${match.scheduledTime} (UTC+7)` : "Chưa công bố giờ"}</>
                : "Chưa công bố ngày giờ"}
            </span>
            {match.venue && <span className="inline-flex items-center gap-2"><MapPin size={17} aria-hidden="true" className="shrink-0" />{match.venue}</span>}
          </div>
        </header>

        <div
          className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 px-3 py-6 sm:gap-8 sm:px-8 sm:py-9"
          style={{
            background: `linear-gradient(90deg, color-mix(in srgb, ${colorA} 25%, #121b24), #121b24 34%, #121b24 66%, color-mix(in srgb, ${colorB} 25%, #121b24))`,
          }}
        >
          {[
            { team: teamA, logo: logoA, slot: match.slotA, color: colorA },
            { team: teamB, logo: logoB, slot: match.slotB, color: colorB },
          ].map(({ team, logo, slot, color }, index) => (
            <div key={index} className={`flex min-w-0 flex-col items-center gap-2.5 text-center ${index === 0 ? "col-start-1 row-start-1" : "col-start-3 row-start-1"}`}>
              <div className="relative size-[clamp(3.5rem,17vw,8rem)] rounded-xl border bg-[#0e151d]" style={{ borderColor: `color-mix(in srgb, ${color} 55%, #596b81)` }}>
                {logo ? (
                  <div className="absolute inset-2 sm:inset-4">
                    <Image src={logo} width={112} height={112} alt="" unoptimized className="absolute inset-0 size-full object-contain" />
                  </div>
                ) : <Shield size={28} className="absolute inset-0 m-auto text-[#aab9cc]" aria-hidden="true" />}
              </div>
              {team ? (
                <Link href={`/teams/${team.id}`} className="max-w-full font-display text-base leading-tight font-bold text-white [overflow-wrap:anywhere] hover:text-[#ffb2ba] sm:text-3xl">{team.name}</Link>
              ) : <p className="max-w-full font-display text-base leading-tight font-bold text-[#d8e0ec] [overflow-wrap:anywhere] sm:text-2xl">{slot}</p>}
              {team && <CountryFlag code={team.country} showName={false} className="[&_img]:h-5 [&_img]:w-7 sm:[&_img]:h-6 sm:[&_img]:w-8" />}
            </div>
          ))}

          <div className="col-start-2 row-start-1 self-center text-center">
            {match.scoreA != null && match.scoreB != null ? (
              <p aria-label={`Tỷ số series: ${match.scoreA} – ${match.scoreB}`} className="font-display text-4xl leading-none font-bold whitespace-nowrap text-white tabular-nums sm:text-7xl">
                <span className={match.winnerTeamId && match.winnerTeamId === match.teamAId ? "text-emerald-300" : undefined}>{match.scoreA}</span>
                <span className="px-1.5 text-[#aab9cc]">:</span>
                <span className={match.winnerTeamId && match.winnerTeamId === match.teamBId ? "text-emerald-300" : undefined}>{match.scoreB}</span>
              </p>
            ) : <p className="font-display text-xl font-bold text-white sm:text-3xl">{match.status === "upcoming" ? "VS" : "—"}</p>}
          </div>
        </div>

        {/* Qualification Banner (if decisive match) */}
        {match.qualificationTag && (
          <div className="flex items-center justify-center gap-2 border-t border-amber-400/30 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-200 sm:text-sm">
            <Trophy size={15} aria-hidden="true" />
            Trận quyết định: {match.qualificationTag}
          </div>
        )}

      </section>

      <section aria-labelledby="map-veto-title" className="space-y-3 rounded-2xl border border-[#293545] bg-[#121b24] p-4 sm:p-6">
        <h2 id="map-veto-title" className="font-display text-xl font-bold text-white">Cấm chọn bản đồ</h2>
        {vetoSteps.length === 0 ? (
          <p className="text-sm text-[#aab9cc]">Chưa có dữ liệu cấm chọn.</p>
        ) : (
          <ol className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {vetoSteps.map((step) => {
              const logo = step.teamId ? wikiAssets.teamLogos[step.teamId] : undefined;
              const teamName = step.teamId && step.teamId === teamA?.id ? teamA.name
                : step.teamId && step.teamId === teamB?.id ? teamB.name : step.teamName;
              const action = step.type === "ban" ? "Cấm" : step.type === "pick" ? "Chọn" : "Map quyết định";
              const tint = step.type === "ban" ? "border-rose-400/35 text-rose-200"
                : step.type === "pick" ? "border-emerald-400/35 text-emerald-200" : "border-amber-400/35 text-amber-200";
              return (
                <li key={step.order} className="flex min-w-0 items-start justify-between gap-2 rounded-lg border border-[#334052] bg-[#0e151d] p-3">
                  <div className="min-w-0">
                    <p className="font-display text-lg leading-tight font-bold text-white [overflow-wrap:anywhere]">{step.mapName}</p>
                    {step.type !== "decider" && (
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-[#d8e0ec]">
                        {logo && <Image src={logo} width={20} height={20} alt="" unoptimized className="size-5 shrink-0 object-contain" />}
                        {teamName ?? "Chưa xác định đội"}
                        {step.side && <span>· {step.side === "Attack" ? "Tấn công" : "Phòng thủ"}</span>}
                      </p>
                    )}
                  </div>
                  <span className={`shrink-0 rounded border px-2 py-1 text-xs font-semibold ${tint}`}>{action}</span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section aria-labelledby="match-maps-title" className="overflow-hidden rounded-2xl border border-[#293545] bg-[#121b24]">
        <div className="space-y-3 border-b border-[#293545] bg-[#0c131a] px-4 py-4 sm:px-6">
          <h2 id="match-maps-title" className="font-display text-xl font-bold text-white">Bản đồ và chỉ số</h2>
          <div role="group" aria-label="Chọn bản đồ" className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 lg:grid-cols-3">
            {match.maps.length > 0 && (
              <button type="button" aria-pressed={selectedMap === "all"} onClick={() => setSelectedMap("all")} className="schedule-view-button text-left">
                Tổng trận
              </button>
            )}
            {mapOptions.map(({ key, order, name, result }) => (
              <button key={key} type="button" aria-pressed={timelineMap?.key === key} onClick={() => setSelectedMap(key)} className="schedule-view-button min-w-0 text-left">
                <span className="flex flex-wrap items-center justify-between gap-x-2">
                  <span className="[overflow-wrap:anywhere]">Map {order}{name ? ` · ${name}` : ""}</span>
                  <strong className="font-display text-xl tabular-nums">{result ? `${result.scoreA}–${result.scoreB}` : "—"}</strong>
                </span>
                <span className="block text-xs font-medium">{name ? describePick(name, result?.pickTeamId) : "Chưa công bố bản đồ"}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Map Score Banner (when a specific map tab is chosen) */}
        {activeMapObj && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#293545] bg-[#0e151d] px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="font-display text-lg font-bold text-white">
                {teamA?.tag ?? match.slotA}
              </span>
              <span className="font-display text-2xl font-bold tabular-nums text-white">
                {activeMapObj.scoreA}
              </span>
            </div>

            <div className="text-center">
              <p className="font-display text-base font-bold uppercase tracking-wider text-white">
                Map {activeMapObj.mapOrder}: {activeMapObj.mapName}
              </p>
              <p className="text-xs text-[#8b9bb4]">
                {activeMapObj.duration ? `Thời lượng: ${activeMapObj.duration}` : "Đang cập nhật"}
                {activeMapObj.half1A != null && activeMapObj.half1B != null
                  ? ` · Hiệp 1: ${activeMapObj.half1A}-${activeMapObj.half1B}`
                  : ""}
                {activeMapObj.half2A != null && activeMapObj.half2B != null
                  ? ` · Hiệp 2: ${activeMapObj.half2A}-${activeMapObj.half2B}`
                  : ""}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-display text-2xl font-bold tabular-nums text-white">
                {activeMapObj.scoreB}
              </span>
              <span className="font-display text-lg font-bold text-white">
                {teamB?.tag ?? match.slotB}
              </span>
            </div>
          </div>
        )}

        {timelineMap && (
          <MatchRoundTimeline
            map={timelineMap.result}
            teamA={{ id: match.teamAId, label: teamA?.tag ?? match.slotA }}
            teamB={{ id: match.teamBId, label: teamB?.tag ?? match.slotB }}
          />
        )}

        {filteredStats.length > 0 && (
          <button type="button" aria-pressed={showFullStats} onClick={() => setShowFullStats(!showFullStats)} className="schedule-view-button m-4 lg:hidden">
            {showFullStats ? "Thu gọn chỉ số" : "Xem tất cả chỉ số"}
          </button>
        )}

        {/* Main Content: Live/Completed VLR Scoreboard OR Pre-Match Rich 5v5 Roster */}
        <div className="p-4 sm:p-5">
          {filteredStats.length > 0 ? (
            <div className="space-y-6">
              {[
                {
                  team: teamA,
                  fallbackName: match.slotA,
                  color: colorA,
                  rows: teamAStats,
                },
                {
                  team: teamB,
                  fallbackName: match.slotB,
                  color: colorB,
                  rows: teamBStats,
                },
              ].map(({ team, fallbackName, color, rows }, idx) => (
                <div key={idx} className="overflow-hidden rounded-xl border border-[#293545]">
                  <div
                    className="flex items-center justify-between gap-2 border-b border-[#293545] px-4 py-2.5"
                    style={{
                      backgroundImage: `linear-gradient(90deg, ${color}24 0%, #0e151d 55%)`,
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      {team && wikiAssets.teamLogos[team.id] && (
                        <Image
                          src={wikiAssets.teamLogos[team.id]!}
                          width={22}
                          height={22}
                          alt=""
                          unoptimized
                          className="size-[22px] object-contain"
                        />
                      )}
                      <span className="font-display text-sm font-bold uppercase tracking-wide text-white">
                        {team?.name ?? fallbackName}
                      </span>
                      {team && <CountryFlag code={team.country} showName={false} />}
                    </div>
                    <span className="font-mono-hud text-[11px] uppercase text-[#8b9bb4]">
                      {selectedMap === "all" ? "Tổng trận" : selectedMap}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className={`w-full text-left text-sm ${showFullStats ? "min-w-[720px]" : "lg:min-w-[720px] max-lg:[&_tr>:nth-child(2)]:hidden max-lg:[&_tr>:nth-child(4)]:hidden max-lg:[&_tr>:nth-child(n+8)]:hidden"}`}>
                      <thead className="border-b border-[#293545] bg-[#0c131a] font-mono-hud text-[11px] uppercase text-[#8b9bb4]">
                        <tr>
                          <th className="px-3 py-2.5">Tuyển thủ</th>
                          <th className="px-2 py-2.5 text-center">Agent</th>
                          <th className="px-2 py-2.5 text-right">R2.0</th>
                          <th className="px-2 py-2.5 text-right">ACS</th>
                          <th className="px-2 py-2.5 text-right">K</th>
                          <th className="px-2 py-2.5 text-right">D</th>
                          <th className="px-2 py-2.5 text-right">A</th>
                          <th className="px-2 py-2.5 text-right">+/-</th>
                          <th className="px-2 py-2.5 text-right">KAST</th>
                          <th className="px-2 py-2.5 text-right">ADR</th>
                          <th className="px-2 py-2.5 text-right">HS%</th>
                          <th className="px-2 py-2.5 text-right">FK</th>
                          <th className="px-2 py-2.5 text-right">FD</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1f2d3a]">
                        {rows.map((row) => {
                          const ignKey = row.playerName.toLowerCase();
                          const playerId = playerIdByIgn[ignKey];
                          const portrait = playerId
                            ? wikiAssets.playerPortraits[playerId]
                            : undefined;
                          const countryCode = playerCountryByIgn[ignKey];
                          const agentSrc = getAgentIconSrc(row.agent);
                          const diff =
                            row.kills != null && row.deaths != null
                              ? row.kills - row.deaths
                              : null;

                          return (
                            <tr
                              key={`${row.teamName}-${row.playerName}`}
                              className="bg-[#121b24] transition-colors hover:bg-[#182430]"
                            >
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-2.5">
                                  <div className="size-8 shrink-0 overflow-hidden rounded-md border border-[#293545] bg-[#0e151d]">
                                    {portrait ? (
                                      <Image
                                        src={portrait}
                                        width={32}
                                        height={32}
                                        alt={row.playerName}
                                        unoptimized
                                        className="size-full object-cover object-top"
                                      />
                                    ) : (
                                      <span className="flex size-full items-center justify-center text-[10px] font-bold text-[#8b9bb4]">
                                        {row.playerName.slice(0, 2).toUpperCase()}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5 font-semibold text-white">
                                    {playerId ? (
                                      <Link
                                        href={`/players/${playerId}`}
                                        className="hover:text-[#ff8993]"
                                      >
                                        {row.playerName}
                                      </Link>
                                    ) : (
                                      <span>{row.playerName}</span>
                                    )}
                                    {countryCode && (
                                      <CountryFlag
                                        code={countryCode}
                                        showName={false}
                                      />
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-2 py-2 text-center">
                                {agentSrc ? (
                                  <Image
                                    src={agentSrc}
                                    width={24}
                                    height={24}
                                    alt={row.agent ?? ""}
                                    title={row.agent ?? ""}
                                    unoptimized
                                    className="mx-auto size-6 rounded object-contain"
                                  />
                                ) : (
                                  <span className="text-[#8b9bb4]">
                                    {row.agent ?? "—"}
                                  </span>
                                )}
                              </td>
                              <td className="px-2 py-2 text-right font-mono-hud font-bold text-white tabular-nums">
                                {row.rating != null ? row.rating.toFixed(2) : "—"}
                              </td>
                              <td className="px-2 py-2 text-right font-mono-hud font-semibold tabular-nums text-[#e1e9f4]">
                                {row.acs ?? "—"}
                              </td>
                              <td className="px-2 py-2 text-right font-mono-hud tabular-nums text-white">
                                {row.kills ?? "—"}
                              </td>
                              <td className="px-2 py-2 text-right font-mono-hud tabular-nums text-[#aab9cc]">
                                {row.deaths ?? "—"}
                              </td>
                              <td className="px-2 py-2 text-right font-mono-hud tabular-nums text-[#aab9cc]">
                                {row.assists ?? "—"}
                              </td>
                              <td
                                className={`px-2 py-2 text-right font-mono-hud font-semibold tabular-nums ${
                                  diff == null
                                    ? "text-[#8b9bb4]"
                                    : diff > 0
                                      ? "text-emerald-400"
                                      : diff < 0
                                        ? "text-rose-400"
                                        : "text-[#aab9cc]"
                                }`}
                              >
                                {diff == null
                                  ? "—"
                                  : diff > 0
                                    ? `+${diff}`
                                    : `${diff}`}
                              </td>
                              <td className="px-2 py-2 text-right font-mono-hud tabular-nums text-[#aab9cc]">
                                {row.kast ?? "—"}
                              </td>
                              <td className="px-2 py-2 text-right font-mono-hud tabular-nums text-[#aab9cc]">
                                {row.adr ?? "—"}
                              </td>
                              <td className="px-2 py-2 text-right font-mono-hud tabular-nums text-[#aab9cc]">
                                {row.hsPct ?? "—"}
                              </td>
                              <td className="px-2 py-2 text-right font-mono-hud tabular-nums text-emerald-300">
                                {row.fk ?? "—"}
                              </td>
                              <td className="px-2 py-2 text-right font-mono-hud tabular-nums text-rose-300">
                                {row.fd ?? "—"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          ) : match.status !== "upcoming" ? (
            <p className="text-sm text-[#aab9cc]">Chưa có chỉ số tuyển thủ cho phần đang xem.</p>
          ) : (
            /* Show registered rosters before play, with a separate empty state for an active map. */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-xl font-bold uppercase tracking-wide text-white">
                  <Users size={16} className="text-[#ff6572]" aria-hidden="true" />
                  Đội hình đăng ký
                </h2>
                <span className="text-sm text-[#aab9cc]">
                  Chưa có chỉ số cho phần đang xem.
                </span>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                {[
                  {
                    team: teamA,
                    fallback: match.slotA,
                    color: colorA,
                    roster: rosterA,
                    coaches: coachesA,
                  },
                  {
                    team: teamB,
                    fallback: match.slotB,
                    color: colorB,
                    roster: rosterB,
                    coaches: coachesB,
                  },
                ].map(({ team, fallback, color, roster, coaches }, idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-xl border border-[#293545] bg-[#0e151d]"
                  >
                    <div
                      className="flex items-center justify-between gap-2 border-b border-[#293545] px-4 py-3"
                      style={{
                        backgroundImage: `linear-gradient(90deg, ${color}26 0%, #0c131a 70%)`,
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        {team && wikiAssets.teamLogos[team.id] && (
                          <Image
                            src={wikiAssets.teamLogos[team.id]!}
                            width={22}
                            height={22}
                            alt=""
                            unoptimized
                            className="size-[22px] object-contain"
                          />
                        )}
                        <span className="font-display text-lg font-bold text-white">
                          {team ? team.name : fallback}
                        </span>
                      </div>
                      {team && <CountryFlag code={team.country} showName={false} />}
                    </div>

                    {roster.length > 0 ? (
                      <ul className="divide-y divide-[#1f2d3a]">
                        {roster.map((player) => {
                          const portrait = wikiAssets.playerPortraits[player.id];
                          const agents = topAgentsByPlayerId[player.id] ?? [];

                          return (
                            <li
                              key={player.id}
                              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-3 transition-colors hover:bg-[#15202b] sm:px-4"
                            >
                              <Link
                                href={`/players/${player.id}`}
                                className="flex min-w-0 flex-[1_1_9rem] items-center gap-3"
                              >
                                <div className="size-14 shrink-0 overflow-hidden sm:size-16 rounded-lg border border-[#293545] bg-[#121b24]">
                                  {portrait ? (
                                    <Image
                                      src={portrait}
                                      width={64}
                                      height={64}
                                      alt=""
                                      unoptimized
                                      className="size-full object-cover object-top"
                                    />
                                  ) : (
                                    <span className="flex size-full items-center justify-center text-xs font-bold text-[#8b9bb4]">
                                      {player.ign.slice(0, 2).toUpperCase()}
                                    </span>
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                    <span className="text-base leading-snug font-bold text-white [overflow-wrap:anywhere] hover:text-[#ff8993] sm:text-lg">
                                      {player.ign}
                                    </span>
                                    <CountryFlag
                                      code={player.country}
                                      showName={false}
                                    />
                                    {player.isIgl && (
                                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                        IGL
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-sm text-[#aab9cc]">
                                    {player.role}
                                  </p>
                                </div>
                              </Link>

                              {/* Top 3 Signature Agents */}
                              <div className="ml-auto flex max-w-full flex-wrap justify-end gap-1.5">
                                {agents.length > 0 ? (
                                  agents.map((ag) => {
                                    const src = getAgentIconSrc(ag);
                                    return src ? (
                                      <Image
                                        key={ag}
                                        src={src}
                                        width={36}
                                        height={36}
                                        alt={ag}
                                        title={ag}
                                        unoptimized
                                        className="size-8 rounded-md border border-[#293545] bg-[#121b24] object-contain p-0.5 sm:size-9"
                                      />
                                    ) : null;
                                  })
                                ) : (
                                  <span className="text-[11px] text-[#596b81]">
                                    —
                                  </span>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="px-4 py-6 text-sm text-[#8b9bb4]">
                        Đang cập nhật
                      </p>
                    )}

                    {/* Coaches Strip */}
                    {coaches.length > 0 && (
                      <div className="flex flex-wrap items-center gap-3 border-t border-[#293545] bg-[#0c131a] px-4 py-2 text-xs text-[#aab9cc]">
                        <span className="font-mono-hud text-[10px] font-bold uppercase text-[#8b9bb4]">
                          HLV:
                        </span>
                        {coaches.map((c) => (
                          <span
                            key={c.id}
                            className="inline-flex items-center gap-1.5 font-semibold text-[#e1e9f4]"
                          >
                            {c.ign}
                            <span className="text-[10px] font-normal text-[#8b9bb4]">
                              ({c.role})
                            </span>
                            <CountryFlag code={c.country} showName={false} />
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <MatchHeadToHead teams={[teamA, teamB]} colors={[colorA, colorB]} matches={h2hMatches} />

        <section aria-labelledby="match-progression-heading" className="min-w-0 rounded-2xl border border-[#293545] bg-[#121b24] p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="match-progression-heading" className="flex items-center gap-2 font-display text-xl font-bold text-white sm:text-2xl">
              <GitFork size={21} className="shrink-0 text-[#ff6572]" aria-hidden="true" />
              Sau trận này
            </h2>
            <span className="shrink-0 rounded-md border border-[#425269] bg-[#0e151d] px-2 py-1 font-mono-hud text-xs font-bold text-[#d8e0ec]">
              {match.matchCode}
            </span>
          </div>

          <ul className="mt-4 space-y-3">
            {[
              {
                label: "Đội thắng",
                target: match.nextWinnerMatch,
                end: match.qualificationTag ?? "Giành vé Masters Seoul",
                accent: "border-l-emerald-400 bg-gradient-to-r from-emerald-500/10 to-[#0e151d]",
                text: "text-emerald-200",
              },
              {
                label: "Đội thua",
                target: match.nextLoserMatch,
                end: "Dừng bước tại VCT Kickoff 2027",
                accent: "border-l-rose-400 bg-gradient-to-r from-rose-500/10 to-[#0e151d]",
                text: "text-rose-200",
              },
            ].map(({ label, target, end, accent, text }) => {
              const card = `flex min-h-24 items-center justify-between gap-3 rounded-xl border border-[#344356] border-l-4 px-3.5 py-3.5 sm:px-4 ${accent}`;
              const content = (
                <>
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold tracking-wider uppercase ${text}`}>{label}</p>
                    <p className="mt-1 font-display text-lg leading-tight font-bold text-white">
                      {target ? formatProgressionRound(target) : end}
                    </p>
                  </div>
                  {target && (
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#425269] bg-[#121b24] px-2 py-2 font-mono-hud text-xs font-bold text-white group-hover:border-[#8296b0]">
                      {target.matchCode}
                      <ArrowRight size={15} aria-hidden="true" />
                    </span>
                  )}
                </>
              );

              return (
                <li key={label}>
                  {target ? (
                    <Link href={`/schedule/${match.eventId}/${target.matchCode}`}
                      className={`group ${card} hover:border-y-[#627792] hover:border-r-[#627792] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8993] motion-safe:transition-colors`}>
                      {content}
                    </Link>
                  ) : <div className={card}>{content}</div>}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
