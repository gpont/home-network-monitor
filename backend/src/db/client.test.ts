import { describe, test, expect } from "bun:test";
import { sql } from "drizzle-orm";
import { db, initDb } from "./client.ts";

describe("initDb indexes", () => {
  // /api/status reads the latest network_stats rows by time across all interfaces.
  // With only the (interface, timestamp) index SQLite scans the whole table, which
  // takes seconds once a host with many interfaces has filled the 90-day retention.
  test("network_stats time-range query uses an index", () => {
    initDb();
    const plan = db.all<{ detail: string }>(
      sql`EXPLAIN QUERY PLAN SELECT * FROM network_stats WHERE timestamp >= ${0} ORDER BY timestamp DESC LIMIT 20`,
    );
    const details = plan.map((r) => r.detail).join(" | ");
    expect(details).toContain("USING INDEX");
    expect(details).not.toContain("TEMP B-TREE");
  });
});
