"use client";

import { useSyncExternalStore } from "react";
import { calculateAge } from "@/lib/vctQueries";

interface PlayerAgeProps {
  birthDate: string;
  mode?: "badge" | "full" | "number";
}

const emptySubscribe = () => () => {};

export function PlayerAge({ birthDate, mode = "badge" }: PlayerAgeProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!birthDate) {
    if (mode === "full") return <>Đang cập nhật</>;
    if (mode === "number") return <>—</>;
    return null;
  }

  const age = isClient ? calculateAge(birthDate) : null;

  if (mode === "full") {
    return (
      <span>
        {age !== null ? `${birthDate} (${age} tuổi)` : birthDate}
      </span>
    );
  }

  if (mode === "number") {
    return <span className="tabular-nums">{age ?? "—"}</span>;
  }

  if (age === null) return null;
  return <span className="tabular-nums">{age} tuổi</span>;
}
