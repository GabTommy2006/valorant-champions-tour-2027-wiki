import { neon } from "@neondatabase/serverless";

const DATABASE_URL = process.env.DATABASE_URL?.trim();
if (!DATABASE_URL || !DATABASE_URL.startsWith("postgres")) {
  console.error("Missing valid DATABASE_URL in .env.local");
  process.exit(1);
}

const sql = neon(DATABASE_URL);

const KICKOFF_EVENTS = [
  {
    id: "kickoff-2027-pacific",
    region: "Pacific",
    stage: "kickoff",
    title: "VCT 2027: Pacific Kickoff",
    dates: "11/01 – 31/01/2027",
    venue: "Bangkok, Thái Lan",
    vlrEventUrl:
      "https://www.vlr.gg/event/matches/3181/vct-2027-pacific-kickoff/?series_id=6106",
  },
  {
    id: "kickoff-2027-americas",
    region: "Americas",
    stage: "kickoff",
    title: "VCT 2027: Americas Kickoff",
    dates: "14/01 – 08/02/2027",
    venue: "São Paulo, Brazil",
    vlrEventUrl:
      "https://www.vlr.gg/event/matches/3178/vct-2027-americas-kickoff/?series_id=6099",
  },
  {
    id: "kickoff-2027-emea",
    region: "EMEA",
    stage: "kickoff",
    title: "VCT 2027: EMEA Kickoff",
    dates: "14/01 – 07/02/2027",
    venue: "Berlin, Đức",
    vlrEventUrl:
      "https://www.vlr.gg/event/matches/3176/vct-2027-emea-kickoff/?series_id=6095",
  },
  {
    id: "kickoff-2027-cn",
    region: "CN",
    stage: "kickoff",
    title: "VCT 2027: China Kickoff",
    dates: "14/01 – 31/01/2027",
    venue: "Hàng Châu, Trung Quốc",
    vlrEventUrl:
      "https://www.vlr.gg/event/matches/3182/vct-2027-china-kickoff/?series_id=6107",
  },
];

