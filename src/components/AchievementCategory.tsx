import Image from "next/image";
import { wikiAssets } from "@/data/wikiAssets";
import type { BestPlacementSummary } from "@/lib/vctQueries";
import type { Region } from "@/types/vct";

export function AchievementCategory({ placement, region }: { placement: BestPlacementSummary; region: Region }) {
  const { category, eventRegions } = placement;
  const isRegional = category === "Regional";
  const regions = eventRegions.filter((eventRegion) => eventRegion !== "International");
  const icons = isRegional
    ? (regions.length ? regions : [region]).map((eventRegion) => ({
        src: wikiAssets.regionIcons[eventRegion],
        alt: eventRegion,
      }))
    : [{ src: wikiAssets.categoryIcons[category], alt: "" }];

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs font-mono-hud uppercase tracking-wider text-[#8b9bb4]">
      {icons.map(({ src, alt }) => (
        <Image key={src} src={src} width={24} height={24} alt={alt} unoptimized className="size-6 shrink-0 object-contain" />
      ))}
      {isRegional ? "Khu vực (League)" : category}
    </div>
  );
}
