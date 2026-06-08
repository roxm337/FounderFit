# FounderFit Ideas

A local-first startup-idea intelligence platform built as one Next.js
application.

V1 deliberately avoids distributed infrastructure:

- no Docker requirement
- no Redis or background queues
- no separate API or worker services
- SQLite for local persistence
- synchronous server-side workflows through Next.js route handlers

## Run locally

```bash
cp .env.example .env
pnpm install
pnpm db:push
pnpm dev
```

Open http://localhost:3000. The health endpoint is available at
http://localhost:3000/api/health.
# FounderFit
