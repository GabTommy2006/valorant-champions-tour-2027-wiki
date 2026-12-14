import Image from "next/image";
import { wikiAssets } from "@/data/wikiAssets";
import type { BestPlacementSummary } from "@/lib/vctQueries";
import type { Region } from "@/types/vct";

const leagueColors: Record<Region, string> = {
  Pacific: "#00b7d9",
  Americas: "#fc560a",
  EMEA: "#5b1dde",
  CN: "#fb2559",
};

export function AchievementCard({ placement, region }: { placement: BestPlacementSummary; region: Region }) {
  const { category, eventRegions, bestLabel, bestRank, eventLabels, titlesCount } = placement;
  const isRegional = category === "Regional";
  const regions = eventRegions.filter((eventRegion) => eventRegion !== "International");
  const leagues = regions.length ? regions : [region];
  const color = isRegional ? leagueColors[leagues[0]] : category === "Champions" ? "#c4b073" : "#6f4acb";
  const logos = isRegional ? leagues.map((league) => wikiAssets.regionIcons[league]) : [wikiAssets.categoryIcons[category]];
  const gradient = `linear-gradient(90deg, #101620 36%, color-mix(in srgb, ${color} 24%, #101620) 66%, color-mix(in srgb, ${color} 68%, #101620))`;

  return (
    <article
      className="grid min-h-36 grid-cols-[minmax(0,1fr)_minmax(0,min(30%,9rem))] items-center gap-3 rounded-xl border p-4 sm:p-5"
      style={{ background: gradient, borderColor: `color-mix(in srgb, ${color} 52%, #293545)` }}
    >
      <div className="min-w-0">
        <h3 className="text-xs font-semibold tracking-wide text-[#d8e0ec] uppercase">
          {isRegional ? `Khu vực · ${leagues.join(" / ")}` : category}
        </h3>
        <p className={`mt-1 font-display font-bold [overflow-wrap:anywhere] ${!bestLabel ? "text-lg text-[#b5c0d1]" : bestRank === 1 ? "text-2xl text-amber-300" : "text-2xl text-white"}`}>
          {bestLabel ?? "Chưa tham dự"}
        </p>
        {eventLabels.length > 0 && (
          <p className="mt-1 text-xs leading-relaxed text-[#d8e0ec] [overflow-wrap:anywhere]">
            {eventLabels.join(" · ")}
          </p>
        )}
        {titlesCount > 0 && (
          <p className="mt-3 inline-flex max-w-full flex-wrap items-baseline gap-x-2 rounded-md border border-amber-300/45 bg-[#241c12] px-2.5 py-1 text-xs font-semibold text-amber-100">
            <span className="font-display text-lg leading-none font-bold text-amber-300 tabular-nums">{titlesCount}×</span>
            Vô địch
          </p>
        )}
      </div>
      <div aria-hidden="true" className="pointer-events-none grid grid-cols-[repeat(auto-fit,minmax(min(100%,2rem),1fr))] items-center gap-1.5 opacity-55">
        {logos.map((src) => (
          <Image key={src} src={src} width={144} height={144} alt="" unoptimized className="aspect-square w-full object-contain" />
        ))}
      </div>
    </article>
  );
}
