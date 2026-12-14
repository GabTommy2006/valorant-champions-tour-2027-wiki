"use client";

import Image from "next/image";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { wikiAssets } from "@/data/wikiAssets";

const NAV_ITEMS = [
  { href: "/", label: "Trang chủ" },
  { href: "/teams", label: "Đội tuyển" },
  { href: "/players", label: "Tuyển thủ" },
  { href: "/schedule", label: "Lịch thi đấu" },
  { href: "/h2h", label: "Đối đầu (H2H)" },
];

function NavLinkLabel({ label }: { label: string }) {
  const { pending } = useLinkStatus();

  return (
    <span
      data-pending={pending || undefined}
      className="data-[pending=true]:text-[#ffb2ba] motion-safe:transition-[color,transform] motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover/nav-link:-translate-y-0.5"
    >
      {label}
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator) return;

    const activeLink = nav.querySelector<HTMLElement>('[data-active="true"]');
    if (!activeLink) {
      nav.removeAttribute("data-indicator");
      return;
    }

    function positionIndicator() {
      if (!nav || !indicator || !activeLink) return;
      indicator.style.width = `${activeLink.offsetWidth}px`;
      indicator.style.transform = `translate(${activeLink.offsetLeft}px, ${activeLink.offsetTop + activeLink.offsetHeight - nav.clientHeight}px)`;
      nav.setAttribute("data-indicator", "");
    }

    positionIndicator();
    const observer = new ResizeObserver(positionIndicator);
    observer.observe(nav);
    nav.querySelectorAll("a").forEach((link) => observer.observe(link));
    return () => observer.disconnect();
  }, [pathname]);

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
        <nav ref={navRef} aria-label="Điều hướng chính" className="site-nav relative flex w-full flex-wrap gap-x-3 sm:w-auto sm:gap-x-8">
          <span ref={indicatorRef} aria-hidden="true" className="site-nav-indicator pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-[#ff6572]" />
          {NAV_ITEMS.map(({ href, label }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));

            return (
              <Link
                key={href}
                href={href}
                prefetch={true}
                aria-current={pathname === href ? "page" : undefined}
                data-active={active}
                className={`site-nav-link group/nav-link flex min-h-12 items-center border-b-2 border-transparent text-sm font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#ff8993] motion-safe:transition-colors motion-safe:duration-200 sm:min-h-22 sm:text-base ${
                  active ? "text-white" : "text-[#aab9cc] hover:text-white"
                }`}
              >
                <NavLinkLabel label={label} />
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
