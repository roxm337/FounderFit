import { asRecord, asStringArray } from "@/lib/json";

type CandidateInput = {
  title: string;
  rawText: string;
  metadata: unknown;
};

type ProfileInput = {
  skills: unknown;
  strongSkills: unknown;
  industries: unknown;
  preferredBusinessModels: unknown;
  preferredAudiences: unknown;
  constraints: unknown;
  scoringWeights: unknown;
};

export type CandidateAnalysis = {
  relevance: number;
  priority: number;
  idea: {
    title: string;
    oneLinePitch: string;
    summary: string;
    problem: string;
    targetCustomer: string;
    currentAlternatives: string[];
    proposedSolution: string;
    category: string;
    subcategories: string[];
    businessModel: string;
    revenuePotential: "low" | "medium" | "high";
    pricingPotentialUsdMonthly: { min: number; max: number };
    mvpFeatures: string[];
    technicalRequirements: string[];
    integrations: string[];
    risks: string[];
    assumptions: string[];
    keywords: string[];
    ideaType: "ai_saas" | "b2b_saas" | "devtool" | "automation";
  };
  scores: {
    founderFit: number;
    painIntensity: number;
    monetization: number;
    buildFeasibility: number;
    distribution: number;
    competitionGap: number;
    trendMomentum: number;
    total: number;
  };
  reasoning: {
    founderFit: string;
    painIntensity: string;
    monetization: string;
    buildFeasibility: string;
    distribution: string;
    competitionGap: string;
    trendMomentum: string;
    summary: string;
  };
  recommendation: "build" | "validate" | "watch" | "skip";
};

const opportunityTerms = [
  "manual",
  "workflow",
  "pain",
  "problem",
  "approval",
  "debug",
  "security",
  "compliance",
  "automation",
  "tool",
  "saas",
  "business",
  "customer",
  "contractor",
  "agent",
  "api",
  "developer",
  "team",
];

const painTerms = [
  "manual",
  "slow",
  "failure",
  "broken",
  "difficult",
  "friction",
  "waste",
  "missing",
  "debug",
  "vulnerab",
  "approval",
  "interconnected",
  "replace",
];

const noiseTerms = [
  "journey into",
  "cave",
  "sticker designer",
  "game",
  "music",
  "photo",
  "recipe",
  "politics",
];

const categoryRules = [
  {
    category: "Developer tools",
    terms: ["developer", "debug", "backend", "api", "code", "mcp", "security"],
  },
  {
    category: "AI operations",
    terms: ["agent", "approval", "llm", "ai ", "claude", "codex"],
  },
  {
    category: "Business operations",
    terms: ["workflow", "manual", "business process", "smb", "agency"],
  },
  {
    category: "Vertical SaaS",
    terms: ["contractor", "construction", "concrete", "clinic", "legal"],
  },
] as const;

