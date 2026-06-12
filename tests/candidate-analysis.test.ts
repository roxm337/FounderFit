import assert from "node:assert/strict";
import test from "node:test";

import { analyzeCandidate } from "../lib/ideas/candidate-analysis";

const profile = {
  skills: ["TypeScript", "React", "Node.js", "APIs", "AI integrations"],
  strongSkills: ["Full-stack development", "Automation", "MVP delivery"],
  industries: ["SaaS", "Developer tools", "Automation"],
  preferredBusinessModels: ["B2B SaaS", "Micro SaaS"],
  preferredAudiences: ["Developers", "Small businesses", "Agencies"],
  constraints: {
    maxMvpWeeks: 6,
    avoidHardware: true,
    avoidRegulatedIndustries: true,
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
};

test("ranks a recurring AI workflow problem as a strong opportunity", () => {
  const result = analyzeCandidate(
    {
      title: "Ask HN: Does human approval exist in your agent stack?",
      rawText:
        "Our team needs a manual approval workflow before AI agents can change customer data.",
      metadata: { points: 34, comments: 22 },
    },
    profile,
  );

  assert.equal(result.idea.title, "AI agent approval console");
  assert.equal(result.idea.category, "AI operations");
  assert.ok(result.relevance >= 65);
  assert.ok(result.scores.founderFit >= 70);
  assert.notEqual(result.recommendation, "skip");
});

test("penalizes unrelated source noise", () => {
  const result = analyzeCandidate(
    {
      title: "A journey into Spain's cave houses",
      rawText: "A photo essay about life, time, music, and cave architecture.",
      metadata: { points: 2, comments: 0 },
    },
    profile,
  );

  assert.ok(result.relevance < 35);
  assert.equal(result.recommendation, "skip");
});

test("uses engagement as momentum without overriding weak relevance", () => {
  const relevant = analyzeCandidate(
    {
      title: "Ask HN: Debugging failures in interconnected backend systems",
      rawText:
        "Developers waste days tracing failures across APIs and manual logs.",
      metadata: { points: 80, comments: 40 },
    },
    profile,
  );
  const noise = analyzeCandidate(
    {
      title: "A popular music story",
      rawText: "A photo and music essay with no product or business problem.",
      metadata: { points: 500, comments: 200 },
    },
    profile,
  );

  assert.ok(relevant.scores.trendMomentum > 70);
  assert.ok(relevant.priority > noise.priority);
  assert.equal(noise.recommendation, "skip");
});

test("creates specific opportunity titles for vertical and browser sources", () => {
  const browserAutomation = analyzeCandidate(
    {
      title: "Launch HN: Build and run reliable browser automations as code",
      rawText:
        "Teams maintain browser automation workflows for websites without APIs.",
      metadata: { points: 78, comments: 22 },
    },
    profile,
  );
  const construction = analyzeCandidate(
    {
      title: "Launch HN: AI for concrete contractors",
      rawText:
        "Concrete contractors need a faster workflow for takeoff and estimation.",
      metadata: { points: 39, comments: 14 },
    },
    profile,
  );

  assert.equal(
    browserAutomation.idea.title,
    "Browser automation reliability monitor",
  );
  assert.equal(
    construction.idea.title,
    "Field workflow copilot for concrete contractors",
  );
});
