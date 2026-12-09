"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Trophy } from "lucide-react";
import { CountryFlag } from "@/components/CountryFlag";
import {
  calculateAge,
  getAllPlayers,
  getPlayerParticipations,
  getTeamById,
  REGION_STYLES,
} from "@/lib/vctQueries";
import { Region } from "@/types/vct";

const REGIONS: Array<Region | "All"> = ["All", "Pacific", "Americas", "EMEA", "CN"];

export default function PlayersPage() {
  const [selectedRegion, setSelectedRegion] = useState<Region | "All">("All");
  const [query, setQuery] = useState("");

  const players = getAllPlayers();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return players.filter((p) => {
      if (selectedRegion !== "All" && p.region !== selectedRegion) return false;
      if (!q) return true;
      const team = p.currentTeamId ? getTeamById(p.currentTeamId) : null;
      return (
        p.ign.toLowerCase().includes(q) ||
        p.realName.toLowerCase().includes(q) ||
        p.countryName.toLowerCase().includes(q) ||
        (team && team.name.toLowerCase().includes(q))
      );
    });
  }, [players, selectedRegion, query]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-3xl uppercase tracking-wide text-white">
          Danh sách Tuyển thủ VCT
        </h1>
        <p className="text-sm text-[#8b9bb4] mt-1">
          Thông tin cá nhân, đội tuyển hiện tại và thành tích chính thức của các tuyển thủ VALORANT.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-[#121b24] border border-[#1f2d3a] p-3 rounded-xl">
        <div className="flex flex-wrap items-center gap-1.5">
          {REGIONS.map((region) => {
            const active = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide uppercase transition-colors cursor-pointer ${
                  active
                    ? "bg-[#ff4655] text-white"
                    : "bg-[#172330] text-[#8b9bb4] hover:text-white hover:bg-[#1e2e3f]"
                }`}
              >
                {region === "All" ? "Tất cả khu vực" : region}
              </button>
            );
          })}
        </div>

        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-[#8b9bb4] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tuyển thủ, quốc tịch, đội..."
            className="w-full bg-[#0b1117] border border-[#1f2d3a] rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-[#5c6f87] focus:outline-none focus:border-[#ff4655]"
          />
        </div>
      </div>

      {/* Players Table */}
      <div className="bg-[#121b24] border border-[#1f2d3a] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1f2d3a] bg-[#0e161e] text-[11px] font-mono-hud uppercase tracking-wider text-[#8b9bb4]">
                <th className="py-3 px-4">Tuyển thủ</th>
                <th className="py-3 px-4">Đội hiện tại</th>
                <th className="py-3 px-4">Khu vực</th>
                <th className="py-3 px-4">Vai trò</th>
                <th className="py-3 px-4">Quốc tịch</th>
                <th className="py-3 px-4 text-right">Tuổi</th>
                <th className="py-3 px-4 text-right">Danh hiệu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f2d3a]/70 text-sm">
              {filtered.map((player) => {
                const team = player.currentTeamId
                  ? getTeamById(player.currentTeamId)
                  : null;
                const titles = getPlayerParticipations(player.id).filter(
                  (p) => p.placementRank === 1
                ).length;
                const regionStyle = REGION_STYLES[player.region];

                return (
                  <tr
                    key={player.id}
                    className="hover:bg-[#172330]/60 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <Link
                        href={`/players/${player.id}`}
                        className="group flex flex-col"
                      >
                        <span className="font-semibold text-white group-hover:text-[#ff4655] transition-colors">
                          {player.ign}
                          {player.isIgl && (
                            <span className="ml-1.5 text-[10px] font-mono-hud px-1.5 py-0.5 rounded bg-[#ff4655]/15 text-[#ff4655]">
                              IGL
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-[#8b9bb4]">
                          {player.realName}
                        </span>
                      </Link>
                    </td>
                    <td className="py-3 px-4">
                      {team ? (
                        <Link
                          href={`/teams/${team.id}`}
                          className="inline-flex items-center gap-2 text-xs font-medium text-[#ece8e1] hover:text-[#ff4655]"
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: team.logoColor }}
                          />
                          {team.name}
                        </Link>
                      ) : (
                        <span className="text-xs text-[#5c6f87] italic">
                          Free Agent
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded border ${regionStyle.badge}`}
                      >
                        {player.region}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#cbd5e1]">
                      {player.role}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#cbd5e1]">
                      <CountryFlag code={player.country} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono-hud text-xs text-[#cbd5e1]">
                      {calculateAge(player.birthDate)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {titles > 0 ? (
                        <span className="inline-flex items-center gap-1 font-mono-hud text-xs text-amber-400">
                          <Trophy className="w-3.5 h-3.5" />
                          {titles}
                        </span>
                      ) : (
                        <span className="font-mono-hud text-xs text-[#5c6f87]">
                          —
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
