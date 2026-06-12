import { ExternalLink, Inbox, RadioTower } from "lucide-react";

import {
  AnalyzeCandidatesButton,
  ManualCandidateForm,
  SyncHackerNewsButton,
} from "@/components/source-actions";
import { db } from "@/lib/db";
import { analyzeCandidate } from "@/lib/ideas/candidate-analysis";

function formatDate(value: Date | null): string {
  return value
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(value)
    : "Never";
}

export default async function SourcesPage() {
  const [source, latestRun, candidates, profile] = await Promise.all([
    db.source.findUnique({
      where: { key: "hn_algolia" },
      include: { _count: { select: { rawItems: true } } },
    }),
    db.sourceSyncRun.findFirst({
      where: { source: { key: "hn_algolia" } },
      orderBy: { startedAt: "desc" },
    }),
    db.rawSourceItem.findMany({
      where: { evidence: null },
      include: { source: { select: { name: true } } },
      orderBy: { fetchedAt: "desc" },
      take: 30,
    }),
    db.founderProfile.findFirst(),
  ]);
  const rankedCandidates = candidates
    .map((candidate) => ({
      ...candidate,
      preview: profile ? analyzeCandidate(candidate, profile) : null,
    }))
    .sort(
      (left, right) =>
        (right.preview?.priority ?? 0) - (left.preview?.priority ?? 0),
    );

  return (
    <div className="content-stack">
      <section className="page-intro">
        <div>
          <p className="section-eyebrow">Candidate acquisition</p>
          <h2>Collect focused signals, not an endless feed.</h2>
          <p>
            V1 uses Hacker News for real market signals and manual entry for
            opportunities you discover elsewhere.
          </p>
        </div>
      </section>

      <section className="source-layout">
        <article className="surface-panel source-card">
          <div className="source-card-heading">
            <span className="source-logo">
              <RadioTower size={22} />
            </span>
            <div>
              <p>Hacker News Algolia</p>
              <span>Public startup and workflow discussions</span>
            </div>
            <span
              className={`status-pill status-${source?.status ?? "disabled"}`}
            >
              {source?.status ?? "not ready"}
            </span>
          </div>
          <dl className="source-metrics">
            <div>
              <dt>Total imported</dt>
              <dd>{source?._count.rawItems ?? 0}</dd>
            </div>
            <div>
              <dt>Last sync</dt>
              <dd>{formatDate(source?.lastSyncedAt ?? null)}</dd>
            </div>
            <div>
              <dt>Last new</dt>
              <dd>{latestRun?.newCount ?? 0}</dd>
            </div>
          </dl>
          {source?.lastError ? (
            <p className="inline-error">{source.lastError}</p>
          ) : null}
          <SyncHackerNewsButton />
        </article>

        <article className="surface-panel">
          <div className="panel-title-row">
            <div>
              <p className="section-eyebrow">Fallback input</p>
              <h3>Add a candidate manually</h3>
            </div>
          </div>
          <ManualCandidateForm />
        </article>
      </section>

      <section className="surface-panel">
        <div className="panel-title-row">
          <div>
            <p className="section-eyebrow">Ready for analysis</p>
            <h3>Candidate inbox</h3>
          </div>
          <AnalyzeCandidatesButton candidateCount={rankedCandidates.length} />
        </div>

        {rankedCandidates.length ? (
          <div className="candidate-list">
            {rankedCandidates.map((candidate) => {
              const isExternal = candidate.sourceUrl.startsWith("http");
              return (
                <article className="candidate-row" key={candidate.id}>
                  <div className="candidate-source">
                    <Inbox size={15} />
                    <span>{candidate.source.name}</span>
                    {candidate.preview ? (
                      <strong
                        className={`priority-score priority-${candidate.preview.recommendation}`}
                        title={`Source relevance ${candidate.preview.relevance}/100`}
                      >
                        {candidate.preview.priority}
                      </strong>
                    ) : null}
                  </div>
                  <div className="candidate-content">
                    <h4>{candidate.title}</h4>
                    <p>
                      {candidate.summary ?? candidate.rawText.slice(0, 220)}
                    </p>
                    <span>
                      {candidate.preview?.recommendation ?? "unranked"} ·{" "}
                      {formatDate(candidate.fetchedAt)}
                    </span>
                  </div>
                  {isExternal ? (
                    <a
                      aria-label={`Open source for ${candidate.title}`}
                      className="icon-link"
                      href={candidate.sourceUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <ExternalLink size={16} />
                    </a>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <Inbox size={22} />
            <p>Your candidate inbox is empty.</p>
            <span>Sync Hacker News or add an opportunity manually.</span>
          </div>
        )}
      </section>
    </div>
  );
}
