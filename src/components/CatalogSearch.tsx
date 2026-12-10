import { Search, SearchX, X } from "lucide-react";
import type { RefObject } from "react";

export function CatalogSearch({ label, placeholder, value, onChange, inputRef }: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  return (
    <div role="search" aria-label={label} className="relative w-full lg:w-80">
      <Search size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#aab9cc]" />
      <input
        ref={inputRef}
        type="search"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-h-11 w-full rounded-lg border border-[#596b81] bg-[#121b24] pr-11 pl-10 text-base text-white outline-offset-2 placeholder:text-[#aab9cc] focus-visible:outline-2 focus-visible:outline-[#ff8993] sm:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Xóa từ khóa"
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-r-lg text-[#aab9cc] outline-offset-2 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#ff8993]"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function CatalogEmptyState({ subject, query, onClear, onReset }: {
  subject: string;
  query: string;
  onClear: () => void;
  onReset?: () => void;
}) {
  const term = query.trim();

  return (
    <div className="region-results grid min-h-64 place-items-center rounded-xl border border-[#293545] bg-[#101720] px-5 py-8 text-center">
      <div className="w-full max-w-sm">
        <SearchX size={28} strokeWidth={1.6} aria-hidden="true" className="mx-auto mb-3 text-[#ff8993]" />
        <h2 className="font-display text-xl font-bold text-white">Không tìm thấy {subject}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#aab9cc] [overflow-wrap:anywhere]">
          {term ? <>Không có kết quả cho <strong className="font-semibold text-white">“{term}”</strong>. Thử một từ khóa khác.</> : "Không có kết quả với bộ lọc hiện tại."}
        </p>
        {(term || onReset) && (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {term && (
              <button type="button" onClick={onClear} className="min-h-11 cursor-pointer rounded-lg border border-[#a74d5c] bg-[#ff6572]/12 px-4 text-sm font-semibold text-[#ffb2ba] hover:bg-[#ff6572]/22 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2">
                Xóa từ khóa
              </button>
            )}
            {onReset && (
              <button type="button" onClick={onReset} className="min-h-11 cursor-pointer rounded-lg border border-[#596b81] px-4 text-sm font-semibold text-[#d2dae5] hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2">
                Đặt lại bộ lọc
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
