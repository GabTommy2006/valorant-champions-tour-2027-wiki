import type { NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isNotNull } from "drizzle-orm";
import { getDb } from "@/db";
import { vctEvents2027, vctSyncLogs } from "@/db/schema";
import { invalidateKickoffMemoryCache } from "@/lib/kickoffDb";
import { syncEventFromVlr, syncSingleVlrMatch } from "@/lib/vlrSync";

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    // Allow local dev testing when CRON_SECRET is not set; block in production without secret
    return process.env.NODE_ENV !== "production";
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader === `Bearer ${secret}`) return true;

  const querySecret = request.nextUrl.searchParams.get("secret");
  return querySecret === secret;
}

async function handleSync(request: NextRequest, source: "cron" | "manual") {
  if (!isAuthorized(request)) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  if (!db) {
    return Response.json(
      { ok: false, error: "DATABASE_URL is not configured" },
      { status: 500 }
    );
  }

  const url = request.nextUrl;
  let eventId = url.searchParams.get("eventId");
  let matchCode = url.searchParams.get("matchCode");
  let vlrMatchUrl = url.searchParams.get("vlrMatchUrl");

  if (request.method === "POST") {
    try {
      const body = (await request.json()) as {
        eventId?: string;
        matchCode?: string;
        vlrMatchUrl?: string;
      };
      eventId = body.eventId ?? eventId;
      matchCode = body.matchCode ?? matchCode;
      vlrMatchUrl = body.vlrMatchUrl ?? vlrMatchUrl;
    } catch {
      // Empty POST body is allowed for Cron triggers
    }
  }

  try {
    // Single-match targeted sync (e.g. paste a VLR.gg match link right after a match ends)
    if (eventId && matchCode && vlrMatchUrl) {
      const result = await syncSingleVlrMatch(eventId, matchCode, vlrMatchUrl);
      if (!result.updated) {
        return Response.json({ ok: false, error: "VLR match could not be verified for this bracket slot." }, { status: 422 });
      }
      invalidateKickoffMemoryCache();
      revalidateTag("kickoff-2027", "max");
      revalidatePath("/schedule");

      await db.insert(vctSyncLogs).values({
        source,
        eventId,
        status: "ok",
        matchesUpdated: 1,
        message: `Synced single match ${matchCode} from VLR.gg (advanced ${result.advancedSlots} bracket slots).`,
      });

      return Response.json({
        ok: true,
        mode: "single",
        eventId,
        matchCode,
        ...result,
      });
    }

    // Event-level sync (Cron mode)
    const eventsToSync = eventId
      ? [{ id: eventId }]
      : await db
          .select({ id: vctEvents2027.id })
          .from(vctEvents2027)
          .where(isNotNull(vctEvents2027.vlrEventUrl));

    if (!eventsToSync.length) {
      await db.insert(vctSyncLogs).values({
        source,
        status: "skipped",
        matchesUpdated: 0,
        message:
          "No events have vlr_event_url configured yet. Add VLR.gg event URLs in Neon to enable auto-sync.",
      });

      return Response.json({
        ok: true,
        mode: "cron",
        syncedEvents: 0,
        matchesUpdated: 0,
        message: "No events with vlr_event_url configured yet.",
      });
    }

    const results = [];
    let totalUpdated = 0;
    let totalAdvanced = 0;

    for (const ev of eventsToSync) {
      const res = await syncEventFromVlr(ev.id);
      results.push(res);
      totalUpdated += res.matchesUpdated;
      totalAdvanced += res.advancedSlots;
    }

    if (totalUpdated > 0 || totalAdvanced > 0) {
      invalidateKickoffMemoryCache();
      revalidateTag("kickoff-2027", "max");
      revalidatePath("/schedule");
    }

    await db.insert(vctSyncLogs).values({
      source,
      eventId: eventId ?? null,
      status: "ok",
      matchesUpdated: totalUpdated,
      message: `Synced ${eventsToSync.length} event(s): ${totalUpdated} matches updated, ${totalAdvanced} bracket slots advanced.`,
    });

    return Response.json({
      ok: true,
      mode: "cron",
      syncedEvents: eventsToSync.length,
      matchesUpdated: totalUpdated,
      advancedSlots: totalAdvanced,
      results,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await db.insert(vctSyncLogs).values({
      source,
      eventId: eventId ?? null,
      status: "error",
      matchesUpdated: 0,
      message,
    });

    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return handleSync(request, "cron");
}

export async function POST(request: NextRequest) {
  return handleSync(request, "manual");
}
