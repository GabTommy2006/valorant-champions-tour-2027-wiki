import { useEffect, useRef, useState } from "react";
import type { Region } from "@/types/vct";

export function RegionResultCount({ count, region, label }: { count: number; region: Region | "All"; label: string }) {
  const [visibleCount, setVisibleCount] = useState(count);
  const latestCount = useRef(count);

  useEffect(() => {
    const from = latestCount.current;
    if (from === count) return;

    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 360;
    const startedAt = performance.now();
    let frame = requestAnimationFrame(tick);

    function tick(now: number) {
      const progress = duration ? Math.min(1, Math.max(0, (now - startedAt) / duration)) : 1;
      const next = Math.round(from + (count - from) * (1 - (1 - progress) ** 3));
      latestCount.current = next;
      setVisibleCount(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }

    return () => cancelAnimationFrame(frame);
  }, [count]);

  return (
    <p role="status" data-region={region} className="region-result-count inline-flex min-h-10 items-center gap-2.5 rounded-lg border px-3 font-semibold">
      <span className="sr-only">{count} {label}</span>
      <span aria-hidden="true" className="min-w-6 text-center font-display text-lg leading-none font-bold tabular-nums">{visibleCount}</span>
      <span aria-hidden="true">{label}</span>
    </p>
  );
}
