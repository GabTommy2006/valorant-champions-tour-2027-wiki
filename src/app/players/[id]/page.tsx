import Image from "next/image";
import Link from "next/link";
import { CountryFlag } from "@/components/CountryFlag";
import { PlayerAge } from "@/components/PlayerAge";
import { AchievementCategory } from "@/components/AchievementCategory";
import { ProfileBanner } from "@/components/ProfileBanner";
import { ProfileSocialLinks } from "@/components/ProfileSocialLinks";
import { getAgentIcon, getTeamLogoByName, wikiAssets } from "@/data/wikiAssets";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  History,
  Trophy,
  Award,
} from "lucide-react";
import {
  getAllPlayers,
  getBestPlacements,
  getPlayerById,
  getPlayerParticipations,
  getPlayerTopAgents,
  getTeamById,
} from "@/lib/vctQueries";

export function generateStaticParams() {
  return getAllPlayers().map((player) => ({ id: player.id }));
}

export default function PlayerDetailPage({
  params,
}: PageProps<"/players/[id]">) {
  return (
    <Suspense fallback={<p role="status">Đang tải hồ sơ tuyển thủ…</p>}>
      <PlayerDetails params={params} />
    </Suspense>
  );
}

async function PlayerDetails({ params }: Pick<PageProps<"/players/[id]">, "params">) {
  const { id } = await params;
  const player = getPlayerById(id);

  if (!player) {
    notFound();
  }

  const currentTeam = player.currentTeamId
    ? getTeamById(player.currentTeamId)
    : null;
  const participations = getPlayerParticipations(player.id);
  const debutYear = participations.at(-1)?.event.year;
  const topAgents = getPlayerTopAgents(player.id);
  const bestPlacements = getBestPlacements(participations);
  const titles = participations.filter((p) => p.placementRank === 1);
  const currentLogo = currentTeam ? wikiAssets.teamLogos[currentTeam.id] : undefined;
  const portrait = wikiAssets.playerPortraits[player.id];

  return (
    <div className="space-y-8">
      <Link
        href="/players"
        className="group inline-flex min-h-11 items-center gap-3 rounded-lg border border-[#a74d5c] bg-[#ff6572]/12 px-4 text-sm font-semibold text-[#ffb2ba] transition-colors hover:border-[#ff8993] hover:bg-[#ff6572]/22 hover:text-white"
      >
        <ArrowLeft
          size={16}
          aria-hidden="true"
          className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5"
        />
        Quay lại danh sách tuyển thủ
      </Link>

      <ProfileBanner
        name={player.ign}
        region={player.region}
        team={currentTeam}
        image={portrait}
        monogram={player.ign.slice(0, 2).toUpperCase()}
        portrait
        titles={titles.length}
        events={new Set(participations.map(({ eventId }) => eventId)).size}
        status={player.isIgl ? "IGL" : player.role}
      >
        {player.realName && <p className="mt-4 text-lg leading-snug font-medium text-[#d8e0ec] sm:text-2xl">{player.realName}</p>}
        <dl className="profile-banner-facts">
          <div>
            <dt>Đội hiện tại</dt>
            <dd>
              {currentTeam ? (
                <Link href={`/teams/${currentTeam.id}`} className="profile-banner-highlight inline-flex items-center gap-2 hover:underline">
                  {currentLogo && <Image src={currentLogo} width={30} height={30} alt="" unoptimized className="size-7.5 shrink-0 object-contain" />}
                  {currentTeam.name}
                </Link>
              ) : "Chưa có đội"}
            </dd>
          </div>
          <div>
            <dt>{player.country === "UN" ? "Cờ hiển thị" : "Quốc tịch"}</dt>
            <dd><CountryFlag code={player.country} className="[&_img]:h-4 [&_img]:w-6" /></dd>
          </div>
          <div>
            <dt>Ngày sinh</dt>
            <dd><PlayerAge birthDate={player.birthDate} mode="full" /></dd>
          </div>
          {debutYear !== undefined && (
            <div>
              <dt>Năm ra mắt VCT</dt>
              <dd className="tabular-nums">{debutYear}</dd>
            </div>
          )}
        </dl>
        {topAgents.length > 0 && (
          <div className="mt-5 border-t border-white/15 pt-4">
            <p className="mb-2.5 text-base font-semibold text-[#d8e0ec]">Agent thường chơi</p>
            <ul className="flex flex-wrap gap-2">
            {topAgents.map((agent) => (
              <li
                key={agent}
                className="profile-banner-label inline-flex items-center gap-2 rounded-lg border py-1 pr-2.5 pl-1 text-sm font-medium"
              >
                <Image
                  src={getAgentIcon(agent)}
                  width={44}
                  height={44}
                  alt=""
                  unoptimized
                  className="size-10 shrink-0 rounded-md object-cover sm:size-11"
                />
                {agent}
              </li>
            ))}
            </ul>
          </div>
        )}
        <ProfileSocialLinks socials={player.socials} />
      </ProfileBanner>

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
                <AchievementCategory placement={bp} region={player.region} />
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
                {(() => {
                  const logo = getTeamLogoByName(item.teamId, item.teamName);
                  return logo ? (
                    <Image
                      src={logo}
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
                  );
                })()}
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
                          <span className="inline-flex items-center gap-2 text-xs text-[#8b9bb4]">
                            {getTeamLogoByName(null, p.teamName) && (
                              <Image
                                src={getTeamLogoByName(null, p.teamName)!}
                                width={28}
                                height={28}
                                alt=""
                                unoptimized
                                className="size-7 shrink-0 object-contain"
                              />
                            )}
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
