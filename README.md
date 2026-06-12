# FounderFit Ideas

FounderFit is a local-first startup idea intelligence workspace. It collects
market signals, evaluates them against your founder profile, and turns the
strongest opportunities into structured ideas you can confidently validate.

The project is designed for solo founders and small teams who want a focused
decision system instead of another endless feed of startup ideas.

## What FounderFit Does

FounderFit helps you move from raw market signals to a practical shortlist:

1. Import current discussions from Hacker News or add a candidate manually.
2. Rank each candidate against your skills, audiences, business preferences,
   budget, and MVP constraints.
3. Filter out weak or unrelated signals.
4. Promote the strongest candidates into complete opportunity briefs.
5. Review the score, evidence, assumptions, risks, and suggested MVP scope.

The core analysis is deterministic and works locally without an AI API key.

## Features

- **Founder profile** with skills, preferred audiences, business models, budget,
  and maximum MVP timeline
- **Hacker News source sync** through the public Algolia API
- **Manual candidate capture** for ideas found elsewhere
- **Candidate inbox** ranked by source relevance and founder fit
- **Batch analysis** that promotes the best diverse opportunities
- **Seven-dimension scoring** with human-readable reasoning
- **Source evidence** preserved on every generated idea
- **Idea detail pages** with risks, assumptions, alternatives, and MVP scope
- **Local SQLite database** managed through Prisma
- **Responsive private workspace UI**

## Scoring Model

Each promoted idea receives a score from 0 to 100 across seven dimensions:

| Dimension         | What it measures                                                |
| ----------------- | --------------------------------------------------------------- |
| Founder fit       | Alignment with your skills, industries, and preferences         |
| Pain intensity    | Strength and urgency of the customer problem                    |
| Monetization      | Presence of a clear buyer and recurring value                   |
| Build feasibility | Compatibility with your time, budget, and technical constraints |
| Distribution      | How directly the target audience can be reached                 |
| Competition gap   | Evidence of weak, manual, or missing alternatives               |
| Trend momentum    | Source engagement and relevant technology signals               |

The weights are stored in the founder profile and can be adjusted in the
database as the decision model evolves.

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Prisma 6
- SQLite
- Tailwind CSS 4
- Zod
- Node.js test runner with `tsx`

FounderFit intentionally keeps its V1 architecture simple:

- no Docker requirement
- no Redis or background queues
- no separate API or worker service
- no required external AI provider
- synchronous server workflows through Next.js Route Handlers

## Getting Started

### Prerequisites

- Node.js 20 or newer
- pnpm

### Installation

```bash
git clone <repository-url>
cd founder_fit

cp .env.example .env
pnpm install
pnpm db:push
pnpm db:seed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

The seed command creates an initial founder profile, source configuration, and
example idea so the workspace is useful immediately.

## Environment Variables

| Variable             | Required | Description                                           |
| -------------------- | -------- | ----------------------------------------------------- |
| `NODE_ENV`           | No       | Runtime environment; defaults to `development`        |
| `DATABASE_URL`       | No       | Prisma SQLite connection; defaults to `file:./dev.db` |
| `SYNC_DEFAULT_LIMIT` | No       | Maximum candidates imported per Hacker News sync      |
| `OPENAI_API_KEY`     | No       | Reserved for future optional AI enrichment            |
| `OPENAI_MODEL`       | No       | Reserved model name for optional AI enrichment        |

The application works without `OPENAI_API_KEY`.

## Using the Workspace

### 1. Personalize Your Profile

Open **Founder profile** and define:

- your technical and operating skills
- your strongest capabilities
- preferred customers and business models
- maximum MVP timeline
- monthly build budget

These values influence every opportunity score.

### 2. Collect Market Signals

Open **Sources** and either:

- sync Hacker News for recent product and workflow discussions, or
- manually add a problem, observation, or opportunity

Candidates remain linked to their original source.

### 3. Analyze the Best Candidates

The inbox ranks candidates before promotion. Select **Analyze best candidates**
to turn the strongest diverse signals into structured ideas. Low-signal items
remain in the inbox instead of polluting the idea library.

### 4. Review the Shortlist

Open **Ideas** to compare opportunities by score. Each detail page includes:

- the target customer and problem
- proposed product direction
- scoring rationale
- original source evidence
- existing alternatives
- MVP features
- risks and assumptions

## Project Structure

```text
app/
  (app)/                 Workspace pages
  api/                   Route Handlers for sources, profile, and analysis
components/              Interactive UI components
lib/
  ideas/                 Candidate analysis and idea promotion
  sources/               Hacker News import and normalization
prisma/
  schema.prisma          Application data model
  seed.ts                Initial workspace data
tests/                   Focused scoring and source tests
```

## API Routes

| Method          | Route                          | Purpose                                 |
| --------------- | ------------------------------ | --------------------------------------- |
| `GET`           | `/api/health`                  | Application and database health         |
| `GET` / `PATCH` | `/api/profile`                 | Read or update the founder profile      |
| `GET`           | `/api/sources`                 | Read source status and recent sync runs |
| `POST`          | `/api/sources/hn_algolia/sync` | Import Hacker News candidates           |
| `POST`          | `/api/candidates/manual`       | Add a candidate manually                |
| `POST`          | `/api/candidates/analyze`      | Promote the strongest candidates        |

## Development Commands

```bash
pnpm dev          # Start the development server
pnpm build        # Create a production build
pnpm start        # Run the production server
pnpm lint         # Run ESLint
pnpm test         # Run the test suite
pnpm format       # Format the repository
pnpm db:push      # Apply the Prisma schema locally
pnpm db:migrate   # Create and apply a development migration
pnpm db:seed      # Seed the local workspace
pnpm db:studio    # Open Prisma Studio
```

Before submitting changes, run:

```bash
pnpm test
pnpm lint
pnpm build
```

## Data and Privacy

FounderFit is local-first. Your founder profile, imported candidates, scores,
and generated ideas are stored in the local SQLite database configured by
`DATABASE_URL`.

The database and environment files are ignored by Git. Review source content
before sharing database exports, since imported candidates may contain text
from third-party discussions.

## Current Scope

FounderFit is an intentionally focused V1. It currently supports one automated
source, one local workspace, deterministic candidate analysis, and synchronous
processing. This keeps the product easy to run, inspect, and extend while the
idea-selection workflow is validated.
