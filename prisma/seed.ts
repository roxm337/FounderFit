import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const sources = [
  {
    key: "hn_algolia",
    name: "Hacker News Algolia",
    type: "api",
    enabled: true,
  },
  {
    key: "manual_entry",
    name: "Manual entry",
    type: "manual",
    enabled: true,
  },
];

async function main(): Promise<void> {
  const existingProfile = await prisma.founderProfile.findFirst();

  if (!existingProfile) {
    await prisma.founderProfile.create({
      data: {
        displayName: "Founder",
        role: "Senior full-stack developer",
        seniority: "senior",
        skills: ["TypeScript", "React", "Node.js", "APIs", "AI integrations"],
        strongSkills: ["Full-stack development", "Automation", "MVP delivery"],
        weakSkills: ["Enterprise sales", "Hardware"],
        industries: ["SaaS", "Developer tools", "Automation"],
        preferredBusinessModels: ["B2B SaaS", "Micro SaaS"],
        dislikedBusinessModels: ["Advertising", "Consumer social"],
        preferredAudiences: ["Developers", "Small businesses", "Agencies"],
        dislikedAudiences: [],
        portfolioProjects: [],
        constraints: {
          maxMvpWeeks: 6,
          maxMonthlyBudgetUsd: 500,
          wantsSoloFounderIdeas: true,
          avoidRegulatedIndustries: true,
          avoidHardware: true,
          avoidMarketplaces: true,
          avoidConsumerSocial: true,
        },
        scoringWeights: {
          founderFit: 0.25,
          painIntensity: 0.2,
          monetization: 0.15,
          buildFeasibility: 0.15,
          distribution: 0.1,
          competitionGap: 0.1,
          trendMomentum: 0.05,
        },
      },
    });
  }

  for (const source of sources) {
    await prisma.source.upsert({
      where: { key: source.key },
      update: source,
      create: source,
    });
  }

  await prisma.idea.upsert({
    where: { slug: "ai-client-onboarding-auditor" },
    update: {},
    create: {
      slug: "ai-client-onboarding-auditor",
      title: "AI client onboarding auditor",
      oneLinePitch:
        "Find friction and missing steps in B2B client onboarding flows.",
      summary:
        "A lightweight SaaS that reviews onboarding documents and workflows, then recommends concrete improvements.",
      problem:
        "Agencies and service businesses lose customers because onboarding is inconsistent and difficult to audit.",
      targetCustomer: "Small agencies and B2B service businesses",
      currentAlternatives: [
        "Manual checklists",
        "Consultants",
        "Generic project templates",
      ],
      proposedSolution:
        "Upload onboarding materials and receive a structured friction report with prioritized fixes.",
      category: "Operations",
      subcategories: ["AI", "Agency tools"],
      businessModel: "B2B SaaS",
      revenuePotential: "medium",
      pricingPotentialUsdMonthly: { min: 29, max: 149 },
      mvpFeatures: [
        "Document upload",
        "AI audit",
        "Prioritized recommendations",
      ],
      technicalRequirements: ["Next.js", "SQLite", "OpenAI-compatible API"],
      integrations: [],
      risks: [
        "Recommendations must be specific enough to justify recurring use",
      ],
      assumptions: ["Agencies will upload internal onboarding material"],
      keywords: ["onboarding", "agency", "audit", "operations"],
      ideaType: "ai_saas",
      recommendation: "validate",
      score: {
        create: {
          founderFit: 90,
          painIntensity: 78,
          monetization: 72,
          buildFeasibility: 92,
          distribution: 65,
          competitionGap: 70,
          trendMomentum: 76,
          total: 80,
        },
      },
      reasoning: {
        create: {
          founderFit: "Strong fit for full-stack and AI integration skills.",
          painIntensity:
            "Onboarding failures directly affect retention and delivery.",
          monetization: "Clear B2B subscription potential.",
          buildFeasibility:
            "A focused MVP can be delivered without distributed systems.",
          distribution:
            "Agencies are reachable through focused communities and outreach.",
          competitionGap:
            "Most alternatives are generic templates or consulting.",
          trendMomentum:
            "AI workflow analysis is increasingly accepted by small teams.",
          summary:
            "A practical solo-founder MVP with a narrow, testable customer promise.",
        },
      },
    },
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
