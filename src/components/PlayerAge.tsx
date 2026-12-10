"use client";

import { useEffect, useState } from "react";
import { calculateAge } from "@/lib/vctQueries";

interface PlayerAgeProps {
  birthDate: string;
  mode?: "badge" | "full" | "number";
}

export function PlayerAge({ birthDate, mode = "badge" }: PlayerAgeProps) {
  const [age, setAge] = useState<number | null>(null);

  useEffect(() => {
    if (!birthDate) return;
    setAge(calculateAge(birthDate));
  }, [birthDate]);

  if (!birthDate) {
    if (mode === "full") return <>Đang cập nhật</>;
    if (mode === "number") return <>—</>;
    return null;
  }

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
