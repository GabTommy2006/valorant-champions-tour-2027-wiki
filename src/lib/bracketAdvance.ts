import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { vctMatches2027 } from "@/db/schema";

/**
 * Resolves all WINNER Mxx / LOSER Mxx slots in an event whenever completed
 * matches have winnerTeamId and loserTeamId set.
 */
export async function advanceBracketInDb(eventId: string): Promise<number> {
  const db = getDb();
  if (!db) return 0;

  const matches = await db
    .select()
    .from(vctMatches2027)
    .where(eq(vctMatches2027.eventId, eventId));

  const resolvedOutcomes = new Map<string, string>();
  for (const m of matches) {
    if (m.status === "completed") {
      if (m.winnerTeamId) {
        resolvedOutcomes.set(`WINNER ${m.matchCode}`, m.winnerTeamId);
      }
      if (m.loserTeamId) {
        resolvedOutcomes.set(`LOSER ${m.matchCode}`, m.loserTeamId);
      }
    }
  }

  let advancedCount = 0;

  for (const m of matches) {
    const nextTeamA = resolvedOutcomes.get(m.slotA) ?? m.teamAId;
    const nextTeamB = resolvedOutcomes.get(m.slotB) ?? m.teamBId;

    if (nextTeamA !== m.teamAId || nextTeamB !== m.teamBId) {
      await db
        .update(vctMatches2027)
        .set({
          teamAId: nextTeamA,
          teamBId: nextTeamB,
          updatedAt: new Date(),
        })
        .where(eq(vctMatches2027.uid, m.uid));
      advancedCount++;
    }
  }

  return advancedCount;
}
