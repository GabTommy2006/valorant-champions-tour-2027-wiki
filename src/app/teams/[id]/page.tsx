import Image from "next/image";
import { CountryFlag } from "@/components/CountryFlag";
import { wikiAssets } from "@/data/wikiAssets";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Globe,
  History,
  Trophy,
  Users,
  Award,
} from "lucide-react";
import {
  calculateAge,
  getAllTeams,
  getBestPlacements,
  getTeamById,
  getTeamCoaches,
  getTeamParticipations,
  getTeamRoster,
  REGION_STYLES,
} from "@/lib/vctQueries";

export function generateStaticParams() {
  return getAllTeams().map((team) => ({ id: team.id }));
}

export default async function TeamDetailPage({
  params,
}: PageProps<"/teams/[id]">) {
  const { id } = await params;
  const team = getTeamById(id);

  if (!team) {
    notFound();
  }

  const roster = getTeamRoster(team.id);
  const coaches = getTeamCoaches(team.id);
  const participations = getTeamParticipations(team.id);
  const bestPlacements = getBestPlacements(participations);
  const titles = participations.filter((p) => p.placementRank === 1);
  const regionStyle = REGION_STYLES[team.region];
  const teamLogo = wikiAssets.teamLogos[team.id];

  return (
    <div className="space-y-8">
      {/* Back link */}
      <Link
        href="/teams"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8b9bb4] hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Quay lại danh sách đội tuyển
      </Link>

      {/* Team Header */}
      <section className="bg-[#121b24] border border-[#1f2d3a] rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center font-display font-bold text-3xl tracking-wider shrink-0 border border-white/10"
              style={{
                backgroundColor: `${team.logoColor}22`,
                color: team.logoColor,
              }}
            >
              {teamLogo ? <Image src={teamLogo} width={60} height={60} alt="" unoptimized className="size-15 object-contain" /> : team.tag}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display font-bold text-3xl sm:text-4xl uppercase tracking-wide text-white leading-none">
                  {team.name}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded border ${regionStyle.badge}`}
                >
                  {wikiAssets.regionIcons[team.region] && (
                    <Image
                      src={wikiAssets.regionIcons[team.region]}
                      width={20}
                      height={20}
                      alt=""
                      unoptimized
                      className="size-5 object-contain"
                    />
                  )}
                  {regionStyle.label}
                </span>
                {team.isVct2027 ? (
                  <>
                    <span className="text-[11px] font-mono-hud px-2 py-0.5 rounded bg-[#ff4655]/15 text-[#ff4655] border border-[#ff4655]/30">
                      VCT 2027
                    </span>
                    {team.isVct2027Partner && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        Đối tác VCT 2027
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-[11px] font-mono-hud px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                    LEGACY
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#8b9bb4]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Đội VALORANT: <strong className="text-[#ece8e1] font-mono-hud">{team.foundedYear}</strong>
                  {team.orgFoundedYear && team.orgFoundedYear !== team.foundedYear && (
                    <span className="text-[#5c6f87]">
                      (Tổ chức: {team.orgFoundedYear})
                    </span>
                  )}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  Quốc tịch:{" "}
                  <strong className="text-[#ece8e1]">
                    <CountryFlag code={team.country} />
                  </strong>
                </span>
              </div>

              {team.aliases.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-[#8b9bb4]">
                  <History className="w-3.5 h-3.5 text-[#ff4655]" />
                  <span>Tên cũ:</span>
                  <span className="text-[#ece8e1] font-medium">
                    {team.aliases
                      .map((a) => `${a.name} (${a.period})`)
                      .join(" · ")}
                  </span>
                </div>
              )}

              {team.description && (
                <p className="text-sm text-[#8b9bb4] max-w-2xl pt-1">
                  {team.description}
                </p>
              )}
            </div>
          </div>

          {/* Trophy Count Box */}
          <div className="bg-[#0b1117] border border-[#1f2d3a] rounded-xl p-4 min-w-[180px] text-center">
            <div className="flex items-center justify-center gap-1.5 text-amber-400 text-xs font-mono-hud uppercase tracking-wider">
              <Trophy className="w-4 h-4" />
              Tủ cúp VCT
            </div>
            <div className="font-mono-hud text-3xl font-bold text-white mt-1">
              {titles.length}
            </div>
            <div className="text-[11px] text-[#8b9bb4] mt-0.5">
              Danh hiệu chính thức
            </div>
          </div>
        </div>
      </section>

      {/* Best Placements */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-xl uppercase tracking-wide text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-[#ff4655]" />
          Thành tích tốt nhất từng cấp giải
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {bestPlacements.map((bp) => {
            const categoryIcon =
              bp.category === "Regional"
                ? wikiAssets.regionIcons[team.region]
                : wikiAssets.categoryIcons[bp.category];
            return (
              <div
                key={bp.category}
                className="bg-[#121b24] border border-[#1f2d3a] rounded-xl p-5 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono-hud uppercase tracking-wider text-[#8b9bb4]">
                    {categoryIcon && (
                      <Image
                        src={categoryIcon}
                        width={24}
                        height={24}
                        alt=""
                        unoptimized
                        className="size-6 shrink-0 object-contain"
                      />
                    )}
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
                    <span className="text-[#5c6f87] text-lg">Chưa tham dự</span>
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
            );
          })}
        </div>
      </section>

      {/* 2027 Roster */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-xl uppercase tracking-wide text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-[#ff4655]" />
          Đội hình VCT 2027
        </h2>
        {roster.length === 0 ? (
          <div className="bg-[#121b24] border border-[#1f2d3a] rounded-xl p-6 text-sm text-[#8b9bb4]">
            Chưa có dữ liệu đội hình cho mùa giải 2027.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {roster.map((player) => (
              <Link
                key={player.id}
                href={`/players/${player.id}`}
                className="group bg-[#121b24] border border-[#1f2d3a] hover:border-[#ff4655]/60 rounded-xl p-4 flex items-center gap-3.5 transition-all"
              >
                <div className="w-12 h-12 rounded-lg bg-[#172330] border border-[#1f2d3a] flex items-center justify-center font-display font-bold text-lg text-[#8b9bb4] group-hover:text-white shrink-0">
                  {player.ign.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-white group-hover:text-[#ff4655] transition-colors truncate">
                      {player.ign}
                    </span>
                    {player.isIgl && (
                      <span className="text-[10px] font-mono-hud px-1.5 py-0.5 rounded bg-[#ff4655]/15 text-[#ff4655]">
                        IGL
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#8b9bb4] truncate">
                    {player.realName}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] font-mono-hud text-[#5c6f87]">
                    <span>{player.role}</span>
                    <span>·</span>
                    <CountryFlag code={player.country} showName={false} />
                    {calculateAge(player.birthDate) !== null && (
                      <>
                        <span>·</span>
                        <span>{calculateAge(player.birthDate)}t</span>
                      </>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {coaches.length > 0 && (
          <div className="pt-2 space-y-2">
            <h3 className="text-xs font-mono-hud uppercase tracking-wider text-[#8b9bb4]">
              Ban huấn luyện (2027)
            </h3>
            <div className="flex flex-wrap gap-3">
              {coaches.map((coach) => (
                <div
                  key={coach.id}
                  className="bg-[#121b24] border border-[#1f2d3a] rounded-lg px-3.5 py-2 flex items-center gap-2.5 text-sm"
                >
                  <CountryFlag code={coach.country} showName={false} />
                  <span className="font-semibold text-white">{coach.ign}</span>
                  <span className="text-[11px] font-mono-hud px-1.5 py-0.5 rounded bg-[#172330] text-[#8b9bb4]">
                    {coach.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Tournament History */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-xl uppercase tracking-wide text-white flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          Lịch sử giải đấu VCT (2021–2026)
        </h2>
        <div className="bg-[#121b24] border border-[#1f2d3a] rounded-xl overflow-hidden">
          {participations.length === 0 ? (
            <div className="p-6 text-sm text-[#8b9bb4]">
              Chưa có dữ liệu thành tích giải đấu.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#1f2d3a] bg-[#0e161e] text-[11px] font-mono-hud uppercase tracking-wider text-[#8b9bb4]">
                    <th className="py-3 px-4">Năm</th>
                    <th className="py-3 px-4">Giải đấu</th>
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
