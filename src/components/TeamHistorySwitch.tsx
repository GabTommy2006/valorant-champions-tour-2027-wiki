export function TeamHistorySwitch({ checked, onChange, label }: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3.5 text-left text-sm font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#ff8993] motion-safe:transition-colors ${
        checked
          ? "border-[#a74d5c] bg-[#ff6572]/15 text-white"
          : "border-[#334052] bg-[#121b24] text-[#aab9cc] hover:border-[#596b81] hover:text-white"
      }`}
    >
      <span aria-hidden="true" className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full motion-safe:transition-colors ${checked ? "bg-[#ff6572]" : "bg-[#334052]"}`}>
        <span className={`size-3.5 rounded-full bg-white shadow motion-safe:transition-transform ${checked ? "translate-x-4.5" : "translate-x-1"}`} />
      </span>
      {label}
    </button>
  );
}
