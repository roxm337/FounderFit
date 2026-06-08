import { randomUUID } from "node:crypto";

import { z } from "zod";

import { handleApiError } from "@/lib/api-response";
import { db } from "@/lib/db";
import { normalizeText, normalizeUrl } from "@/lib/normalize";

const manualCandidateSchema = z.object({
  title: z.string().trim().min(5).max(200),
  description: z.string().trim().min(20).max(10_000),
  sourceUrl: z.union([z.string().trim().url(), z.literal("")]).default(""),
});

export async function POST(request: Request): Promise<Response> {
  try {
    const input = manualCandidateSchema.parse(await request.json());
    const externalId = randomUUID();
    const source = await db.source.upsert({
      where: { key: "manual_entry" },
      update: { enabled: true, status: "active" },
      create: {
        key: "manual_entry",
        name: "Manual entry",
        type: "manual",
        enabled: true,
        status: "active",
      },
    });

    const candidate = await db.rawSourceItem.create({
      data: {
        sourceId: source.id,
        externalId,
        sourceKey: source.key,
        sourceUrl: input.sourceUrl
          ? normalizeUrl(input.sourceUrl)
          : `manual://candidate/${externalId}`,
        title: normalizeText(input.title),
        rawText: normalizeText(input.description),
        summary: normalizeText(input.description).slice(0, 320),
        metadata: { enteredManually: true },
      },
    });

    return Response.json(candidate, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
