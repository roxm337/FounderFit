import { db } from "@/lib/db";
import { analyzeCandidate } from "@/lib/ideas/candidate-analysis";

export type AnalyzeInboxResult = {
  analyzedCount: number;
  skippedCount: number;
  ideas: Array<{
    id: string;
    title: string;
    score: number;
    recommendation: string | null;
  }>;
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export async function analyzeBestCandidates(
  limit: number,
): Promise<AnalyzeInboxResult> {
  const [profile, candidates] = await Promise.all([
    db.founderProfile.findFirst(),
    db.rawSourceItem.findMany({
      where: { evidence: null },
      include: { source: { select: { name: true } } },
      orderBy: { fetchedAt: "desc" },
      take: 100,
    }),
  ]);

  if (!profile) {
    throw new Error("Founder profile not found.");
  }

  const ranked = candidates
    .map((candidate) => ({
      candidate,
      analysis: analyzeCandidate(candidate, profile),
    }))
    .sort((left, right) => right.analysis.priority - left.analysis.priority);
  const selected: typeof ranked = [];
  const selectedTitles = new Set<string>();

  for (const item of ranked) {
    const normalizedTitle = item.analysis.idea.title.toLowerCase();
    if (
      item.analysis.recommendation === "skip" ||
      selectedTitles.has(normalizedTitle)
    ) {
      continue;
    }

    selected.push(item);
    selectedTitles.add(normalizedTitle);
    if (selected.length === limit) {
      break;
    }
  }
  const ideas: AnalyzeInboxResult["ideas"] = [];

  for (const { candidate, analysis } of selected) {
    const idea = await db.idea.create({
      data: {
        slug: `${slugify(analysis.idea.title)}-${candidate.id.slice(-6)}`,
        ...analysis.idea,
        recommendation: analysis.recommendation,
        evidence: {
          create: {
            rawSourceItemId: candidate.id,
            sourceName: candidate.source.name,
            sourceUrl: candidate.sourceUrl,
            excerpt: candidate.rawText.slice(0, 800),
            signalType: "market_signal",
            signalStrength: analysis.priority,
          },
        },
        score: { create: analysis.scores },
        reasoning: { create: analysis.reasoning },
      },
      include: { score: true },
    });

    ideas.push({
      id: idea.id,
      title: idea.title,
      score: idea.score?.total ?? 0,
      recommendation: idea.recommendation,
    });
  }

  return {
    analyzedCount: ideas.length,
    skippedCount: ranked.length - selected.length,
    ideas,
  };
}
