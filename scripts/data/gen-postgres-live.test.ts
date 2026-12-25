import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, "..", "..");
const ALL_SQL = join(REPO_ROOT, "generated", "sql", "all.sql");

function psql(args: readonly string[], input?: string): string {
  return execFileSync("psql", ["-v", "ON_ERROR_STOP=1", "-tAc", ...args], {
    input,
    encoding: "utf-8",
    timeout: 120000,
  }).trim();
}

/**
 * Live PostgreSQL round-trip. This is a REAL integration test, not a
 * simulation — but it needs a reachable server with database-creation
 * rights (CI provides one; see the generator README). Without that it
 * skips explicitly instead of faking results.
 */
function probe(): string | null {
  try {
    if (psql(["select 1"]) !== "1") return "server did not answer select 1";
    return null;
  } catch (err) {
    return (err as Error).message.split("\n")[0] ?? "psql probe failed";
  }
}

const SKIP_REASON = probe();
const DB_NAME = `vetwo_gen_test_${process.pid}`;

describe(
  "postgres live round-trip (requires a PostgreSQL server)",
  {
    skip: SKIP_REASON !== null ? `no PostgreSQL server: ${SKIP_REASON}` : false,
  },
  () => {
    it("initializes an empty database from all.sql", async () => {
      if (!existsSync(ALL_SQL)) {
        throw new Error(
          `missing ${ALL_SQL} — run pnpm data:generate:postgres first`,
        );
      }
      psql([`DROP DATABASE IF EXISTS ${DB_NAME}`]);
      try {
        psql([`-c`, `CREATE DATABASE ${DB_NAME}`]);
        execFileSync(
          "psql",
          ["-v", "ON_ERROR_STOP=1", "-d", DB_NAME, "-f", ALL_SQL],
          {
            encoding: "utf-8",
            timeout: 180000,
          },
        );
        const q = (sql: string): string => psql(["-d", DB_NAME, sql]);
        assert.strictEqual(
          q(
            "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'vetwo'",
          ),
          "23",
        );
        assert.strictEqual(q("SELECT COUNT(*) FROM vetwo.feeds"), "107");
        assert.strictEqual(
          q("SELECT COUNT(*) FROM vetwo.species_feeds"),
          "371",
        );
        assert.strictEqual("15000 EGP/TON");
        assert.strictEqual(
          q("SELECT cp FROM vetwo.feeds WHERE feed_id = 'Corn_grain'"),
          "9.1",
        );
        assert.strictEqual(
          q(
            "SELECT string_agg(DISTINCT subtype, ',' ORDER BY subtype) FROM vetwo.beef_requirements",
          ),
          "heifer,steer",
        );
        assert.strictEqual(
          q(
            "SELECT COUNT(*) FROM information_schema.table_constraints WHERE constraint_schema = 'vetwo' AND constraint_type = 'FOREIGN KEY'",
          ),
          "22",
        );
        // FK enforcement is real: violations fail.
        assert.throws(
          () =>
            q(
              "INSERT INTO vetwo.species_feeds (species_id, feed_id) VALUES ('horse', 'No_Such_Feed')",
            ),
          /violates foreign key constraint/,
        );
        // Cross-format spot value matches the canonical model.
        assert.strictEqual(
          q(
            "SELECT i_min || '/' || i_max FROM vetwo.horse_mineral_requirements WHERE condition = 'adult_minimum'",
          ),
          "0.1/0.6",
        );
      } finally {
        try {
          psql([`DROP DATABASE IF EXISTS ${DB_NAME}`]);
        } catch {
          // Cleanup best-effort only.
        }
      }
    });
  },
);
