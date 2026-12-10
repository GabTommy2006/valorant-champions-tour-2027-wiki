"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, SearchX, Trophy, X } from "lucide-react";
import { CountryFlag } from "@/components/CountryFlag";
import { PlayerAge } from "@/components/PlayerAge";
import { RegionFilter } from "@/components/RegionFilter";
import { RegionResultCount } from "@/components/RegionResultCount";
import { wikiAssets } from "@/data/wikiAssets";
import {
  getAllPlayers,
  getCountryDisplay,
  getPlayerParticipations,
  getTeamById,
  REGION_STYLES,
} from "@/lib/vctQueries";
import type { Region } from "@/types/vct";

function normalizeSearch(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
}

export default function PlayersPage() {
  const [selectedRegion, setSelectedRegion] = useState<Region | "All">("All");
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const players = getAllPlayers();

  const filtered = useMemo(() => {
    const q = normalizeSearch(query.trim());

    return players.filter((player) => {
      if (selectedRegion !== "All" && player.region !== selectedRegion) return false;
      if (!q) return true;

      const team = player.currentTeamId ? getTeamById(player.currentTeamId) : undefined;
      return [
        player.ign,
        player.realName,
        player.countryName,
        getCountryDisplay(player.country).name,
        team?.name ?? "",
        team?.tag ?? "",
      ].some((value) => normalizeSearch(value).includes(q));
    });
  }, [players, selectedRegion, query]);

  function clearSearch() {
    setQuery("");
    searchInput.current?.focus();
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-wide text-white uppercase sm:text-4xl">
          Danh sách tuyển thủ VCT
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#aab9cc]">
          Tra cứu tuyển thủ theo tên, đội tuyển hoặc khu vực VCT.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#293545] py-3">
        <RegionFilter value={selectedRegion} onChange={setSelectedRegion} />

        <div className="relative w-full lg:w-80">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#aab9cc]" />
          <label htmlFor="player-search" className="sr-only">Tìm tuyển thủ, quốc tịch hoặc đội tuyển</label>
          <input
            id="player-search"
            ref={searchInput}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm tuyển thủ, quốc tịch hoặc đội"
            className="min-h-11 w-full rounded-md border border-[#334052] bg-[#121b24] pr-11 pl-9 text-sm text-white placeholder:text-[#aab9cc] [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Xóa tìm kiếm"
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-md text-[#aab9cc] hover:text-white"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <RegionResultCount count={filtered.length} region={selectedRegion} label="tuyển thủ" />

      {filtered.length === 0 ? (
        <div key={selectedRegion} className="region-results grid min-h-64 place-items-center rounded-xl border border-[#293545] bg-[#101720] px-5 py-9 text-center">
          <div className="mx-auto max-w-sm">
            <SearchX size={27} strokeWidth={1.6} aria-hidden="true" className="mx-auto mb-3 text-[#ff8993]" />
            <h2 className="font-display text-xl font-bold text-white">Không tìm thấy tuyển thủ</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#aab9cc]">
              Thử tên trong game, tên đội hoặc chọn khu vực khác.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedRegion("All");
                clearSearch();
              }}
              className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-md border border-[#a74d5c] bg-[#ff6572]/12 px-4 text-sm font-semibold text-[#ffb2ba] hover:bg-[#ff6572]/22 hover:text-white"
            >
              Xóa bộ lọc
            </button>
          </div>
        </div>
      ) : (
        <div key={selectedRegion} className="region-results overflow-hidden rounded-xl border border-[#293545] bg-[#121b24]">
          <table className="w-full table-fixed border-collapse text-left lg:table-auto">
            <thead className="border-b border-[#293545] bg-[#0e161e] text-xs tracking-wide text-[#aab9cc] uppercase">
              <tr>
                <th scope="col" className="w-[57%] px-3 py-3 sm:px-4 lg:w-auto lg:px-5">Tuyển thủ</th>
                <th scope="col" className="px-3 py-3 sm:px-4 lg:px-5">Đội hiện tại</th>
                <th scope="col" className="hidden px-5 py-3 lg:table-cell">Khu vực</th>
                <th scope="col" className="hidden px-5 py-3 lg:table-cell">Vai trò</th>
                <th scope="col" className="hidden px-5 py-3 lg:table-cell">Quốc tịch</th>
                <th scope="col" className="hidden px-5 py-3 text-right lg:table-cell">Tuổi</th>
                <th scope="col" className="hidden px-5 py-3 text-right lg:table-cell">Danh hiệu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#293545]/70">
              {filtered.map((player) => {
                const team = player.currentTeamId ? getTeamById(player.currentTeamId) : undefined;
                const logo = team ? wikiAssets.teamLogos[team.id] : undefined;
                const titles = getPlayerParticipations(player.id).filter((p) => p.placementRank === 1).length;
                const role = player.isIgl ? "IGL" : player.role;
                const regionIcon = wikiAssets.regionIcons[player.region];

                return (
                  <tr key={player.id} className="transition-colors hover:bg-[#172330]/65 focus-within:bg-[#172330]/65">
                    <td className="px-3 py-3 sm:px-4 lg:px-5">
                      <Link href={`/players/${player.id}`} className="group block rounded-sm">
                        <span className="block text-base leading-tight font-bold text-white transition-colors group-hover:text-[#ff8993] [overflow-wrap:anywhere]">
                          {player.ign}
                        </span>
                        {player.realName && (
                          <span className="mt-1 block text-xs leading-snug text-[#aab9cc] [overflow-wrap:anywhere] lg:text-sm">
                            {player.realName}
                          </span>
                        )}
                        <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#c7d0df] lg:hidden">
                          <CountryFlag code={player.country} showName={false} />
                          <span className={role === "IGL" ? "font-semibold text-[#ff8993]" : undefined}>{role}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 py-3 sm:px-4 lg:px-5">
                      {team ? (
                        <Link href={`/teams/${team.id}`} className="inline-flex max-w-full items-center gap-2 rounded-sm text-sm font-medium text-[#ece8e1] hover:text-[#ff8993]">
                          {logo ? (
                            <Image src={logo} width={32} height={32} alt="" unoptimized className="size-6 shrink-0 object-contain lg:size-8" />
                          ) : (
                            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: team.logoColor }} />
                          )}
                          <span className="min-w-0 [overflow-wrap:anywhere]">{team.name}</span>
                        </Link>
                      ) : (
                        <span className="text-sm text-[#aab9cc]">Chưa có đội</span>
                      )}
                    </td>
                    <td className="hidden px-5 py-3 lg:table-cell">
                      <span className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-semibold ${REGION_STYLES[player.region].badge}`}>
                        {regionIcon && <Image src={regionIcon} width={18} height={18} alt="" unoptimized className="size-4.5 shrink-0 object-contain" />}
                        {player.region}
                      </span>
                    </td>
                    <td className={`hidden px-5 py-3 text-sm lg:table-cell ${role === "IGL" ? "font-semibold text-[#ff8993]" : "text-[#cbd5e1]"}`}>
                      {role}
                    </td>
                    <td className="hidden px-5 py-3 text-sm text-[#cbd5e1] lg:table-cell">
                      <CountryFlag code={player.country} />
                    </td>
                    <td className="hidden px-5 py-3 text-right text-sm text-[#cbd5e1] tabular-nums lg:table-cell">
                      <PlayerAge birthDate={player.birthDate} mode="number" />
                    </td>
                    <td className="hidden px-5 py-3 text-right text-sm tabular-nums lg:table-cell">
                      {titles > 0 ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-amber-400">
                          <Trophy size={15} aria-hidden="true" />
                          {titles}
                        </span>
                      ) : (
                        <span className="text-[#aab9cc]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