function clamp(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function includesAny(text: string, terms: readonly string[]): boolean {
  return terms.some((term) => text.includes(term));
}

function countMatches(text: string, terms: readonly string[]): number {
  return terms.filter((term) => text.includes(term)).length;
}

function numericMetadata(metadata: unknown, key: string): number {
  const value = asRecord(metadata)[key];
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function cleanSourceTitle(title: string): string {
  return title
    .replace(/^(ask|show|launch)\s+hn:\s*/i, "")
    .replace(/^[^:]{1,32}:\s*/, "")
    .replace(/[?.!]+$/, "")
    .trim();
}

function opportunityTitle(text: string, fallback: string): string {
  if (includesAny(text, ["agent stack", "human approval", "agent approval"])) {
    return "AI agent approval console";
  }
  if (includesAny(text, ["debugging failure", "interconnected back end"])) {
    return "Backend incident dependency mapper";
  }
  if (includesAny(text, ["localhost", "cloud development", "dev environment"])) {
    return "Cloud development readiness auditor";
  }
  if (includesAny(text, ["security vulnerab", "fixing real-world"])) {
    return "AI security remediation benchmark";
  }
  if (includesAny(text, ["concrete contractor", "construction"])) {
    return "Field workflow copilot for concrete contractors";
  }
  if (includesAny(text, ["browser automation", "browser automations"])) {
    return "Browser automation reliability monitor";
  }
  if (includesAny(text, ["manual business processes", "workflow", "smbs"])) {
    return "SMB workflow automation mapper";
  }
  if (includesAny(text, ["web-map", "shared web map", "sites will let your agent"])) {
    return "Agent-compatible website registry";
  }

  return cleanSourceTitle(fallback).slice(0, 90);
}

function inferCategory(text: string): string {
  let bestCategory = "Productivity";
  let bestMatches = 0;

  for (const rule of categoryRules) {
    const matches = countMatches(text, rule.terms);
    if (matches > bestMatches) {
      bestCategory = rule.category;
      bestMatches = matches;
    }
  }

  return bestCategory;
}

function inferAudience(category: string, text: string): string {
  if (text.includes("contractor") || text.includes("construction")) {
    return "Small construction and field-service teams";
  }
  if (category === "Developer tools") {
    return "Software teams and independent developers";
  }
  if (category === "AI operations") {
    return "Teams deploying AI agents into production workflows";
  }
  if (text.includes("agency")) {
    return "Small agencies and B2B service businesses";
  }
  return "Small businesses with repeatable manual workflows";
}

function mvpForCategory(category: string): string[] {
  if (category === "Developer tools") {
    return [
      "Repository or system intake",
      "Automated issue analysis",
      "Prioritized remediation report",
    ];
  }
  if (category === "AI operations") {
    return [
      "Agent activity inbox",
      "Approval rules and escalation",
      "Decision audit trail",
    ];
  }
  if (category === "Vertical SaaS") {
    return [
      "Mobile job intake",
      "Workflow checklist",
      "Customer-ready status report",
    ];
  }
  return [
    "Workflow intake",
    "Friction and automation analysis",
    "Prioritized action plan",
  ];
}

function alternativesForCategory(category: string): string[] {
  if (category === "Developer tools") {
    return ["Manual debugging", "Generic monitoring tools", "Internal scripts"];
  }
  if (category === "AI operations") {
    return ["Manual review in chat", "Custom approval code", "Agent log dashboards"];
  }
  return ["Spreadsheets", "Manual checklists", "General-purpose automation tools"];
}

function weight(
  weights: Record<string, unknown>,
  key: string,
  fallback: number,
): number {
  const value = weights[key];
  return typeof value === "number" && value >= 0 ? value : fallback;
}

export function analyzeCandidate(
  candidate: CandidateInput,
  profile: ProfileInput,
): CandidateAnalysis {
  const text = `${candidate.title} ${candidate.rawText}`.toLowerCase();
  const points = numericMetadata(candidate.metadata, "points");
  const comments = numericMetadata(candidate.metadata, "comments");
  const opportunityMatchCount = countMatches(text, opportunityTerms);
  const painMatchCount = countMatches(text, painTerms);
  const noiseMatchCount = countMatches(text, noiseTerms);
  const category = inferCategory(text);
  const targetCustomer = inferAudience(category, text);
  const title = opportunityTitle(text, candidate.title);

  const profileTerms = [
    ...asStringArray(profile.skills),
    ...asStringArray(profile.strongSkills),
    ...asStringArray(profile.industries),
    ...asStringArray(profile.preferredAudiences),
    ...asStringArray(profile.preferredBusinessModels),
  ].map((term) => term.toLowerCase());
  const profileMatches = countMatches(text, profileTerms);
  const constraints = asRecord(profile.constraints);
  const avoidHardware = constraints.avoidHardware === true;
  const avoidRegulated = constraints.avoidRegulatedIndustries === true;
  const maxMvpWeeks =
    typeof constraints.maxMvpWeeks === "number"
      ? constraints.maxMvpWeeks
      : 6;

  const relevance = clamp(
    18 +
      opportunityMatchCount * 7 +
      painMatchCount * 4 +
      Math.min(12, Math.log2(points + comments + 1) * 3) -
      noiseMatchCount * 35,
  );

  const founderFit = clamp(
    58 +
      profileMatches * 5 +
      (includesAny(text, ["developer", "automation", "api", "ai ", "agent"])
        ? 12
        : 0) -
      (avoidHardware && text.includes("hardware") ? 35 : 0) -
      (avoidRegulated && includesAny(text, ["medical", "fintech", "insurance"])
        ? 25
        : 0),
  );
  const painIntensity = clamp(
    44 + painMatchCount * 9 + Math.min(15, comments * 1.5),
  );
  const monetization = clamp(
    50 +
      (includesAny(text, ["business", "team", "contractor", "smb", "agency"])
        ? 20
        : 0) +
      (includesAny(text, ["workflow", "security", "approval", "debug"]) ? 10 : 0),
  );
  const buildFeasibility = clamp(
    78 +
      (includesAny(text, ["tool", "dashboard", "workflow", "api"]) ? 8 : 0) -
      (text.includes("hardware") ? 35 : 0) -
      (category === "Vertical SaaS" ? 8 : 0) -
      (maxMvpWeeks < 4 ? 8 : 0),
  );
  const distribution = clamp(
    50 +
      profileMatches * 5 +
      (includesAny(text, ["developer", "agency", "small business", "smb"])
        ? 15
        : 0) +
      Math.min(10, comments),
  );
  const competitionGap = clamp(
    48 +
      (includesAny(text, ["manual", "missing", "looking for", "does human"])
        ? 24
        : 0) -
      (/^(show|launch)\s+hn:/i.test(candidate.title) ? 8 : 0),
  );
  const trendMomentum = clamp(
    42 +
      Math.min(30, Math.log2(points + 1) * 6) +
      Math.min(18, Math.log2(comments + 1) * 5) +
      (includesAny(text, ["ai ", "agent", "llm", "mcp"]) ? 10 : 0),
  );

  const scoringWeights = asRecord(profile.scoringWeights);
  const dimensions = {
    founderFit,
    painIntensity,
    monetization,
    buildFeasibility,
    distribution,
    competitionGap,
    trendMomentum,
  };
  const weights = {
    founderFit: weight(scoringWeights, "founderFit", 0.25),
    painIntensity: weight(scoringWeights, "painIntensity", 0.2),
    monetization: weight(scoringWeights, "monetization", 0.15),
    buildFeasibility: weight(scoringWeights, "buildFeasibility", 0.15),
    distribution: weight(scoringWeights, "distribution", 0.1),
    competitionGap: weight(scoringWeights, "competitionGap", 0.1),
    trendMomentum: weight(scoringWeights, "trendMomentum", 0.05),
  };
  const weightTotal = Object.values(weights).reduce(
    (sum, value) => sum + value,
    0,
  );
  const weightedTotal = Object.entries(dimensions).reduce(
    (sum, [key, value]) =>
      sum + value * weights[key as keyof typeof weights],
    0,
  );
  const total = clamp(weightedTotal / (weightTotal || 1));
  const priority = clamp(total * 0.65 + relevance * 0.35);
  const recommendation =
    relevance < 35 || total < 50
      ? "skip"
      : total >= 82 && relevance >= 65
        ? "build"
        : total >= 68 && relevance >= 50
          ? "validate"
          : "watch";
  const businessModel =
    category === "Developer tools" ? "Developer SaaS" : "B2B SaaS";
  const summary = candidate.rawText.slice(0, 700);
  const proposedSolution = `A focused ${businessModel.toLowerCase()} that helps ${targetCustomer.toLowerCase()} identify the highest-cost friction, take a guided action, and track the result.`;
  const keywords = [
    ...new Set(
      opportunityTerms
        .filter((term) => text.includes(term))
        .concat(category.toLowerCase().split(" ")),
    ),
  ].slice(0, 10);

  return {
    relevance,
    priority,
    idea: {
      title,
      oneLinePitch: proposedSolution,
      summary,
      problem: summary,
      targetCustomer,
      currentAlternatives: alternativesForCategory(category),
      proposedSolution,
      category,
      subcategories: [
        includesAny(text, ["ai ", "agent", "llm"]) ? "AI" : "Automation",
        category,
      ],
      businessModel,
      revenuePotential: monetization >= 75 ? "high" : "medium",
      pricingPotentialUsdMonthly:
        category === "Vertical SaaS"
          ? { min: 99, max: 399 }
          : { min: 29, max: 199 },
      mvpFeatures: mvpForCategory(category),
      technicalRequirements: [
        "Next.js",
        "TypeScript",
        "SQLite",
        ...(includesAny(text, ["ai ", "agent", "llm"])
          ? ["OpenAI-compatible API"]
          : []),
      ],
      integrations: [],
      risks: [
        "The source signal may describe a narrow or one-off need.",
        "The workflow must deliver measurable value beyond a generic AI response.",
      ],
      assumptions: [
        `${targetCustomer} experience this problem often enough to pay for a focused solution.`,
        "A useful first version can be delivered within the founder's MVP constraints.",
      ],
      keywords,
      ideaType:
        category === "Developer tools"
          ? "devtool"
          : category === "AI operations"
            ? "ai_saas"
            : category === "Business operations"
              ? "automation"
              : "b2b_saas",
    },
    scores: { ...dimensions, total },
    reasoning: {
      founderFit: `${founderFit}/100 based on overlap with the founder's software, automation, audience, and business-model preferences.`,
      painIntensity: `${painIntensity}/100 from explicit pain language and discussion activity in the source.`,
      monetization: `${monetization}/100 based on whether the signal points to a recurring business workflow with a clear buyer.`,
      buildFeasibility: `${buildFeasibility}/100 after applying MVP-time and implementation-complexity constraints.`,
      distribution: `${distribution}/100 based on audience overlap and how directly the target users can be reached.`,
      competitionGap: `${competitionGap}/100 based on manual alternatives, missing-tool language, and evidence of an existing product.`,
      trendMomentum: `${trendMomentum}/100 from source engagement and current technology signals.`,
      summary: `Priority ${priority}/100. ${recommendation === "skip" ? "The source is too weak or noisy to promote." : `Promote to ${recommendation} because the opportunity combines a ${relevance}/100 source signal with a ${total}/100 founder-fit score.`}`,
    },
    recommendation,
  };
}
