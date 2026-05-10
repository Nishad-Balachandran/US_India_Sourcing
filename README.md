# HUHU.ai Monorepo Setup

This workspace is now scaffolded for the recommended stack:

- Frontend: Next.js + TypeScript + Tailwind (`apps/web`)
- Backend: NestJS + Fastify (`apps/api`)
- Database: PostgreSQL + Prisma (`apps/api/prisma/schema.prisma`)
- Queue: BullMQ + Redis (`apps/api/src/modules/queues`)
- AI Agents: LangGraph/OpenAI Agents SDK integration point (`apps/api/src/modules/agents`)
- Search: OpenSearch-ready infrastructure (`infra/docker/docker-compose.yml`)
- Storage: S3-compatible placeholders via env settings (`.env.example`)
- Auth: B2B tenant/API key scaffold (`apps/api/src/modules/auth`)
- Payments: Stripe/PayPal/Escrow integration scaffold (`apps/api/src/modules/payments`)
- Infra: Docker, Kubernetes, Terraform (`infra/`)

## Monorepo Layout

- `apps/web`: Next.js dashboard shell and landing UI
- `apps/api`: NestJS API scaffold with health/auth/payments/agents endpoints
- `packages/types`: shared TypeScript domain types
- `packages/config`: shared config constants
- `infra/docker`: local dependencies (Postgres, Redis, OpenSearch, MinIO)
- `infra/k8s`: Kubernetes manifests scaffold
- `infra/terraform`: Terraform starter

## Quick Start

1. Copy env values:

```bash
cp .env.example .env
```

2. Install dependencies:

```bash
npm install
```

3. Start infra dependencies:

```bash
npm run docker:up
```

4. Generate Prisma client and run migration:

```bash
npm run prisma:generate
npm run prisma:migrate
```

5. Run backend and frontend in separate terminals:

```bash
npm run dev:api
npm run dev:web
```

6. Optional: run dedicated Redis worker for async workflows:

```bash
npm --workspace @huhu/api run start:dev:worker
```

## API Surface Added (NestJS)

- `POST /api/v1/tenants/register`
- `GET /api/v1/tenants/me`
- `POST /api/v1/tenants/keys/generate`
- `POST /api/v1/workflow/end-to-end`
- `POST /api/v1/workflow/end-to-end/async`
- `GET /api/v1/workflow/runs`
- `GET /api/v1/workflow/runs/:runId`
- `GET /api/v1/workflow/dead-letter-queue`
- `POST /api/v1/agents/sourcing-copilot`
- `POST /api/v1/agents/supplier-discovery`
- `GET /api/v1/suppliers/search?q=organic&limit=10`

Async execution modes:

- `WORKFLOW_EXECUTOR=local`: in-process async retries
- `WORKFLOW_EXECUTOR=redis`: BullMQ queue + worker process

Supplier search modes:

- Default fallback: in-memory supplier search/ranking
- `WORKFLOW_SEARCH_MODE=opensearch`: query OpenSearch index `suppliers`

## Current Environment Note

This machine currently blocks npm registry package downloads (HTTP 403), so install/build steps cannot be fully executed here.
Once registry access is allowed, the commands above will bring up the full stack.
