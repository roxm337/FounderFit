import {
  ArrowRight,
  CircleCheckBig,
  Database,
  Lightbulb,
  RadioTower,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

import { SyncHackerNewsButton } from "@/components/source-actions";
import { db } from "@/lib/db";

function formatDate(value: Date | null): string {
  if (!value) {
    return "Never";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export default async function DashboardPage() {
  const [
    ideaCount,
    candidateCount,
    recommendedCount,
    topIdeas,
    source,
    latestRun,
  ] = await Promise.all([
    db.idea.count(),
    db.rawSourceItem.count({ where: { evidence: null } }),
    db.idea.count({
      where: { recommendation: { in: ["build", "validate"] } },
    }),
    db.idea.findMany({
      include: { score: true },
      orderBy: { score: { total: "desc" } },
      take: 5,
    }),
    db.source.findUnique({ where: { key: "hn_algolia" } }),
    db.sourceSyncRun.findFirst({
      where: { source: { key: "hn_algolia" } },
      orderBy: { startedAt: "desc" },
    }),
  ]);

  return (
    <div className="content-stack">
      <section className="page-intro">
        <div>
          <p className="section-eyebrow">Opportunity command center</p>
          <h2>Choose the next idea worth your time.</h2>
          <p>
            Import real market signals, compare them against your founder
            profile, and move the strongest opportunity into validation.
          </p>
        </div>
        <SyncHackerNewsButton />
      </section>

      <section className="stat-grid" aria-label="FounderFit summary">
        <article className="stat-card">
          <span className="stat-icon">
            <Lightbulb size={18} />
          </span>
          <p>Analyzed ideas</p>
          <strong>{ideaCount}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-icon">
            <Database size={18} />
          </span>
          <p>Candidate inbox</p>
          <strong>{candidateCount}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-icon">
            <CircleCheckBig size={18} />
          </span>
          <p>Build or validate</p>
          <strong>{recommendedCount}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-icon">
            <RadioTower size={18} />
          </span>
          <p>HN source status</p>
          <strong className="status-word">
            {source?.status ?? "not ready"}
          </strong>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="surface-panel">
          <div className="panel-title-row">
            <div>
              <p className="section-eyebrow">Ranked opportunities</p>
              <h3>Top ideas</h3>
            </div>
            <Link className="text-link" href="/ideas">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {topIdeas.length ? (
            <div className="idea-list">
              {topIdeas.map((idea, index) => (
                <article className="idea-row" key={idea.id}>
                  <span className="rank-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="idea-row-main">
                    <p>{idea.title}</p>
                    <span>
                      {idea.category} · {idea.recommendation ?? "unrated"}
                    </span>
                  </div>
                  <strong>{idea.score?.total ?? "—"}</strong>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Sparkles size={22} />
              <p>No analyzed ideas yet.</p>
              <span>
                Import candidates, then promote the strongest source signals.
              </span>
            </div>
          )}
        </article>

        <aside className="surface-panel source-summary">
          <p className="section-eyebrow">Latest import</p>
          <h3>{latestRun ? latestRun.status : "No sync yet"}</h3>
          <dl>
            <div>
              <dt>Last attempt</dt>
              <dd>{formatDate(latestRun?.startedAt ?? null)}</dd>
            </div>
            <div>
              <dt>Fetched</dt>
              <dd>{latestRun?.fetchedCount ?? 0}</dd>
            </div>
            <div>
              <dt>New</dt>
              <dd>{latestRun?.newCount ?? 0}</dd>
            </div>
            <div>
              <dt>Duplicates</dt>
              <dd>{latestRun?.duplicateCount ?? 0}</dd>
            </div>
          </dl>
          {latestRun?.errorMessage ? (
            <p className="inline-error">{latestRun.errorMessage}</p>
          ) : null}
          <Link className="secondary-button full-width" href="/sources">
            Open candidate inbox
          </Link>
        </aside>
      </section>
    </div>
  );
}
