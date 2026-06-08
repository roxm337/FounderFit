import { apiError, handleApiError } from "@/lib/api-response";
import { db } from "@/lib/db";
import { syncHackerNews } from "@/lib/sources/sync-hn";

export async function POST(): Promise<Response> {
  const activeRun = await db.sourceSyncRun.findFirst({
    where: {
      source: { key: "hn_algolia" },
      status: "running",
    },
    select: { id: true },
  });

  if (activeRun) {
    return apiError(
      "SYNC_IN_PROGRESS",
      "A Hacker News sync is already running.",
      409,
    );
  }

  try {
    return Response.json(await syncHackerNews());
  } catch (error) {
    return handleApiError(error);
  }
}