function createTemplate() {
  return [
    { id: "M01", bracket: "upper", round: 1, roundLabel: "Upper Round 1", slotA: "SEED 8", slotB: "SEED 9", bo: "BO3" },
    { id: "M02", bracket: "upper", round: 1, roundLabel: "Upper Round 1", slotA: "SEED 5", slotB: "SEED 12", bo: "BO3" },
    { id: "M03", bracket: "upper", round: 1, roundLabel: "Upper Round 1", slotA: "SEED 7", slotB: "SEED 10", bo: "BO3" },
    { id: "M04", bracket: "upper", round: 1, roundLabel: "Upper Round 1", slotA: "SEED 6", slotB: "SEED 11", bo: "BO3" },
    { id: "M05", bracket: "upper", round: 2, roundLabel: "Upper Quarterfinals", slotA: "SEED 1", slotB: "WINNER M01", bo: "BO3" },
    { id: "M06", bracket: "upper", round: 2, roundLabel: "Upper Quarterfinals", slotA: "SEED 4", slotB: "WINNER M02", bo: "BO3" },
    { id: "M07", bracket: "upper", round: 2, roundLabel: "Upper Quarterfinals", slotA: "SEED 2", slotB: "WINNER M03", bo: "BO3" },
    { id: "M08", bracket: "upper", round: 2, roundLabel: "Upper Quarterfinals", slotA: "SEED 3", slotB: "WINNER M04", bo: "BO3" },
    { id: "M19", bracket: "upper", round: 3, roundLabel: "Upper Semifinals", slotA: "WINNER M05", slotB: "WINNER M06", bo: "BO3" },
    { id: "M20", bracket: "upper", round: 3, roundLabel: "Upper Semifinals", slotA: "WINNER M07", slotB: "WINNER M08", bo: "BO3" },
    { id: "M25", bracket: "upper", round: 4, roundLabel: "Upper Final", slotA: "WINNER M19", slotB: "WINNER M20", bo: "BO5", qualificationTag: "Vô địch · Vé #1 Masters Seoul" },
    { id: "M09", bracket: "middle", round: 1, roundLabel: "Middle Round 1", slotA: "LOSER M01", slotB: "LOSER M08", bo: "BO3" },
    { id: "M10", bracket: "middle", round: 1, roundLabel: "Middle Round 1", slotA: "LOSER M02", slotB: "LOSER M07", bo: "BO3" },
    { id: "M11", bracket: "middle", round: 1, roundLabel: "Middle Round 1", slotA: "LOSER M03", slotB: "LOSER M06", bo: "BO3" },
    { id: "M12", bracket: "middle", round: 1, roundLabel: "Middle Round 1", slotA: "LOSER M04", slotB: "LOSER M05", bo: "BO3" },
    { id: "M13", bracket: "middle", round: 2, roundLabel: "Middle Round 2", slotA: "WINNER M09", slotB: "WINNER M10", bo: "BO3" },
    { id: "M14", bracket: "middle", round: 2, roundLabel: "Middle Round 2", slotA: "WINNER M11", slotB: "WINNER M12", bo: "BO3" },
    { id: "M21", bracket: "middle", round: 3, roundLabel: "Middle Round 3", slotA: "WINNER M13", slotB: "LOSER M19", bo: "BO3" },
    { id: "M22", bracket: "middle", round: 3, roundLabel: "Middle Round 3", slotA: "WINNER M14", slotB: "LOSER M20", bo: "BO3" },
    { id: "M26", bracket: "middle", round: 4, roundLabel: "Middle Semifinal", slotA: "WINNER M21", slotB: "WINNER M22", bo: "BO3" },
    { id: "M29", bracket: "middle", round: 5, roundLabel: "Middle Final", slotA: "WINNER M26", slotB: "LOSER M25", bo: "BO5", qualificationTag: "Á quân · Vé #2 Masters Seoul" },
    { id: "M15", bracket: "lower", round: 1, roundLabel: "Lower Round 1", slotA: "LOSER M09", slotB: "LOSER M10", bo: "BO3" },
    { id: "M16", bracket: "lower", round: 1, roundLabel: "Lower Round 1", slotA: "LOSER M11", slotB: "LOSER M12", bo: "BO3" },
    { id: "M17", bracket: "lower", round: 2, roundLabel: "Lower Round 2", slotA: "WINNER M15", slotB: "LOSER M14", bo: "BO3" },
    { id: "M18", bracket: "lower", round: 2, roundLabel: "Lower Round 2", slotA: "WINNER M16", slotB: "LOSER M13", bo: "BO3" },
    { id: "M23", bracket: "lower", round: 3, roundLabel: "Lower Round 3", slotA: "WINNER M17", slotB: "LOSER M21", bo: "BO3" },
    { id: "M24", bracket: "lower", round: 3, roundLabel: "Lower Round 3", slotA: "WINNER M18", slotB: "LOSER M22", bo: "BO3" },
    { id: "M27", bracket: "lower", round: 4, roundLabel: "Lower Quarterfinal", slotA: "WINNER M23", slotB: "WINNER M24", bo: "BO3" },
    { id: "M28", bracket: "lower", round: 5, roundLabel: "Lower Semifinal", slotA: "WINNER M27", slotB: "LOSER M26", bo: "BO3" },
    { id: "M30", bracket: "lower", round: 6, roundLabel: "Lower Final", slotA: "WINNER M28", slotB: "LOSER M29", bo: "BO5", qualificationTag: "Hạng 3 · Vé #3 Masters Seoul" },
  ];
}

const REGION_OVERRIDES = {
  Pacific: {
    M01: { teamAId: "qtdig", teamBId: "geng" },
    M02: { teamAId: "zeta", teamBId: "cr" },
    M03: { teamAId: "rrq", teamBId: "gam" },
    M04: { slotA: "Đội giành vé LCQ (CXĐ)", teamBId: "xipto" },
    M05: { teamAId: "t1" },
    M06: { teamAId: "vl" },
    M07: { teamAId: "prx" },
    M08: { teamAId: "fs" },
  },
  EMEA: {
    M01: { teamAId: "mmm", teamBId: "m8" },
    M02: { teamAId: "mdr", teamBId: "gs" },
    M03: { teamAId: "th", teamBId: "fcb" },
    M04: { teamAId: "fnc", teamBId: "bbl" },
    M05: { teamAId: "fut" },
    M06: { teamAId: "vit" },
    M07: { teamAId: "tl" },
    M08: { teamAId: "kc" },
  },
  Americas: {
    M01: { teamAId: "lev", teamBId: "mibr" },
    M02: { slotA: "Đội giành vé LATAM (CXĐ)", teamBId: "2g" },
    M03: { teamAId: "kru", slotB: "Đội giành vé LCQ (CXĐ)" },
    M04: { teamAId: "srb", teamBId: "sen" },
    M05: { teamAId: "nrg" },
    M06: { teamAId: "g2" },
    M07: { teamAId: "100t" },
    M08: { teamAId: "loud" },
  },
};

