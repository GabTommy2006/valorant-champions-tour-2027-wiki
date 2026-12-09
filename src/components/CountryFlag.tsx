import Image from "next/image";
import { getCountryDisplay } from "@/lib/vctQueries";

interface CountryFlagProps {
  code: string;
  showName?: boolean;
  className?: string;
}

export function CountryFlag({
  code,
  showName = true,
  className = "",
}: CountryFlagProps) {
  const { flagUrl, name } = getCountryDisplay(code);

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      {flagUrl && (
        <Image
          src={flagUrl}
          width={18}
          height={13}
          alt={name}
          unoptimized
          className="h-[13px] w-[18px] shrink-0 rounded-[2px] border border-white/15 object-cover"
        />
      )}
      {showName && <span>{name}</span>}
    </span>
  );
}
