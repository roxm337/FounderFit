import { z } from "zod";

import { handleApiError } from "@/lib/api-response";
import { analyzeBestCandidates } from "@/lib/ideas/analyze-inbox";

const analyzeRequestSchema = z.object({
  limit: z.number().int().min(1).max(10).default(5),
});

export async function POST(request: Request): Promise<Response> {
  try {
    const input = analyzeRequestSchema.parse(await request.json());
    return Response.json(await analyzeBestCandidates(input.limit));
  } catch (error) {
    return handleApiError(error);
  }
}

