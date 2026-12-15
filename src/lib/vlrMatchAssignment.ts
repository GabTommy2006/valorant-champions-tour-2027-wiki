type MatchSlot = {
  matchCode: string;
  teamAId: string | null;
  teamBId: string | null;
};

export function matchTeamOrder(slot: MatchSlot, teamAId: string | null, teamBId: string | null) {
  if (!teamAId || !teamBId || teamAId === teamBId) return null;
  if (slot.teamAId === teamAId && slot.teamBId === teamBId) return "direct";
  if (slot.teamAId === teamBId && slot.teamBId === teamAId) return "swapped";
  return null;
}

export function resolveMatchSlot<T extends MatchSlot>(
  slots: readonly T[],
  roundCodes: readonly string[] | undefined,
  teamAId: string | null,
  teamBId: string | null
): T | undefined {
  if (!roundCodes?.length) return undefined;
  const candidates = slots.filter((slot) =>
    roundCodes.includes(slot.matchCode) && matchTeamOrder(slot, teamAId, teamBId) !== null
  );
  return candidates.length === 1 ? candidates[0] : undefined;
}
