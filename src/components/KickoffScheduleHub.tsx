"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { Calendar, Check, MapPin, Trophy } from "lucide-react";
import {
  getKickoffMatches,
  KICKOFF_REGIONS,
  type BracketTrack,
  type KickoffMatch,
} from "@/data/kickoff2027Bracket";
import { CountryFlag } from "@/components/CountryFlag";
import { wikiAssets } from "@/data/wikiAssets";
import type { Region, Team } from "@/types/vct";

interface KickoffScheduleHubProps {
  teamsById: Record<string, Team>;
}

const TRACK_META: Record<
  BracketTrack,
  { short: string; rounds: number[] }
> = {
  upper: {
    short: "Nhánh Thắng",
    rounds: [1, 2, 3, 4],
  },
  middle: {
    short: "Nhánh Giữa",
    rounds: [1, 2, 3, 4, 5],
  },
  lower: {
    short: "Nhánh Thua",
    rounds: [1, 2, 3, 4, 5, 6],
  },
};

function MatchNode({
  match,
  teamsById,
}: {
  match: KickoffMatch;
  teamsById: Record<string, Team>;
}) {
  const slots = [
    { teamId: match.teamAId, label: match.slotA, score: match.scoreA },
    { teamId: match.teamBId, label: match.slotB, score: match.scoreB },
  ];

  return (
    <div
      data-match-id={match.id}
      className={`min-w-0 overflow-hidden rounded-xl border bg-[#121b24] ${match.qualificationTag ? "border-amber-400/55" : "border-[#2d3b4d]"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-[#293545] bg-[#0e151d] px-3 py-1.5">
        <span className="font-mono-hud text-xs font-semibold text-[#d8e0ec]">{match.id}</span>
        <span className="font-mono-hud text-xs text-[#aab9cc]">{match.bo}</span>
      </div>
      <div className="divide-y divide-[#293545]">
        {slots.map(({ teamId, label, score }, index) => {
          const team = teamId ? teamsById[teamId] : undefined;
          const logo = team ? wikiAssets.teamLogos[team.id] : undefined;

          return (
            <div key={index} className="grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-2">
              <span className="flex min-w-0 items-center gap-2 text-sm leading-snug font-semibold text-[#d8e0ec]">
                {logo && <Image src={logo} width={22} height={22} alt="" unoptimized className="size-[22px] shrink-0 object-contain" />}
                <span className={`min-w-0 [overflow-wrap:anywhere] ${team ? "text-white" : ""}`}>{team?.name ?? label}</span>
                {team && <CountryFlag code={team.country} showName={false} className="shrink-0 [&_img]:h-3.5 [&_img]:w-5" />}
              </span>
              <span className={`min-w-5 text-right font-display text-lg leading-none font-bold tabular-nums ${score == null ? "text-[#aab9cc]" : "text-white"}`}>
                {score ?? "—"}
              </span>
            </div>
          );
        })}
      </div>
      {match.qualificationTag && (
        <div className="flex items-center gap-1.5 border-t border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs leading-snug font-semibold text-amber-200">
          <Trophy size={14} aria-hidden="true" className="shrink-0" />
          {match.qualificationTag}
        </div>
      )}
    </div>
  );
}

const tracks = ["upper", "middle", "lower"] as const;

function BracketRounds({
  track,
  matches,
  teamsById,
}: {
  track: BracketTrack;
  matches: KickoffMatch[];
  teamsById: Record<string, Team>;
}) {
  const board = useRef<HTMLDivElement>(null);
  const connectors = useRef<SVGPathElement>(null);
  const rounds = TRACK_META[track].rounds;
  const trackMatches = matches.filter((match) => match.bracket === track);

  useLayoutEffect(() => {
    const layout = board.current;
    const path = connectors.current;
    if (!layout || !path) return;
    const nodes = new Map(
      [...layout.querySelectorAll<HTMLElement>("[data-match-id]")].map((node) => [node.dataset.matchId, node])
    );

    function draw() {
      if (!layout || !path) return;
      const frame = layout.getBoundingClientRect();
      const segments = [];
      for (const match of matches) {
        const target = nodes.get(match.id)?.getBoundingClientRect();
        if (!target) continue;

        for (const slot of [match.slotA, match.slotB]) {
          const sourceId = /^(?:WINNER|LOSER) (M\d+)$/.exec(slot)?.[1];
          const source = nodes.get(sourceId)?.getBoundingClientRect();
          if (!source || source.right >= target.left) continue;

          const x1 = source.right - frame.left;
          const x2 = target.left - frame.left;
          const y1 = source.top + source.height / 2 - frame.top;
          const y2 = target.top + target.height / 2 - frame.top;
          const bend = (x1 + x2) / 2;
          segments.push(`M ${x1} ${y1} H ${bend} V ${y2} H ${x2}`);
        }
      }
      path.setAttribute("d", segments.join(" "));
    }

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(layout);
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [track, matches]);

  return (
    <div role="region" aria-label={TRACK_META[track].short} tabIndex={0} className="rounded-xl border border-[#293545] bg-[#0e151d] p-4 focus-visible:outline-2 focus-visible:outline-[#ff8993] md:overflow-x-auto">
      <div ref={board} className="relative grid gap-5 md:flex md:w-max md:min-w-full md:gap-8">
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 hidden size-full overflow-visible md:block">
          <path ref={connectors} fill="none" stroke="#596b81" strokeWidth={1.5} />
        </svg>
        {rounds.map((round) => {
          const roundMatches = trackMatches.filter((match) => match.round === round);
          if (!roundMatches.length) return null;

          return (
            <section key={round} className="relative flex min-w-0 flex-col gap-3 md:w-60 md:flex-1 md:basis-60">
              <h3 className="border-b border-[#293545] pb-2 font-display text-base leading-tight font-bold text-[#d8e0ec]">
                {roundMatches[0].roundLabel}
              </h3>
              <div className="grid flex-1 content-around gap-3 sm:grid-cols-2 md:grid-cols-1">
                {roundMatches.map((match) => <MatchNode key={match.id} match={match} teamsById={teamsById} />)}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function groupDatedMatches(matches: KickoffMatch[]) {
  const byDate = new Map<string, KickoffMatch[]>();
  const scheduled = matches.filter((match) => match.date).sort((a, b) =>
    (a.date ?? "").localeCompare(b.date ?? "") || (a.time ?? "").localeCompare(b.time ?? "")
  );
  for (const match of scheduled) {
    if (!match.date) continue;
    const day = byDate.get(match.date) ?? [];
    day.push(match);
    byDate.set(match.date, day);
  }
  return byDate;
}

export function KickoffScheduleHub({ teamsById }: KickoffScheduleHubProps) {
  const [selectedRegion, setSelectedRegion] = useState<Region>("Pacific");
  const [view, setView] = useState<"schedule" | "bracket">("schedule");
  const [track, setTrack] = useState<BracketTrack>("upper");
  const contentRef = useRef<HTMLElement>(null);
  const previousRegion = useRef(selectedRegion);
  const activeRegion = KICKOFF_REGIONS.find((item) => item.region === selectedRegion) ?? KICKOFF_REGIONS[0];
  const regionMatches = getKickoffMatches(selectedRegion);
  const datedMatches = groupDatedMatches(regionMatches);

  useLayoutEffect(() => {
    if (previousRegion.current === selectedRegion) return;
    previousRegion.current = selectedRegion;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = contentRef.current?.animate(
      [
        { opacity: 0.72 },
        { opacity: 1 },
      ],
      { duration: 220, easing: "cubic-bezier(.22, 1, .36, 1)" }
    );
    return () => animation?.cancel();
  }, [selectedRegion]);
  return (
    <div className="space-y-6">
      <section aria-label="Chọn giải VCT Kickoff 2027" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {KICKOFF_REGIONS.map((item) => {
          const active = item.region === selectedRegion;

          return (
            <button
              key={item.region}
              type="button"
              aria-pressed={active}
              data-region={item.region}
              onClick={() => setSelectedRegion(item.region)}
              className="schedule-region-card relative isolate grid min-h-32 cursor-pointer grid-cols-[minmax(0,1fr)_minmax(4rem,29%)] items-center gap-2 rounded-xl border p-4 text-left text-white outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#ff8993]"
            >
              <span className="min-w-0">
                <span className="block font-display text-lg leading-tight font-bold">{item.title.replace("VCT 2027: ", "")}</span>
                <span className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#e1e9f4]">
                  <Calendar size={14} aria-hidden="true" className="shrink-0" />{item.dates}
                </span>
                <span className="mt-1 flex items-center gap-1.5 text-xs text-[#d8e0ec]">
                  <MapPin size={14} aria-hidden="true" className="shrink-0" />{item.venue}
                </span>
              </span>
              <Image src={wikiAssets.regionIcons[item.region]} width={110} height={110} alt="" unoptimized className="aspect-square w-full object-contain opacity-55" />
              {active && <Check size={16} aria-hidden="true" className="absolute top-2 right-2 text-white" />}
            </button>
          );
        })}
      </section>

      <div role="group" aria-label="Chế độ xem giải đấu" className="flex flex-wrap gap-2 border-b border-[#293545] pb-3">
        {([
          ["schedule", "Lịch thi đấu"],
          ["bracket", "Nhánh đấu"],
        ] as const).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className="schedule-view-button">
            {label}
          </button>
        ))}
      </div>

      <section ref={contentRef} className="space-y-4" aria-labelledby="schedule-section-title">
        <div>
          <h2 id="schedule-section-title" className="font-display text-2xl font-bold text-white">
            {view === "schedule" ? "Lịch thi đấu" : "Khung nhánh đấu"} · {activeRegion.title}
          </h2>
          <p className="mt-1 text-sm text-[#aab9cc]">{activeRegion.subtitle}</p>
        </div>

        {view === "schedule" ? (
          datedMatches.size ? (
            <div className="space-y-5">
              <p className="text-sm text-[#aab9cc]">Giờ Việt Nam (UTC+7)</p>
              {[...datedMatches].map(([date, dayMatches]) => (
                <section key={date} className="space-y-2">
                  <h3 className="font-display text-lg font-bold text-white"><time dateTime={date}>{date?.split("-").reverse().join("/")}</time></h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {dayMatches.map((match) => (
                      <div key={match.id} className="space-y-2 rounded-xl border border-[#293545] bg-[#121b24] p-3">
                        <p className="text-sm text-[#d8e0ec]">{match.time ?? "Chưa có giờ"} · {match.roundLabel}</p>
                        <MatchNode match={match} teamsById={teamsById} />
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-[#293545] bg-[#121b24] p-5 sm:p-6">
              <Calendar size={22} aria-hidden="true" className="mb-2 text-[#ff8993]" />
              <h3 className="font-display text-lg font-bold text-white">Lịch chi tiết chưa công bố</h3>
              <p className="mt-1 text-sm text-[#aab9cc]">Bạn có thể xem các vòng đấu và ba trận quyết định suất dự Masters trong sơ đồ.</p>
              <button type="button" onClick={() => setView("bracket")} className="schedule-view-button mt-4">Xem khung nhánh đấu</button>
            </div>
          )
        ) : (
          <>
            <p className="text-sm text-[#aab9cc]">Thể thức Triple Elimination · 30 trận. Các ô đội được điền khi có cặp đấu.</p>
            <div role="group" aria-label="Chọn nhánh đấu" className="flex flex-wrap gap-2">
              {tracks.map((option) => (
                <button key={option} type="button" aria-pressed={track === option} onClick={() => setTrack(option)} className="schedule-view-button">
                  {TRACK_META[option].short}
                </button>
              ))}
            </div>
            <BracketRounds
              key={track}
              track={track}
              matches={regionMatches}
              teamsById={teamsById}
            />
          </>
        )}
      </section>
    </div>
  );
}
