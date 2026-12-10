"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { wikiAssets } from "@/data/wikiAssets";

const NAV_ITEMS = [
  { href: "/", label: "Trang chủ" },
  { href: "/teams", label: "Đội tuyển" },
  { href: "/players", label: "Tuyển thủ" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="site-header sticky top-0 z-50 border-b border-[#293545] bg-background">
      <div className="flex w-full flex-wrap items-center justify-between gap-x-3 px-4 sm:gap-x-6 sm:px-6 lg:px-8">
        <Link href="/" className="group inline-flex min-h-18 items-center gap-3 sm:min-h-22">
          <Image
            src={wikiAssets.site.icon}
            width={48}
            height={48}
            alt=""
            unoptimized
            className="size-10 shrink-0 group-hover:drop-shadow-[0_3px_8px_#ff657280] group-focus-visible:drop-shadow-[0_3px_8px_#ff657280] motion-safe:transition motion-safe:duration-250 motion-safe:ease-out motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-6 motion-safe:group-focus-visible:scale-110 motion-safe:group-focus-visible:-rotate-6 sm:size-12"
          />
          <span className="font-display text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">VCT 2027 Wiki</span>
        </Link>
        <nav aria-label="Điều hướng chính" className="flex w-full gap-5 sm:w-auto sm:gap-8">
          {NAV_ITEMS.map(({ href, label }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));

            return (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={`flex min-h-12 items-center border-b-2 text-sm font-semibold transition-colors sm:min-h-22 sm:text-base ${
                  active ? "border-[#ff6572] text-white" : "border-transparent text-[#aab9cc] hover:border-[#ff6572]/60 hover:text-white"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
