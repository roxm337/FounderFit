import { ArrowUpRight, Lightbulb } from "lucide-react";
import Link from "next/link";

import { db } from "@/lib/db";

export default async function IdeasPage() {
  const ideas = await db.idea.findMany({
    include: { score: true },
    orderBy: { score: { total: "desc" } },
  });

  return (
    <div className="content-stack">
      <section className="page-intro">
        <div>
          <p className="section-eyebrow">Ranked opportunity library</p>
          <h2>Ideas with enough context to make a decision.</h2>
          <p>
            This list contains structured ideas that have moved beyond raw
            source material and received a founder-fit score.
          </p>
        </div>
      </section>

      <section className="surface-panel">
        <div className="panel-title-row">
          <div>
            <p className="section-eyebrow">Analyzed ideas</p>
            <h3>{ideas.length} opportunities</h3>
          </div>
        </div>

        {ideas.length ? (
          <div className="ideas-table">
            <div className="ideas-table-head">
              <span>Idea</span>
              <span>Category</span>
              <span>Recommendation</span>
              <span>Score</span>
            </div>
            {ideas.map((idea) => (
              <article className="ideas-table-row" key={idea.id}>
                <div>
                  <h4>
                    <Link href={`/ideas/${idea.slug}`}>{idea.title}</Link>
                  </h4>
                  <p>{idea.oneLinePitch}</p>
                </div>
                <span>{idea.category}</span>
                <span
                  className={`recommendation recommendation-${idea.recommendation ?? "watch"}`}
                >
                  {idea.recommendation ?? "unrated"}
                </span>
                <strong>{idea.score?.total ?? "—"}</strong>
                <Link
                  aria-label={`Open ${idea.title}`}
                  className="row-arrow-link"
                  href={`/ideas/${idea.slug}`}
                >
                  <ArrowUpRight className="row-arrow" size={16} />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state large-empty">
            <Lightbulb size={26} />
            <p>No analyzed ideas yet.</p>
            <span>Open Sources to import your first candidate.</span>
          </div>
        )}
      </section>
    </div>
  );
}
