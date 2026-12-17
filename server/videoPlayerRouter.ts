import { z } from "zod";
import { sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";

/**
 * Site-wide Video Player Color: the play button and control bar color of every
 * uploaded video. Stored in its own one-row table, created on first use, so no
 * migration is needed. null = default teal.
 */
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
let tableReady = false;

async function ensureTable(db: NonNullable<Awaited<ReturnType<typeof getDb>>>) {
  if (tableReady) return;
  await db.execute(sql`CREATE TABLE IF NOT EXISTS site_video_player_settings (
    id INT NOT NULL PRIMARY KEY,
    color VARCHAR(32) NULL,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`);
  tableReady = true;
}

function firstRow(result: unknown): Record<string, unknown> | undefined {
  const rows = Array.isArray(result) ? (Array.isArray(result[0]) ? result[0] : result) : (result as { rows?: unknown[] })?.rows;
  return Array.isArray(rows) ? (rows[0] as Record<string, unknown> | undefined) : undefined;
}

export async function getSiteVideoPlayerColor(): Promise<string | null> {
  try {
    const db = await getDb();
    if (!db) return null;
    await ensureTable(db);
    const row = firstRow(await db.execute(sql`SELECT color FROM site_video_player_settings WHERE id = 1 LIMIT 1`));
    const color = typeof row?.color === "string" ? row.color.trim() : "";
    return HEX.test(color) ? color : null;
  } catch {
    return null;
  }
}

/** "" or null clears the color (back to teal); undefined means invalid. */
export function normalizeVideoPlayerColor(value: string | null | undefined): string | null | undefined {
  if (value == null) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return HEX.test(trimmed) ? trimmed.toLowerCase() : undefined;
}

export const videoPlayerRouter = router({
  getColor: publicProcedure.query(async () => ({ color: await getSiteVideoPlayerColor() })),
  setColor: adminProcedure
    .input(z.object({ color: z.string().max(32).nullable() }))
    .mutation(async ({ input }) => {
      const color = normalizeVideoPlayerColor(input.color);
      if (color === undefined) throw new TRPCError({ code: "BAD_REQUEST", message: "Use a hex color like #189aa1." });
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      await ensureTable(db);
      await db.execute(sql`INSERT INTO site_video_player_settings (id, color) VALUES (1, ${color}) ON DUPLICATE KEY UPDATE color = VALUES(color)`);
      return { color };
    }),
});
