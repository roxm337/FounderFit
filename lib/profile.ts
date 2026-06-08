import { z } from "zod";

import { asRecord, asStringArray } from "@/lib/json";

export const profileInputSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  role: z.string().trim().min(1).max(120),
  skills: z.array(z.string().trim().min(1)).max(30),
  strongSkills: z.array(z.string().trim().min(1)).max(20),
  preferredAudiences: z.array(z.string().trim().min(1)).max(20),
  preferredBusinessModels: z.array(z.string().trim().min(1)).max(20),
  maxMvpWeeks: z.number().int().min(1).max(52),
  maxMonthlyBudgetUsd: z.number().int().min(0).max(1_000_000),
});

export type ProfileInput = z.infer<typeof profileInputSchema>;

export function commaSeparated(value: unknown): string {
  return asStringArray(value).join(", ");
}

export function parseCommaSeparated(value: string): string[] {
  return [
    ...new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

export function readConstraints(value: unknown): {
  maxMvpWeeks: number;
  maxMonthlyBudgetUsd: number;
} {
  const constraints = asRecord(value);
  return {
    maxMvpWeeks:
      typeof constraints.maxMvpWeeks === "number" ? constraints.maxMvpWeeks : 6,
    maxMonthlyBudgetUsd:
      typeof constraints.maxMonthlyBudgetUsd === "number"
        ? constraints.maxMonthlyBudgetUsd
        : 500,
  };
}
