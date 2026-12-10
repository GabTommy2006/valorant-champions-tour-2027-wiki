import type { PlayerSocials } from "@/types/vct";

const platforms = [
  { key: "x", label: "X", color: "#f2f5fc", path: "M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-7.4L5.6 22H2.4l8.3-9.5L3 2h6.4l4.4 6.7zM17.9 20h1.7L8.4 4H6.5z" },
  { key: "twitch", label: "Twitch", color: "#c4a5ff", path: "M5 2 1.5 5.5V19H6v4l4-4h3l8.5-8.5V2zm14.5 7.5L16 13h-4l-3 3v-3H5V4h14.5zM15 6h2v5h-2zm-5 0h2v5h-2z" },
  { key: "youtube", label: "YouTube", color: "#ff727c", path: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6z" },
  { key: "instagram", label: "Instagram", color: "#fa96c4", path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.5-3a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" },
] as const;

export function ProfileSocialLinks({ socials }: { socials?: PlayerSocials }) {
  if (!platforms.some(({ key }) => socials?.[key])) return null;

  return (
    <div className="mt-5 border-t border-white/15 pt-4">
      <p className="mb-2.5 text-sm font-semibold text-[#d8e0ec]">Mạng xã hội</p>
      <ul className="flex flex-wrap gap-2">
        {platforms.map(({ key, label, color, path }) => {
          const href = socials?.[key];
          if (!href) return null;

          return (
            <li key={key}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 bg-[#090d16]/75 px-3 text-sm font-semibold text-white hover:border-white/60 hover:bg-[#232b39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-safe:transition-colors"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[1.125rem] shrink-0" fill={color}>
                  <path fillRule="evenodd" d={path} />
                </svg>
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
