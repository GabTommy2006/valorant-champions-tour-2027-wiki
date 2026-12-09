import Image from "next/image";
import Link from "next/link";
import { CountryFlag } from "@/components/CountryFlag";
import { wikiAssets } from "@/data/wikiAssets";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Globe,
  History,
  Shield,
  Trophy,
  Award,
} from "lucide-react";
import {
  calculateAge,
  getAllPlayers,
  getBestPlacements,
  getPlayerById,
  getPlayerParticipations,
  getPlayerTopAgents,
  getTeamById,
  REGION_STYLES,
} from "@/lib/vctQueries";

export function generateStaticParams() {
  return getAllPlayers().map((player) => ({ id: player.id }));
}

export default async function PlayerDetailPage({
  params,
}: PageProps<"/players/[id]">) {
  const { id } = await params;
  const player = getPlayerById(id);

  if (!player) {
    notFound();
  }

  const currentTeam = player.currentTeamId
    ? getTeamById(player.currentTeamId)
    : null;
  const participations = getPlayerParticipations(player.id);
  const topAgents = getPlayerTopAgents(player.id);
  const bestPlacements = getBestPlacements(participations);
  const titles = participations.filter((p) => p.placementRank === 1);
  const regionStyle = REGION_STYLES[player.region];
  const age = calculateAge(player.birthDate);

  return (
    <div className="space-y-8">
      <Link
        href="/players"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8b9bb4] hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Quay lại danh sách tuyển thủ
      </Link>

      {/* Player Header */}
      <section className="bg-[#121b24] border border-[#1f2d3a] rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            {/* Avatar Placeholder */}
            <div className="w-20 h-20 rounded-2xl bg-[#172330] border border-[#1f2d3a] flex items-center justify-center font-display font-bold text-3xl text-[#8b9bb4] shrink-0">
              {player.ign.slice(0, 2).toUpperCase()}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-wide text-white leading-none">
                  {player.ign}
                </h1>
                {player.isIgl && (
                  <span className="text-xs font-mono-hud px-2 py-0.5 rounded bg-[#ff4655]/15 text-[#ff4655] border border-[#ff4655]/30">
                    IGL
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded border ${regionStyle.badge}`}
                >
                  {wikiAssets.regionIcons[player.region] && (
                    <Image
                      src={wikiAssets.regionIcons[player.region]}
                      width={20}
                      height={20}
                      alt=""
                      unoptimized
                      className="size-5 shrink-0 object-contain"
                    />
                  )}
                  {regionStyle.label}
                </span>
              </div>

              <p className="text-sm text-[#cbd5e1]">{player.realName}</p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#8b9bb4] pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Ngày sinh:{" "}
                  <strong className="text-[#ece8e1] font-mono-hud">
                    {player.birthDate && age !== null
                      ? `${player.birthDate} (${age} tuổi)`
                      : "Đang cập nhật"}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  Quốc tịch:{" "}
                  <strong className="text-[#ece8e1]">
                    <CountryFlag code={player.country} />
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  Đội hiện tại:{" "}
                  {currentTeam ? (
                    <Link
                      href={`/teams/${currentTeam.id}`}
                      className="inline-flex items-center gap-1.5 text-[#ff4655] font-semibold hover:underline"
                    >
                      {wikiAssets.teamLogos[currentTeam.id] && (
                        <Image
                          src={wikiAssets.teamLogos[currentTeam.id]!}
                          width={24}
                          height={24}
                          alt=""
                          unoptimized
                          className="size-6 shrink-0 object-contain"
                        />
                      )}
                      {currentTeam.name}
                    </Link>
                  ) : (
                    <span className="italic text-[#5c6f87]">Free Agent</span>
                  )}
                </span>
              </div>
              {topAgents.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-mono-hud uppercase tracking-wider text-[#8b9bb4] mr-1">
                    Agent tủ:
                  </span>
                  {topAgents.map((agent) => (
                    <span
                      key={agent}
                      className="text-xs px-2 py-0.5 rounded bg-[#172330] border border-[#293545] text-[#ece8e1] font-medium"
                    >
                      {agent}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Trophy Count */}
          <div className="bg-[#0b1117] border border-[#1f2d3a] rounded-xl p-4 min-w-[180px] text-center">
            <div className="flex items-center justify-center gap-1.5 text-amber-400 text-xs font-mono-hud uppercase tracking-wider">
              <Trophy className="w-4 h-4" />
              Danh hiệu cá nhân
            </div>
            <div className="font-mono-hud text-3xl font-bold text-white mt-1">
              {titles.length}
            </div>
            <div className="text-[11px] text-[#8b9bb4] mt-0.5">
              Giải VCT chính thức
            </div>
          </div>
        </div>
      </section>

      {/* Best Placements */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-xl uppercase tracking-wide text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-[#ff4655]" />
          Thành tích cao nhất
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {bestPlacements.map((bp) => (
            <div
              key={bp.category}
              className="bg-[#121b24] border border-[#1f2d3a] rounded-xl p-5 flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-mono-hud uppercase tracking-wider text-[#8b9bb4]">
                  {bp.category === "Regional" ? "Khu vực (League)" : bp.category}
                </div>
                <div className="font-display font-bold text-2xl text-white mt-1">
                  {bp.bestLabel ? (
                    <span
                      className={
                        bp.bestRank === 1 ? "text-amber-400" : "text-white"
                      }
                    >
                      {bp.bestLabel}
                    </span>
                  ) : (
                    <span className="text-[#5c6f87] text-lg">—</span>
                  )}
                </div>
                {bp.eventLabels.length > 0 && (
                  <div className="font-mono-hud text-xs text-[#8b9bb4] mt-1 leading-relaxed">
                    {bp.eventLabels.join(" · ")}
                  </div>
                )}
              </div>
              {bp.titlesCount > 0 && (
                <div className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono-hud text-xs font-semibold">
                  {bp.titlesCount}× Vô địch
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Career Team History */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-xl uppercase tracking-wide text-white flex items-center gap-2">
          <History className="w-5 h-5 text-[#ff4655]" />
          Các đội tuyển từng thi đấu
        </h2>
        <div className="bg-[#121b24] border border-[#1f2d3a] rounded-xl divide-y divide-[#1f2d3a]/70">
          {[...player.teamHistory].reverse().map((item, idx) => (
            <div
              key={`${item.teamName}-${idx}`}
              className="p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                {item.teamId && wikiAssets.teamLogos[item.teamId] ? (
                  <Image
                    src={wikiAssets.teamLogos[item.teamId]!}
                    width={28}
                    height={28}
                    alt=""
                    unoptimized
                    className="size-7 shrink-0 object-contain"
                  />
                ) : (
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      item.endDate === null ? "bg-[#ff4655]" : "bg-[#5c6f87]"
                    }`}
                  />
                )}
                {item.teamId ? (
                  <Link
                    href={`/teams/${item.teamId}`}
                    className="font-medium text-white hover:text-[#ff4655] transition-colors"
                  >
                    {item.teamName}
                  </Link>
                ) : (
                  <span className="font-medium text-[#cbd5e1]">
                    {item.teamName}
                  </span>
                )}
                {item.endDate === null && (
                  <span className="text-[10px] font-mono-hud px-2 py-0.5 rounded bg-[#ff4655]/15 text-[#ff4655]">
                    HIỆN TẠI
                  </span>
                )}
              </div>
              <span className="font-mono-hud text-xs text-[#8b9bb4]">
                {item.startDate} — {item.endDate ?? "Nay"}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Tournament Achievements */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-xl uppercase tracking-wide text-white flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          Lịch sử thành tích VCT (2021–2026)
        </h2>
        <div className="bg-[#121b24] border border-[#1f2d3a] rounded-xl overflow-hidden">
          {participations.length === 0 ? (
            <div className="p-6 text-sm text-[#8b9bb4]">
              Tân binh VCT 2027 — Chưa có lịch sử thi đấu VCT Tier-1 (2021–2026).
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#1f2d3a] bg-[#0e161e] text-[11px] font-mono-hud uppercase tracking-wider text-[#8b9bb4]">
                    <th className="py-3 px-4">Năm</th>
                    <th className="py-3 px-4">Giải đấu</th>
                    <th className="py-3 px-4">Màu áo</th>
                    <th className="py-3 px-4">Cấp độ</th>
                    <th className="py-3 px-4 text-right">Thứ hạng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1f2d3a]/70 text-sm">
                  {participations.map((p) => (
                    <tr key={p.id} className="hover:bg-[#172330]/50">
                      <td className="py-3 px-4 font-mono-hud text-xs text-[#8b9bb4]">
                        {p.event.year}
                      </td>
                      <td className="py-3 px-4 font-medium text-white">
                        <span className="inline-flex items-center gap-2.5">
                          {(() => {
                            const icon =
                              wikiAssets.eventLogos[p.event.id] ??
                              (p.event.category === "Regional"
                                ? wikiAssets.regionIcons[p.event.region]
                                : wikiAssets.categoryIcons[p.event.category]);
                            return icon ? (
                              <Image
                                src={icon}
                                width={24}
                                height={24}
                                alt=""
                                unoptimized
                                className="size-6 shrink-0 object-contain"
                              />
                            ) : null;
                          })()}
                          {p.event.name}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {p.team ? (
                          <Link
                            href={`/teams/${p.team.id}`}
                            className="inline-flex items-center gap-2 text-xs text-[#cbd5e1] hover:text-[#ff4655]"
                          >
                            {wikiAssets.teamLogos[p.team.id] ? (
                              <Image
                                src={wikiAssets.teamLogos[p.team.id]!}
                                width={28}
                                height={28}
                                alt=""
                                unoptimized
                                className="size-7 shrink-0 object-contain"
                              />
                            ) : (
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: p.team.logoColor }}
                              />
                            )}
                            {p.team.name}
                          </Link>
                        ) : (
                          <span className="text-xs text-[#8b9bb4]">
                            {p.teamName}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[11px] font-mono-hud px-2 py-0.5 rounded border ${
                            p.event.category === "Champions"
                              ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                              : p.event.category === "Masters"
                              ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                              : "bg-sky-500/15 text-sky-300 border-sky-500/30"
                          }`}
                        >
                          {p.event.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono-hud font-semibold">
                        <span
                          className={
                            p.placementRank === 1
                              ? "text-amber-400"
                              : p.placementRank === 2
                              ? "text-slate-300"
                              : p.placementRank === 3
                              ? "text-orange-400"
                              : "text-[#8b9bb4]"
                          }
                        >
                          {p.placementLabel}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