async function main() {
  console.log("1. Creating tables in Neon if not exist...");

  await sql`
    CREATE TABLE IF NOT EXISTS vct_events_2027 (
      id TEXT PRIMARY KEY,
      region TEXT NOT NULL,
      stage TEXT NOT NULL,
      title TEXT NOT NULL,
      dates TEXT NOT NULL,
      venue TEXT NOT NULL,
      vlr_event_url TEXT,
      last_synced_at TIMESTAMPTZ
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS vct_matches_2027 (
      uid TEXT PRIMARY KEY,
      event_id TEXT NOT NULL REFERENCES vct_events_2027(id) ON DELETE CASCADE,
      region TEXT NOT NULL,
      match_code TEXT NOT NULL,
      bracket TEXT NOT NULL,
      round INTEGER NOT NULL,
      round_label TEXT NOT NULL,
      slot_a TEXT NOT NULL,
      slot_b TEXT NOT NULL,
      team_a_id TEXT,
      team_b_id TEXT,
      score_a INTEGER,
      score_b INTEGER,
      winner_team_id TEXT,
      loser_team_id TEXT,
      bo TEXT NOT NULL DEFAULT 'BO3',
      status TEXT NOT NULL DEFAULT 'upcoming',
      scheduled_date TEXT,
      scheduled_time TEXT,
      qualification_tag TEXT,
      vlr_match_id TEXT,
      vlr_match_url TEXT,
      map_veto JSONB DEFAULT '[]'::jsonb,
      maps JSONB DEFAULT '[]'::jsonb,
      player_stats JSONB DEFAULT '[]'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS vct_sync_logs (
      id SERIAL PRIMARY KEY,
      source TEXT NOT NULL,
      event_id TEXT,
      status TEXT NOT NULL,
      matches_updated INTEGER NOT NULL DEFAULT 0,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_vct_matches_2027_event_id
    ON vct_matches_2027(event_id)
  `;

  console.log("2. Upserting 4 VCT Kickoff 2027 events...");
  for (const ev of KICKOFF_EVENTS) {
    await sql`
      INSERT INTO vct_events_2027 (id, region, stage, title, dates, venue, vlr_event_url)
      VALUES (${ev.id}, ${ev.region}, ${ev.stage}, ${ev.title}, ${ev.dates}, ${ev.venue}, ${ev.vlrEventUrl ?? null})
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        dates = EXCLUDED.dates,
        venue = EXCLUDED.venue,
        vlr_event_url = COALESCE(EXCLUDED.vlr_event_url, vct_events_2027.vlr_event_url)
    `;
  }

  console.log("3. Upserting 120 Kickoff 2027 bracket matches...");
  let count = 0;
  for (const ev of KICKOFF_EVENTS) {
    const overrides = REGION_OVERRIDES[ev.region] ?? {};
    const template = createTemplate();
    for (const base of template) {
      const m = { ...base, ...(overrides[base.id] ?? {}) };
      const uid = `${ev.id}:${m.id}`;
      await sql`
        INSERT INTO vct_matches_2027 (
          uid, event_id, region, match_code, bracket, round, round_label,
          slot_a, slot_b, team_a_id, team_b_id, bo, qualification_tag
        )
        VALUES (
          ${uid}, ${ev.id}, ${ev.region}, ${m.id}, ${m.bracket}, ${m.round}, ${m.roundLabel},
          ${m.slotA}, ${m.slotB}, ${m.teamAId ?? null}, ${m.teamBId ?? null}, ${m.bo}, ${m.qualificationTag ?? null}
        )
        ON CONFLICT (uid) DO UPDATE SET
          slot_a = EXCLUDED.slot_a,
          slot_b = EXCLUDED.slot_b,
          team_a_id = COALESCE(vct_matches_2027.team_a_id, EXCLUDED.team_a_id),
          team_b_id = COALESCE(vct_matches_2027.team_b_id, EXCLUDED.team_b_id),
          bo = EXCLUDED.bo,
          qualification_tag = EXCLUDED.qualification_tag
      `;
      count++;
    }
  }

  await sql`
    INSERT INTO vct_sync_logs (source, status, matches_updated, message)
    VALUES ('seed', 'ok', ${count}, 'Initial schema creation and seed of 4 VCT Kickoff 2027 events (120 matches).')
  `;

  const [{ total_events }] = await sql`SELECT COUNT(*)::int AS total_events FROM vct_events_2027`;
  const [{ total_matches }] = await sql`SELECT COUNT(*)::int AS total_matches FROM vct_matches_2027`;
  console.log(`DONE! Neon now has ${total_events} events and ${total_matches} matches.`);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
