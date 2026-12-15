import type { MatchMapResult } from "@/db/schema";

export function MatchRoundTimeline({ map, teamA, teamB }: {
  map?: MatchMapResult;
  teamA: { id: string | null; label: string };
  teamB: { id: string | null; label: string };
}) {
  const rounds = new Map(map?.rounds?.map((round) => [round.number, round]));
  const played = map ? map.scoreA + map.scoreB : 0;
  const isFinished = !!map && Math.max(map.scoreA, map.scoreB) >= 13 && Math.abs(map.scoreA - map.scoreB) >= 2;
  const recordedOt = Math.max(0, played - 24, ...[...rounds.keys()].map((number) => number - 24));
  const segments = [
    { label: "Hiệp 1", start: 1, count: 12 },
    { label: "Hiệp 2", start: 13, count: 12 },
    ...(recordedOt > 0 ? [{ label: "Overtime (OT)", start: 25, count: recordedOt }] : []),
  ];

  return (
    <section aria-label="Kết quả từng round" className="space-y-4 border-b border-[#293545] px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-xl font-bold text-white">Kết quả từng round</h3>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#d8e0ec]">
          <span><strong>A</strong> · {teamA.label}</span>
          <span><strong>B</strong> · {teamB.label}</span>
          <span className="font-semibold text-red-300">Đỏ · Attack</span>
          <span className="font-semibold text-emerald-300">Xanh lá · Defense</span>
        </div>
      </div>
      {rounds.size === 0 && <p className="text-sm text-[#aab9cc]">Chưa có dữ liệu đội thắng từng round.</p>}
      <div className="grid gap-4 xl:grid-cols-2">
        {segments.map(({ label, start, count }) => (
          <div key={start} className={start === 25 ? "xl:col-span-2" : undefined}>
            <h4 className="mb-2 text-sm font-semibold text-[#d8e0ec]">{label}</h4>
            <ol className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
              {Array.from({ length: count }, (_, index) => {
                const number = start + index;
                const round = rounds.get(number);
                const winner = round?.winnerTeamId;
                const side = winner && winner === teamA.id ? "A" : winner && winner === teamB.id ? "B" : null;
                const unplayed = !winner && isFinished && number > played;
                const winnerLabel = side === "A" ? teamA.label : side === "B" ? teamB.label : null;
                const faction = round?.side === "attack" ? "Attack" : round?.side === "defense" ? "Defense" : null;
                const description = winnerLabel ? `${winnerLabel} thắng${faction ? ` · ${faction}` : ""}` : unplayed ? "Không diễn ra" : "Chưa có dữ liệu";

                return (
                  <li key={number} title={description} className={`grid min-h-12 place-content-center gap-0.5 rounded-md border text-center tabular-nums ${
                    side && round?.side === "attack" ? "border-red-400/55 bg-red-500/20 text-red-200"
                      : side && round?.side === "defense" ? "border-emerald-400/55 bg-emerald-500/20 text-emerald-200"
                        : unplayed ? "border-dashed border-[#334052] text-[#aab9cc]" : "border-[#334052] bg-[#0e151d] text-[#d8e0ec]"
                  }`}>
                    <span aria-hidden="true" className="text-xs">{number}</span>
                    <span aria-hidden="true" className="text-sm leading-none font-bold">{side ?? (unplayed ? "·" : "—")}</span>
                    <span className="sr-only">Round {number}: {description}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
      {recordedOt === 0 && <p className="text-sm text-[#aab9cc]">Nếu có OT, các round từ 25 trở đi sẽ hiện ở hàng riêng.</p>}
    </section>
  );
}
