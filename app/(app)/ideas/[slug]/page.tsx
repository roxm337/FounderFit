import {
  ArrowLeft,
  ExternalLink,
  Gauge,
  Lightbulb,
  ShieldAlert,
  Target,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import { asStringArray } from "@/lib/json";

const scoreLabels = {
  founderFit: "Founder fit",
  painIntensity: "Pain intensity",
  monetization: "Monetization",
  buildFeasibility: "Build feasibility",
  distribution: "Distribution",
  competitionGap: "Competition gap",
  trendMomentum: "Trend momentum",
} as const;

export default async function IdeaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idea = await db.idea.findUnique({
    where: { slug },
    include: {
      score: true,
      reasoning: true,
      evidence: { orderBy: { signalStrength: "desc" } },
    },
  });

  if (!idea) {
    notFound();
  }

  const scoreEntries = idea.score
    ? Object.entries(scoreLabels).map(([key, label]) => ({
        key,
        label,
        value: idea.score?.[key as keyof typeof scoreLabels] ?? 0,
        reasoning:
          idea.reasoning?.[key as keyof typeof scoreLabels] ??
          "No reasoning available.",
      }))
    : [];
  const mvpFeatures = asStringArray(idea.mvpFeatures);
  const assumptions = asStringArray(idea.assumptions);
  const risks = asStringArray(idea.risks);
  const alternatives = asStringArray(idea.currentAlternatives);

  return (
    <div className="content-stack">
      <Link className="text-link back-link" href="/ideas">
        <ArrowLeft size={14} />
        Back to idea library
      </Link>

      <section className="idea-detail-hero">
        <div>
          <div className="idea-detail-meta">
            <span>{idea.category}</span>
            <span
              className={`recommendation recommendation-${idea.recommendation ?? "watch"}`}
            >
              {idea.recommendation ?? "unrated"}
            </span>
          </div>
          <h2>{idea.title}</h2>
          <p>{idea.oneLinePitch}</p>
        </div>
        <div className="hero-score" aria-label="Total idea score">
          <span>FounderFit score</span>
          <strong>{idea.score?.total ?? "—"}</strong>
          <small>out of 100</small>
        </div>
      </section>

      <section className="idea-detail-grid">
        <article className="surface-panel detail-main">
          <div className="detail-section">
            <span className="detail-icon">
              <Target size={17} />
            </span>
            <div>
              <p className="section-eyebrow">Problem and customer</p>
              <h3>{idea.targetCustomer}</h3>
              <p>{idea.problem}</p>
            </div>
          </div>

          <div className="detail-section">
            <span className="detail-icon">
              <Lightbulb size={17} />
            </span>
            <div>
              <p className="section-eyebrow">Proposed solution</p>
              <h3>Focused first promise</h3>
              <p>{idea.proposedSolution}</p>
              <h4>MVP scope</h4>
              <ul className="detail-list">
                {mvpFeatures.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="detail-section">
            <span className="detail-icon">
              <ShieldAlert size={17} />
            </span>
            <div>
              <p className="section-eyebrow">Validation focus</p>
              <h3>Risks and assumptions</h3>
              <div className="detail-columns">
                <div>
                  <h4>Risks</h4>
                  <ul className="detail-list">
                    {risks.map((risk) => (
                      <li key={risk}>{risk}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4>Assumptions</h4>
                  <ul className="detail-list">
                    {assumptions.map((assumption) => (
                      <li key={assumption}>{assumption}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </article>

        <aside className="detail-sidebar">
          <article className="surface-panel">
            <p className="section-eyebrow">Decision reasoning</p>
            <h3>Score breakdown</h3>
            <div className="score-breakdown">
              {scoreEntries.map((score) => (
                <div className="score-item" key={score.key}>
                  <div>
                    <span>{score.label}</span>
                    <strong>{score.value}</strong>
                  </div>
                  <div className="score-track" aria-hidden="true">
                    <span style={{ width: `${score.value}%` }} />
                  </div>
                  <p>{score.reasoning}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="surface-panel">
            <p className="section-eyebrow">Source evidence</p>
            <h3>{idea.evidence.length} market signal</h3>
            {idea.evidence.map((evidence) => (
              <div className="evidence-card" key={evidence.id}>
                <div>
                  <Gauge size={15} />
                  <strong>{evidence.signalStrength}/100 signal</strong>
                </div>
                <p>{evidence.excerpt}</p>
                {evidence.sourceUrl.startsWith("http") ? (
                  <a
                    className="text-link"
                    href={evidence.sourceUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Open {evidence.sourceName}
                    <ExternalLink size={13} />
                  </a>
                ) : null}
              </div>
            ))}
          </article>

          <article className="surface-panel">
            <p className="section-eyebrow">Market frame</p>
            <h3>{idea.businessModel}</h3>
            <p className="detail-copy">
              Existing alternatives: {alternatives.join(", ")}.
            </p>
          </article>
        </aside>
      </section>
    </div>
  );
}
