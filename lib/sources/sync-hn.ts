import { db } from "@/lib/db";
import { loadEnv } from "@/lib/env";
import { fetchHnCandidates } from "@/lib/sources/hn-algolia";

export type SyncResult = {
  fetchedCount: number;
  newCount: number;
  duplicateCount: number;
};

export async function syncHackerNews(): Promise<SyncResult> {
  const source = await db.source.upsert({
    where: { key: "hn_algolia" },
    update: { enabled: true, status: "syncing", lastError: null },
    create: {
      key: "hn_algolia",
      name: "Hacker News Algolia",
      type: "api",
      enabled: true,
      status: "syncing",
    },
  });
  const run = await db.sourceSyncRun.create({
    data: { sourceId: source.id, status: "running" },
  });

  try {
    const candidates = await fetchHnCandidates(loadEnv().SYNC_DEFAULT_LIMIT);
    let newCount = 0;

    for (const candidate of candidates) {
      const existing = await db.rawSourceItem.findUnique({
        where: {
          sourceId_externalId: {
            sourceId: source.id,
            externalId: candidate.externalId,
          },
        },
        select: { id: true },
      });

      if (existing) {
        continue;
      }

      await db.rawSourceItem.create({
        data: {
          sourceId: source.id,
          sourceKey: source.key,
          ...candidate,
        },
      });
      newCount += 1;
    }

    const result = {
      fetchedCount: candidates.length,
      newCount,
      duplicateCount: candidates.length - newCount,
    };
    const completedAt = new Date();

    await db.$transaction([
      db.source.update({
        where: { id: source.id },
        data: {
          status: "active",
          lastSyncedAt: completedAt,
          lastError: null,
        },
      }),
      db.sourceSyncRun.update({
        where: { id: run.id },
        data: { status: "success", completedAt, ...result },
      }),
    ]);

    return result;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Hacker News sync failed.";
    const completedAt = new Date();

    await db.$transaction([
      db.source.update({
        where: { id: source.id },
        data: { status: "error", lastError: message },
      }),
      db.sourceSyncRun.update({
        where: { id: run.id },
        data: { status: "error", errorMessage: message, completedAt },
      }),
    ]);

    throw error;
  }
}
