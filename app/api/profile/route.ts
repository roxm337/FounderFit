import { db } from "@/lib/db";
import { handleApiError } from "@/lib/api-response";
import { asRecord } from "@/lib/json";
import { profileInputSchema } from "@/lib/profile";

export async function GET(): Promise<Response> {
  const profile = await db.founderProfile.findFirst();

  if (!profile) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "Founder profile not found." } },
      { status: 404 },
    );
  }

  return Response.json(profile);
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    const input = profileInputSchema.parse(await request.json());
    const profile = await db.founderProfile.findFirst();

    if (!profile) {
      return Response.json(
        { error: { code: "NOT_FOUND", message: "Founder profile not found." } },
        { status: 404 },
      );
    }

    const constraints = {
      ...asRecord(profile.constraints),
      maxMvpWeeks: input.maxMvpWeeks,
      maxMonthlyBudgetUsd: input.maxMonthlyBudgetUsd,
    };

    const updated = await db.founderProfile.update({
      where: { id: profile.id },
      data: {
        displayName: input.displayName,
        role: input.role,
        skills: input.skills,
        strongSkills: input.strongSkills,
        preferredAudiences: input.preferredAudiences,
        preferredBusinessModels: input.preferredBusinessModels,
        constraints,
      },
    });

    return Response.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
