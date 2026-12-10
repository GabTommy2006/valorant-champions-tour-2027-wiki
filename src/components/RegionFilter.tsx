import Image from "next/image";
import { Check } from "lucide-react";
import { wikiAssets } from "@/data/wikiAssets";
import type { Region } from "@/types/vct";

const regions = ["All", "Pacific", "Americas", "EMEA", "CN"] as const;

interface RegionFilterProps {
  value: Region | "All";
  onChange: (region: Region | "All") => void;
}

export function RegionFilter({ value, onChange }: RegionFilterProps) {
  return (
    <div role="group" aria-label="Lọc theo khu vực VCT" className="flex flex-wrap gap-2">
      {regions.map((region) => {
        const icon = wikiAssets.regionIcons[region];
        const active = value === region;

        return (
          <button
            key={region}
            type="button"
            data-region={region}
            aria-pressed={active}
            onClick={() => onChange(region)}
            className="region-filter-button inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-semibold"
          >
            {icon && <Image src={icon} width={18} height={18} alt="" unoptimized className="size-4.5 shrink-0 object-contain" />}
            {region === "All" ? "Tất cả khu vực" : region}
            <span aria-hidden="true" className={`region-filter-check grid size-5 shrink-0 place-items-center rounded-full ${active ? "" : "invisible"}`}>
              <Check size={13} strokeWidth={2.75} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
