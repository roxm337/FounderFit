export type IdeaType =
  | "micro_saas"
  | "b2b_saas"
  | "ai_saas"
  | "devtool"
  | "automation"
  | "marketplace"
  | "content"
  | "mobile_app"
  | "chrome_extension"
  | "other";

export type IdeaStatus =
  | "new"
  | "saved"
  | "validating"
  | "building"
  | "parked"
  | "rejected"
  | "launched";

export type EnrichedIdea = {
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
  pricingPotentialUsdMonthly: {
    min: number;
    max: number;
  };
  mvpFeatures: string[];
  technicalRequirements: string[];
  integrations: string[];
  risks: string[];
  assumptions: string[];
  keywords: string[];
  ideaType: IdeaType;
};

export type IdeaScores = {
  founderFit: number;
  painIntensity: number;
  monetization: number;
  buildFeasibility: number;
  distribution: number;
  competitionGap: number;
  trendMomentum: number;
  total: number;
};
