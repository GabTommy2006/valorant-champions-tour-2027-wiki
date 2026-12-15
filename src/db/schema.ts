import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export interface MatchMapVetoItem {
  order: number;
  type: "ban" | "pick" | "decider";
  teamId?: string | null;
  teamName?: string;
  mapName: string;
  side?: "Attack" | "Defense" | null;
}

export interface MatchMapResult {
  mapOrder: number;
  mapName: string;
  duration?: string | null;
  scoreA: number;
  scoreB: number;
  half1A?: number | null;
  half1B?: number | null;
  half2A?: number | null;
  half2B?: number | null;
  otA?: number | null;
  otB?: number | null;
  pickTeamId?: string | null;
  winnerTeamId?: string | null;
  rounds?: MatchMapRound[];
}

export interface MatchMapRound {
  number: number;
  winnerTeamId: string;
  side?: "attack" | "defense";
}

export interface MatchPlayerStatRow {
  mapName: string; // "all" or specific map name
  teamId?: string | null;
  teamName: string;
  playerName: string;
  agent?: string | null;
  rating?: number | null;
  acs?: number | null;
  kills?: number | null;
  deaths?: number | null;
  assists?: number | null;
  kast?: string | null;
  adr?: number | null;
  hsPct?: string | null;
  fk?: number | null;
  fd?: number | null;
}

export const vctEvents2027 = pgTable("vct_events_2027", {
  id: text("id").primaryKey(), // e.g. "kickoff-2027-pacific"
  region: text("region").notNull(), // "Pacific" | "EMEA" | "Americas" | "CN"
  stage: text("stage").notNull(), // "kickoff" | "masters-seoul" | ...
  title: text("title").notNull(),
  dates: text("dates").notNull(),
  venue: text("venue").notNull(),
  vlrEventUrl: text("vlr_event_url"),
  lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
});

export const vctMatches2027 = pgTable("vct_matches_2027", {
  uid: text("uid").primaryKey(), // `${eventId}:${matchCode}`
  eventId: text("event_id")
    .notNull()
    .references(() => vctEvents2027.id, { onDelete: "cascade" }),
  region: text("region").notNull(),
  matchCode: text("match_code").notNull(), // "M01".."M30"
  bracket: text("bracket").notNull(), // "upper" | "middle" | "lower"
  round: integer("round").notNull(),
  roundLabel: text("round_label").notNull(),
  slotA: text("slot_a").notNull(),
  slotB: text("slot_b").notNull(),
  teamAId: text("team_a_id"),
  teamBId: text("team_b_id"),
  scoreA: integer("score_a"),
  scoreB: integer("score_b"),
  winnerTeamId: text("winner_team_id"),
  loserTeamId: text("loser_team_id"),
  bo: text("bo").notNull().default("BO3"),
  status: text("status").notNull().default("upcoming"), // "upcoming" | "live" | "completed"
  scheduledDate: text("scheduled_date"), // "YYYY-MM-DD"
  scheduledTime: text("scheduled_time"), // "17:00 GMT+7"
  qualificationTag: text("qualification_tag"),
  vlrMatchId: text("vlr_match_id"),
  vlrMatchUrl: text("vlr_match_url"),
  mapVeto: jsonb("map_veto").$type<MatchMapVetoItem[]>().default([]),
  maps: jsonb("maps").$type<MatchMapResult[]>().default([]),
  playerStats: jsonb("player_stats").$type<MatchPlayerStatRow[]>().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const vctSyncLogs = pgTable("vct_sync_logs", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(), // "cron" | "manual" | "seed"
  eventId: text("event_id"),
  status: text("status").notNull(), // "ok" | "skipped" | "error"
  matchesUpdated: integer("matches_updated").notNull().default(0),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
