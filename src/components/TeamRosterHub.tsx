"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { wikiAssets } from "@/data/wikiAssets";
import { Search, Trophy, Users, ArrowUpRight } from "lucide-react";
import { Player, Region, Team } from "@/types/vct";
import { CountryFlag } from "@/components/CountryFlag";
import { REGION_STYLES } from "@/lib/vctQueries";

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

const REGIONS: Array<Region | "All"> = ["All", "Pacific", "Americas", "EMEA", "CN"];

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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#293545] py-3">
        <div role="group" aria-label="Khu vực" className="flex flex-wrap gap-1">
          {REGIONS.map((region) => {
            const active = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedRegion(region)}
                className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-semibold transition-colors ${
                  active ? "bg-[#ff6572] text-[#161016]" : "text-[#aab9cc] hover:bg-[#172330] hover:text-white"
                }`}
              >
                {region !== "All" && wikiAssets.regionIcons[region] && (
                  <Image
                    src={wikiAssets.regionIcons[region]}
                    width={20}
                    height={20}
                    alt=""
                    unoptimized
                    className="size-5 shrink-0 object-contain"
                  />
                )}
                {region === "All" ? "Tất cả" : region}
              </button>
            );
          })}
        </div>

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
        <p role="status">{filtered.length} đội tuyển</p>
        {showLegacyToggle && (
          <label className="flex min-h-10 cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={includeLegacy}
              onChange={(e) => setIncludeLegacy(e.target.checked)}
              className="accent-[#ff6572]"
            />
            Hiện cả đội ngoài mùa 2027
          </label>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#293545] bg-[#121b24] px-6 py-10 text-center">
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
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map(({ team, roster, titlesCount, internationalTitles }) => {
            const logo = wikiAssets.teamLogos[team.id];
            return (
              <li key={team.id}>
                <Link
                  href={`/teams/${team.id}`}
                  className="group flex h-full flex-col rounded-xl border border-[#293545] bg-[#121b24] p-5 transition-colors hover:border-[#ff8993] hover:bg-[#172330]"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#202d3d] font-display text-lg font-bold text-white">
                      {logo ? <Image src={logo} width={36} height={36} alt="" unoptimized className="size-9 object-contain" /> : team.tag}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-2xl leading-none font-bold text-white">{team.name}</h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#aab9cc]">
                        {wikiAssets.regionIcons[team.region] ? (
                          <Image
                            src={wikiAssets.regionIcons[team.region]}
                            width={18}
                            height={18}
                            alt={team.region}
                            unoptimized
                            className="size-4.5 shrink-0 object-contain"
                          />
                        ) : (
                          <span className={`size-2 rounded-full ${REGION_STYLES[team.region].dot}`} aria-hidden="true" />
                        )}
                        <span>{team.region}</span>
                        <span className="inline-flex items-center gap-1">
                          · <CountryFlag code={team.country} />
                        </span>
                        <span>· {team.foundedYear}</span>
                        {team.isVct2027Partner && (
                          <span className="rounded border border-[#ff6572]/40 bg-[#ff6572]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#ff8993]">
                            Đối tác VCT 2027
                          </span>
                        )}
                        {!team.isVct2027 && <span>· Đội lịch sử</span>}
                      </div>
                    </div>
                    <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 text-[#aab9cc] group-hover:text-[#ff8993]" />
                  </div>

                  {team.aliases.length > 0 && (
                    <p className="mt-3 text-xs text-[#aab9cc]">
                      Tên cũ: {team.aliases.map((alias) => `${alias.name} (${alias.period})`).join(", ")}
                    </p>
                  )}

                  <div className="mt-4 border-t border-[#334052] pt-3">
                    <p className="flex items-center gap-2 text-xs font-semibold text-[#aab9cc]">
                      <Users size={14} aria-hidden="true" /> {team.isVct2027 ? "Đội hình 2027" : "Đội hình"} · {roster.length} tuyển thủ
                    </p>
                    {roster.length > 0 ? (
                      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5 text-sm font-medium text-[#ece8e1]">
                        {roster.map((player) => (
                          <li key={player.id}>
                            {player.ign}
                            {player.isIgl && <span className="ml-1 text-[10px] text-[#ff8993]">IGL</span>}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-[#aab9cc]">Chưa cập nhật đội hình</p>
                    )}
                  </div>

                  <div className="mt-auto pt-4">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#f7d58b]">
                      <Trophy size={14} aria-hidden="true" />
                      <span>{titlesCount} danh hiệu VCT</span>
                      {internationalTitles > 0 && <span>· {internationalTitles} quốc tế</span>}
                    </p>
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
