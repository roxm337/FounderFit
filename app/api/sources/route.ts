import { db } from "@/lib/db";

export async function GET(): Promise<Response> {
  const source = await db.source.findUnique({
    where: { key: "hn_algolia" },
    include: {
      syncRuns: {
        orderBy: { startedAt: "desc" },
        take: 5,
      },
      _count: {
        select: { rawItems: true },
      },
    },
  });

  return Response.json({ sources: source ? [source] : [] });
}
