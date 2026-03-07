# packages/db — AI Contribution Guide

This package owns the Prisma schema, database migrations, and the shared Prisma client. Read the root `CLAUDE.md` first, then this file.

## Responsibility

`@rohundo/db` is the single source of truth for:

- The database schema (`prisma/schema.prisma`)
- All database migrations (`prisma/migrations/`)
- The shared, singleton Prisma client (`src/index.ts`)

No other package or app should import `@prisma/client` directly. They must use `@rohundo/db`.

## Schema Conventions

### Models

- Model names: `PascalCase` and singular — `User`, `Journey`, `TimeEntry`, not `users` or `TimeEntries`.
- Field names: `camelCase` — `createdAt`, `userId`, `isPublic`.
- Every model must have:
  - A `String @id @default(cuid())` primary key named `id`
  - `createdAt DateTime @default(now())`
  - `updatedAt DateTime @updatedAt` (on mutable models)

### Relations

- Always define both sides of a relation.
- Use `onDelete: Cascade` when child records should not exist without a parent (e.g., `TimeEntry` without a `Journey`).
- Use `onDelete: SetNull` when the child can survive without the parent (e.g., a post whose author was deleted).

### Indexes

- Add `@@index` for any field used in `WHERE`, `ORDER BY`, or `JOIN` clauses in common queries.
- Foreign keys (`userId`, `journeyId`, etc.) should always be indexed.
- Composite indexes should reflect the actual query patterns, not be added speculatively.

### Optional Fields

- Use `?` (optional) only when the field is genuinely nullable in the domain. Do not make fields optional just to avoid dealing with them at creation time.

## Making Schema Changes

**This is the most critical rule in this file: never modify the schema without a migration.**

The workflow for any schema change:

```bash
# 1. Edit prisma/schema.prisma
# 2. Create a migration (never skip this step)
pnpm --filter @rohundo/db db:migrate
# Prisma will prompt for a migration name — use descriptive kebab-case
# Example: "add-username-to-user" or "add-follow-table"

# 3. Regenerate the client
pnpm --filter @rohundo/db db:generate

# 4. Commit both the schema change AND the migration files together
```

### What NOT to do

- Never use `prisma db push` to apply schema changes. It bypasses migration history and will cause data loss in production.
- Never edit existing migration files. They are immutable historical records.
- Never delete migration files.
- Never rename a column by removing it and adding a new one — this is a destructive migration. Use a multi-step approach: add the new column, backfill data, then drop the old column in a separate migration.

## The Prisma Client

The singleton client is in `src/index.ts`. It prevents multiple Prisma instances in development due to Next.js hot reloading. Do not modify this pattern.

```typescript
import { prisma } from '@rohundo/db'

// Use it directly — no need to instantiate
const user = await prisma.user.findUnique({ where: { id } })
```

## Query Guidelines

- Always select only the fields you need using `select` or `include`. Avoid fetching entire rows when only a few fields are needed.
- Use `findUnique` when querying by a unique field. Use `findFirst` only when `findUnique` is not applicable.
- Paginate all list queries. Never return unbounded lists to the client.
- Use Prisma transactions (`prisma.$transaction`) when multiple writes must succeed or fail together.
- Do not write raw SQL (`prisma.$queryRaw`) unless Prisma's query builder cannot express the query. If you must use raw SQL, document why.

## Adding New Models

Before adding a new model, confirm:

1. The model represents a distinct domain concept, not just a computed value.
2. All required relations are defined with correct `onDelete` behavior.
3. The model has appropriate indexes for its expected query patterns.
4. A migration has been created and tested locally.

## Local Development

```bash
docker-compose up -d              # Start local PostgreSQL
pnpm --filter @rohundo/db db:migrate   # Apply pending migrations
pnpm --filter @rohundo/db db:studio    # Open Prisma Studio to inspect data
```
