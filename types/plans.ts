export type ValidationPlan = {
  targetUsers: string[];
  discoveryQuestions: string[];
  validationChannels: string[];
  landingPageHeadline: string;
  landingPageSubheadline: string;
  waitlistOffer: string;
  smokeTest: string;
  successCriteria: string[];
  sevenDayPlan: Array<{
    day: number;
    tasks: string[];
  }>;
};

export type UserStory = {
  role: string;
  want: string;
  benefit: string;
};

export type MvpPlan = {
  goal: string;
  coreFeatures: string[];
  excludedFeatures: string[];
  userStories: UserStory[];
  suggestedStack: string[];
  databaseEntities: string[];
  externalIntegrations: string[];
  buildSteps: string[];
  estimatedComplexity: "low" | "medium" | "high";
  estimatedBuildTimeWeeks: number;
};
