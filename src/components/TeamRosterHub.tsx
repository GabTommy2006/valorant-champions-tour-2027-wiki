"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { wikiAssets } from "@/data/wikiAssets";
import { Search, Trophy, ArrowUpRight } from "lucide-react";
import { Player, Region, Team } from "@/types/vct";
import { CountryFlag } from "@/components/CountryFlag";
import { RegionFilter } from "@/components/RegionFilter";
import { RegionResultCount } from "@/components/RegionResultCount";

interface TeamCardItem {
  team: Team;
  roster: Player[];
  titlesCount: number;
  internationalTitles: number;
}

interface TeamRosterHubProps {
  items: TeamCardItem[];
  showLegacyToggle?: boolean;
}

// Chỉ đổi màu logo đơn sắc có khoảng âm trong suốt.
const WHITE_TEAM_LOGOS = new Set(["fnc", "loud"]);

export function TeamRosterHub({
  items,
  showLegacyToggle = false,
}: TeamRosterHubProps) {
  const [selectedRegion, setSelectedRegion] = useState<Region | "All">("All");
  const [query, setQuery] = useState("");
  const [includeLegacy, setIncludeLegacy] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(({ team, roster }) => {
      if (!showLegacyToggle && !team.isVct2027) return false;
      if (showLegacyToggle && !includeLegacy && !team.isVct2027) return false;
      if (selectedRegion !== "All" && team.region !== selectedRegion) return false;
      if (!q) return true;

      const matchName =
        team.name.toLowerCase().includes(q) ||
        team.tag.toLowerCase().includes(q);
      const matchAlias = team.aliases.some(
        (a) =>
          a.name.toLowerCase().includes(q) || a.tag.toLowerCase().includes(q)
      );
      const matchPlayer = roster.some(
        (p) =>
          p.ign.toLowerCase().includes(q) ||
          p.realName.toLowerCase().includes(q)
      );

      return matchName || matchAlias || matchPlayer;
    });
  }, [items, selectedRegion, query, includeLegacy, showLegacyToggle]);

  const cardDelay = Math.min(36, 420 / Math.max(1, filtered.length - 1));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#293545] py-3">
        <RegionFilter value={selectedRegion} onChange={setSelectedRegion} />

        <label className="relative w-full sm:w-72">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#aab9cc]" />
          <span className="sr-only">Tìm đội, tên cũ hoặc tuyển thủ</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm đội, tên cũ hoặc tuyển thủ"
            className="min-h-11 w-full rounded-md border border-[#334052] bg-[#121b24] pr-3 pl-9 text-sm text-white placeholder:text-[#aab9cc]"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#aab9cc]">
        <RegionResultCount count={filtered.length} region={selectedRegion} label="đội tuyển" />
        {showLegacyToggle && (
          <button
            type="button"
            role="switch"
            aria-checked={includeLegacy}
            onClick={() => setIncludeLegacy((prev) => !prev)}
            className={`group inline-flex min-h-10 cursor-pointer items-center gap-3 rounded-lg border px-3.5 text-sm font-semibold transition-colors ${
              includeLegacy
                ? "border-[#a74d5c] bg-[#ff6572]/15 text-white"
                : "border-[#293545] bg-[#121b24] text-[#aab9cc] hover:border-[#3b4d63] hover:text-white"
            }`}
          >
            <span
              aria-hidden="true"
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                includeLegacy ? "bg-[#ff6572]" : "bg-[#293545]"
              }`}
            >
              <span
                className={`inline-block size-3.5 rounded-full bg-white shadow transition-transform ${
                  includeLegacy ? "translate-x-4.5" : "translate-x-1"
                }`}
              />
            </span>
            <span>Hiện đội chưa góp mặt giải chính 2027</span>
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div key={selectedRegion} className="region-results rounded-xl border border-[#293545] bg-[#121b24] px-6 py-10 text-center">
          <p className="text-sm text-[#d2dae5]">Không tìm thấy đội tuyển phù hợp.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedRegion("All");
              setIncludeLegacy(false);
            }}
            className="mt-2 min-h-11 cursor-pointer text-sm font-semibold text-[#ff8993] hover:underline"
          >
            Xóa bộ lọc
          </button>
        </div>
      ) : (
        <ul key={selectedRegion} className="team-card-grid">
          {filtered.map(({ team, roster, titlesCount, internationalTitles }, index) => {
            const logo = wikiAssets.teamLogos[team.id];
            const regionIcon = wikiAssets.regionIcons[team.region];

            return (
              <li key={team.id} className="team-card-result" style={{ animationDelay: `${Math.round(index * cardDelay)}ms` }}>
                <Link
                  href={`/teams/${team.id}`}
                  className="team-card"
                  data-region={team.region}
                >
                  <span aria-hidden="true" className="team-card-swirl" />
                  <span aria-hidden="true" className="team-card-edge" />
                  <div className="team-card-emblem">
                    <div className="relative z-10 flex items-center justify-between gap-2 text-xs font-semibold text-[#ece8e1]">
                      <span className="flex items-center gap-1.5">
                        {regionIcon && <Image src={regionIcon} width={18} height={18} alt="" unoptimized className="size-4.5 object-contain" />}
                        {team.region}
                      </span>
                      <span className="rounded border border-white/25 bg-[#090b10]/55 px-2 py-1">{team.tag}</span>
                    </div>
                    <div className="team-card-logo">
                      {logo ? (
                        <Image
                          src={logo}
                          width={136}
                          height={136}
                          alt=""
                          unoptimized
                          className={`size-34 object-contain ${WHITE_TEAM_LOGOS.has(team.id) ? "team-card-logo-white" : ""}`}
                        />
                      ) : (
                        <span className="font-display text-5xl font-bold text-white" aria-hidden="true">{team.tag}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col px-4 pt-3">
                    <h3 className="font-display text-2xl leading-tight font-bold text-white [overflow-wrap:anywhere]">{team.name}</h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-[#c7d0df]">
                      <CountryFlag code={team.country} />
                      <span>· Thành lập {team.foundedYear}</span>
                      {!team.isVct2027 && <span>· Đội lịch sử</span>}
                    </div>
                    {team.isVct2027Partner && (
                      <span className="team-card-partner mt-2.5 self-start rounded-md border px-2 py-1 text-xs font-semibold">
                        Đối tác VCT 2027
                      </span>
                    )}
                    {team.aliases.length > 0 && (
                      <p className="mt-2 text-xs leading-relaxed text-[#b9c3d1]">
                        Tên cũ: {team.aliases.map((alias) => `${alias.name} (${alias.period})`).join(", ")}
                      </p>
                    )}

                    <div className="mt-4 border-t border-white/20 pt-3">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                        <p className="font-display text-base font-bold text-white">{team.isVct2027 ? "Đội hình 2027" : "Đội hình"}</p>
                        <span className="text-right font-medium text-[#c7d0df] tabular-nums">{roster.length} tuyển thủ</span>
                      </div>
                      {roster.length > 0 ? (
                        <ul className="mt-2 divide-y divide-white/12 text-sm font-medium text-[#ece8e1]">
                          {roster.map((player) => (
                            <li key={player.id} className="flex min-w-0 items-center gap-2.5 py-1.5">
                              <CountryFlag code={player.country} showName={false} className="w-[18px] shrink-0" />
                              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{player.ign}</span>
                              {player.isIgl && <span className="team-card-accent shrink-0 rounded border border-current px-1.5 py-0.5 text-[10px] leading-none">IGL</span>}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-sm text-[#b9c3d1]">Chưa cập nhật đội hình</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-white/20 px-4 py-3">
                    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium text-[#f7d58b]">
                      <Trophy size={14} aria-hidden="true" />
                      <span>{titlesCount} danh hiệu VCT</span>
                      {internationalTitles > 0 && <span>· {internationalTitles} quốc tế</span>}
                    </p>
                    <span className="team-card-accent inline-flex items-center gap-1.5 text-xs font-semibold">
                      Hồ sơ đội <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
