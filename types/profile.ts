export type FounderSeniority =
  | "junior"
  | "mid"
  | "senior"
  | "staff"
  | "principal"
  | "founder";

export type PortfolioProject = {
  name: string;
  description: string;
  technologies: string[];
  businessDomain?: string;
  url?: string;
};

export type FounderConstraints = {
  maxMvpWeeks: number;
  maxMonthlyBudgetUsd: number;
  wantsSoloFounderIdeas: boolean;
  avoidRegulatedIndustries: boolean;
  avoidHardware: boolean;
  avoidMarketplaces: boolean;
  avoidConsumerSocial: boolean;
};

export type ScoringWeights = {
  founderFit: number;
  painIntensity: number;
  monetization: number;
  buildFeasibility: number;
  distribution: number;
  competitionGap: number;
  trendMomentum: number;
};

export type FounderProfile = {
  id: string;
  displayName: string;
  role: string;
  seniority: FounderSeniority;
  skills: string[];
  strongSkills: string[];
  weakSkills: string[];
  industries: string[];
  preferredBusinessModels: string[];
  dislikedBusinessModels: string[];
  preferredAudiences: string[];
  dislikedAudiences: string[];
  portfolioProjects: PortfolioProject[];
  constraints: FounderConstraints;
  scoringWeights: ScoringWeights;
};
