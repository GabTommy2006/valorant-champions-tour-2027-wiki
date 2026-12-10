import Image from "next/image";
import { Trophy } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import teamProfileColors from "@/data/teamProfileColors.json";
import { wikiAssets } from "@/data/wikiAssets";
import type { Region, Team } from "@/types/vct";

interface ProfileBannerProps {
  name: string;
  region: Region;
  team?: Team | null;
  image?: string;
  monogram: string;
  portrait?: boolean;
  titles: number;
  events?: number;
  status?: string;
  children: ReactNode;
}

const teamPalettes: Partial<Record<string, string[]>> = teamProfileColors;

export function getTeamProfilePalette(team?: Team | null): CSSProperties | undefined {
  if (!team) return undefined;
  const [main, accent] = teamPalettes[team.id] ?? [team.logoColor, team.accentColor];
  return { "--profile-main": main, "--profile-accent": accent } as CSSProperties;
}

export function ProfileBanner({
  name, region, team, image, monogram, portrait, titles, events, status, children,
}: ProfileBannerProps) {
  const palette = getTeamProfilePalette(team);

  return (
    <section aria-labelledby="profile-name" data-region={region} style={palette} className="profile-banner">
      <div aria-hidden="true" className="profile-banner-art">
        {image ? (
          <Image
            src={image}
            width={200}
            height={200}
            alt=""
            unoptimized
            className={portrait ? "profile-banner-portrait" : "profile-banner-logo"}
          />
        ) : (
          <span className="font-display text-3xl font-bold text-white sm:text-5xl">{monogram}</span>
        )}
      </div>
      <div className="profile-banner-content">
        <h1 id="profile-name" className="font-display text-[clamp(1.65rem,4.2vw,4.25rem)] leading-none font-bold tracking-tight text-white [overflow-wrap:anywhere]">
          {name}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="profile-banner-label inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold">
            <Image src={wikiAssets.regionIcons[region]} width={22} height={22} alt="" unoptimized className="profile-banner-region-icon size-4 shrink-0 object-contain" />
            VCT {region}
          </span>
          {status && <span className="profile-banner-label rounded-md border px-2 py-1 text-xs font-semibold">{status}</span>}
        </div>
        {children}
      </div>
      <div className="profile-banner-summary">
        <dl className="profile-banner-stats">
          <div>
            <dt><Trophy size={21} aria-hidden="true" className="profile-banner-highlight shrink-0" /> Danh hiệu VCT</dt>
            <dd>{titles}</dd>
          </div>
          {events !== undefined && (!portrait || events > 0) && (
            <div>
              <dt>Giải VCT đã dự</dt>
              <dd>{events}</dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  );
}
