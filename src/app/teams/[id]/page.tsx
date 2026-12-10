import Image from "next/image";
import { CountryFlag } from "@/components/CountryFlag";
import { PlayerAge } from "@/components/PlayerAge";
import { AchievementCategory } from "@/components/AchievementCategory";
import { getTeamProfilePalette, ProfileBanner } from "@/components/ProfileBanner";
import { ProfileSocialLinks } from "@/components/ProfileSocialLinks";
import { wikiAssets } from "@/data/wikiAssets";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Trophy,
  Users,
  Award,
} from "lucide-react";
import {
  getAllTeams,
  getBestPlacements,
  getTeamById,
  getTeamCoaches,
  getTeamParticipations,
  getTeamRoster,
} from "@/lib/vctQueries";

export function generateStaticParams() {
  return getAllTeams().map((team) => ({ id: team.id }));
}

export default function TeamDetailPage({
  params,
}: PageProps<"/teams/[id]">) {
  return (
    <Suspense fallback={<p role="status">Đang tải hồ sơ đội tuyển…</p>}>
      <TeamDetails params={params} />
    </Suspense>
  );
}

async function TeamDetails({ params }: Pick<PageProps<"/teams/[id]">, "params">) {
  const { id } = await params;
  const team = getTeamById(id);

  if (!team) {
    notFound();
  }

  const roster = getTeamRoster(team.id);
  const coaches = getTeamCoaches(team.id);
  const participations = getTeamParticipations(team.id);
  const debutYear = participations.at(-1)?.event.year;
  const bestPlacements = getBestPlacements(participations);
  const titles = participations.filter((p) => p.placementRank === 1);
  const teamLogo = wikiAssets.teamLogos[team.id];

  return (
    <div className="space-y-8">
      {/* Back link */}
      <Link
        href="/teams"
        className="group inline-flex min-h-11 items-center gap-3 rounded-lg border border-[#a74d5c] bg-[#ff6572]/12 px-4 text-sm font-semibold text-[#ffb2ba] transition-colors hover:border-[#ff8993] hover:bg-[#ff6572]/22 hover:text-white"
      >
        <ArrowLeft
          size={16}
          aria-hidden="true"
          className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5"
        />
        Quay lại danh sách đội tuyển
      </Link>

      <ProfileBanner
        name={team.name}
        region={team.region}
        team={team}
        image={teamLogo}
        monogram={team.tag}
        titles={titles.length}
        events={new Set(participations.map(({ eventId }) => eventId)).size}
        status={team.isVct2027Partner ? "Đối tác VCT 2027" : team.isVct2027 ? "Mùa 2027" : "Đội lịch sử"}
      >
        <dl className="profile-banner-facts">
          <div>
            <dt>Quốc gia</dt>
            <dd><CountryFlag code={team.country} className="[&_img]:h-4 [&_img]:w-6" /></dd>
          </div>
          <div>
            <dt>Thành lập đội VALORANT</dt>
            <dd>{team.foundedYear}</dd>
          </div>
          {team.orgFoundedYear && team.orgFoundedYear !== team.foundedYear && (
            <div>
              <dt>Thành lập tổ chức</dt>
              <dd>{team.orgFoundedYear}</dd>
            </div>
          )}
          {debutYear && (
            <div>
              <dt>Năm ra mắt VCT</dt>
              <dd className="tabular-nums">{debutYear}</dd>
            </div>
          )}
        </dl>
        {team.aliases.length > 0 && (
          <p className="mt-3 text-sm leading-relaxed text-[#d8e0ec]">
            <span className="profile-banner-highlight font-medium">Tên cũ</span>
            {" · "}
            {team.aliases.map((alias) => `${alias.name} (${alias.period})`).join(" · ")}
          </p>
        )}
        {team.description && <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-[#d8e0ec] sm:text-base">{team.description}</p>}
        <ProfileSocialLinks socials={team.socials} />
      </ProfileBanner>

      {/* Best Placements */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-xl uppercase tracking-wide text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-[#ff4655]" />
          Thành tích tốt nhất từng cấp giải
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {bestPlacements.map((bp) => (
            <div
              key={bp.category}
              className="bg-[#121b24] border border-[#1f2d3a] rounded-xl p-5 flex items-center justify-between gap-3"
            >
              <div>
                <AchievementCategory placement={bp} region={team.region} />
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
          ))}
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
          <ul className="profile-roster-grid" style={getTeamProfilePalette(team)}>
            {roster.map((player) => {
              const portrait = wikiAssets.playerPortraits[player.id];

              return (
                <li key={player.id} className="min-w-0">
                  <Link href={`/players/${player.id}`} className="profile-roster-card group">
                    <div aria-hidden="true" className="profile-banner-art profile-roster-art">
                      {portrait ? (
                        <Image src={portrait} width={112} height={112} alt="" unoptimized className="profile-banner-portrait" />
                      ) : (
                        <span className="font-display text-2xl font-bold text-white">{player.ign.slice(0, 2).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="profile-roster-content">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-xl leading-tight font-bold text-white [overflow-wrap:anywhere]">{player.ign}</h3>
                        <ArrowUpRight size={16} aria-hidden="true" className="profile-banner-highlight mt-1 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
                      </div>
                      {player.realName && <p className="mt-1 text-xs leading-relaxed text-[#d8e0ec] [overflow-wrap:anywhere]">{player.realName}</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#d8e0ec]">
                        <span className="profile-banner-label rounded border px-1.5 py-0.5 font-semibold">{player.isIgl ? "IGL" : player.role}</span>
                        <CountryFlag code={player.country} showName={false} />
                        <PlayerAge birthDate={player.birthDate} mode="badge" />
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {coaches.length > 0 && (
          <div className="pt-3 space-y-3">
            <h3 className="font-display font-bold text-lg uppercase tracking-wide text-[#d8e0ec]">
              Ban huấn luyện (2027)
            </h3>
            <ul className="profile-roster-grid" style={getTeamProfilePalette(team)}>
              {coaches.map((coach) => {
                const portrait = wikiAssets.coachPortraits[coach.id];

                return (
                  <li key={coach.id} className="min-w-0">
                    <div className="profile-roster-card">
                      <div aria-hidden="true" className="profile-banner-art profile-roster-art">
                        {portrait ? (
                          <Image
                            src={portrait}
                            width={112}
                            height={112}
                            alt=""
                            unoptimized
                            className="profile-banner-portrait"
                          />
                        ) : (
                          <span className="font-display text-2xl font-bold text-white">
                            {coach.ign.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="profile-roster-content">
                        <h4 className="font-display text-xl leading-tight font-bold text-white [overflow-wrap:anywhere]">
                          {coach.ign}
                        </h4>
                        {coach.realName && (
                          <p className="mt-1 text-xs leading-relaxed text-[#d8e0ec] [overflow-wrap:anywhere]">
                            {coach.realName}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#d8e0ec]">
                          <span className="profile-banner-label rounded border px-1.5 py-0.5 font-semibold">
                            {coach.role}
                          </span>
                          <CountryFlag code={coach.country} showName={false} />
                          {coach.birthDate && (
                            <PlayerAge birthDate={coach.birthDate} mode="badge" />
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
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
