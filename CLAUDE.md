# Rohundo — AI Contribution Guide

This file defines the standards, conventions, and rules that all contributors — human and AI — must follow when working on Rohundo. Read it completely before making any changes.

## What is Rohundo?

Rohundo is an open-source platform built around the Rule of 100: 100 hours of concentrated, intentional work in any discipline will take you further than 95% of people who dabble. Users track time sessions toward a 100-hour goal, share their journeys publicly, and find others on the same path.

The hosted version lives at rohundo.com. Anyone can self-host using Docker Compose.

## Monorepo Structure

```
rohundo/
├── apps/
│   └── web/          # Next.js 15 web application (@rohundo/web)
├── packages/
│   └── db/           # Prisma client + schema, shared across apps (@rohundo/db)
├── .github/          # CI workflows, issue templates, PR template
├── docker-compose.yml
├── turbo.json
└── pnpm-workspace.yaml
```

The `apps/` directory contains deployable applications. The `packages/` directory contains shared code consumed by apps. Never put application-specific logic in packages.

## Tech Stack

| Layer           | Choice                  | Notes                                                       |
| --------------- | ----------------------- | ----------------------------------------------------------- |
| Framework       | Next.js 15 (App Router) | No Pages Router. App Router only.                           |
| Language        | TypeScript (strict)     | No `any`. No `@ts-ignore`. Fix types properly.              |
| Styling         | Tailwind CSS            | No CSS modules, no styled-components. Tailwind only.        |
| Database        | PostgreSQL via Prisma   | All DB access goes through `@rohundo/db`.                   |
| Auth            | Auth.js (NextAuth v5)   | Email/password now, OAuth later.                            |
| Package manager | pnpm                    | Never use npm or yarn in this repo.                         |
| Monorepo        | Turborepo               | Use turbo tasks, not raw scripts, for build/lint/typecheck. |

## Development Commands

Run from the repo root unless noted otherwise.

```bash
pnpm dev              # Start all apps in dev mode
pnpm build            # Build all apps and packages
pnpm lint             # Lint all packages
pnpm typecheck        # Type-check all packages
pnpm format           # Format all files with Prettier
pnpm format:check     # Check formatting without writing

# Database (run from packages/db or use filter)
pnpm --filter @rohundo/db db:migrate    # Run migrations (dev)
pnpm --filter @rohundo/db db:generate   # Regenerate Prisma client
pnpm --filter @rohundo/db db:studio     # Open Prisma Studio

# Docker (local database)
docker-compose up -d   # Start PostgreSQL locally
docker-compose down    # Stop PostgreSQL
```

Always run `pnpm lint`, `pnpm typecheck`, and `pnpm test` before considering any change complete. CI will enforce this, but catching it locally is faster.

## Code Conventions

### TypeScript

- Strict mode is on. All types must be explicit where inference is insufficient.
- No `any`. If you need an escape hatch, use `unknown` and narrow the type.
- No `@ts-ignore` or `@ts-expect-error` without a comment explaining why.
- Prefer `type` over `interface` for object shapes unless you need declaration merging.
- Export types from the file they are defined in. Do not create barrel `types.ts` files unless there is a clear shared need.

### General

- No unused variables or imports. TypeScript's `noUnusedLocals` will catch these.
- Prefer `const` over `let`. Never use `var`.
- Prefer early returns over deeply nested conditionals.
- Keep functions small and single-purpose. If a function does two things, split it.
- Do not add comments that restate what the code already says. Only comment on non-obvious intent or business logic.
- Do not add `console.log` to committed code. Use proper error handling.

### Naming

- Files and directories: `kebab-case`
- React components: `PascalCase`
- Functions and variables: `camelCase`
- Constants: `SCREAMING_SNAKE_CASE` only for true module-level constants
- Prisma models: `PascalCase` (enforced by schema)
- Database columns: `camelCase` in Prisma, mapped to `snake_case` in DB where Prisma handles it automatically

### Imports

- Use the `@/*` alias for imports within `apps/web/src/`. Example: `import { Button } from '@/components/ui/button'`
- Use the package name for cross-package imports. Example: `import { prisma } from '@rohundo/db'`
- Group imports: external packages first, then internal (`@rohundo/*`), then local (`@/*`), separated by blank lines.

## Testing

Tests are a first-class requirement, not an afterthought. Every PR that adds or modifies behaviour must include tests. Open source contributors rely on the test suite to understand expected behaviour and to know when they've broken something.

### Framework

| Tool                            | Purpose                                |
| ------------------------------- | -------------------------------------- |
| **Vitest**                      | Unit and integration test runner       |
| **React Testing Library**       | Component tests for client components  |
| **@testing-library/user-event** | Simulating real user interactions      |
| **Playwright**                  | End-to-end tests (critical user flows) |

### Commands

```bash
pnpm test           # Run all tests once
pnpm test:watch     # Run tests in watch mode
pnpm test:e2e       # Run Playwright E2E tests
```

### What to Test

**Always test:**

- Server actions — all success and error paths
- Pure utility functions — every branch
- Client components — render output, user interactions, error states
- Critical user flows E2E — register, login, core feature interactions

**You do not need to test:**

- Next.js framework behaviour (routing, middleware internals)
- Third-party library internals
- Trivial pass-through wrappers with no logic

### Test File Location

Co-locate tests with the code they test:

```
src/app/(auth)/login/
├── actions.ts
├── actions.test.ts   ← tests for the server action logic
└── page.tsx

src/lib/
├── utils.ts
└── utils.test.ts
```

E2E tests live in `e2e/` at the app root.

### Test Naming

```typescript
describe('register action', () => {
  it('returns an error when email already exists', async () => { ... })
  it('creates a user and signs in when credentials are valid', async () => { ... })
})
```

Use plain English. A failing test name should read like a bug report.

### Mocking

- Mock `@rohundo/db` (Prisma) in unit tests — never hit a real database in unit tests.
- Mock `next-auth` `signIn`/`signOut` where needed.
- Use `vi.mock()` at the top of the test file.
- Reset mocks between tests with `vi.clearAllMocks()` in `beforeEach`.

### Coverage

Aim for meaningful coverage, not a coverage percentage. A well-named test that covers a real failure mode is worth more than ten tests that cover lines without asserting anything useful.

## Git Conventions

### Branches

- `main` — stable, production-ready. Never commit directly to `main`.
- `dev` — integration branch. All PRs target `dev`, not `main`.
- `feature/<short-description>` — new features
- `fix/<short-description>` — bug fixes
- `chore/<short-description>` — maintenance, dependency updates, config
- `docs/<short-description>` — documentation only

Always branch from `dev`:

```bash
git checkout dev && git pull && git checkout -b feature/my-feature
```

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org):

```
<type>: <short description in imperative mood>

[optional body explaining why, not what]
```

Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `style`

Examples:

- `feat: add time entry logging to journey page`
- `fix: correct total hours calculation when entries span midnight`
- `chore: upgrade prisma to 6.2.0`
- `docs: add self-hosting guide to README`

Do not use past tense. "add" not "added". "fix" not "fixed".

## AI Agent Rules

These rules apply to all AI agents (Claude Code, Copilot, etc.) contributing to this project.

### You MUST

- Read and follow this file and any CLAUDE.md in subdirectories before making changes.
- Run the full CI gate before opening a PR — all four commands must pass with no errors:
  ```bash
  pnpm lint && pnpm typecheck && pnpm test && pnpm format:check
  ```
- Write tests for every server action, utility function, and non-trivial client component.
- Ensure all existing tests pass before opening a PR.
- Keep changes focused. One PR = one logical change.
- Write the minimum code needed to accomplish the task. No gold-plating.
- Follow the existing patterns in the codebase. Match the style of surrounding code.
- Use `@rohundo/db` for all database access. Never import Prisma directly in `apps/web`.

### You MUST NOT

- Push directly to `main` or `dev`. All changes go through a PR.
- Modify the Prisma schema without creating a migration (`pnpm db:migrate`).
- Delete or rename database columns without a migration strategy.
- Commit `.env` files or any file containing secrets or credentials.
- Add new dependencies without clear justification. Prefer using what is already installed.
- Add `console.log`, debug code, or commented-out code in commits.
- Use `db push` instead of `db migrate` — `db push` bypasses migration history.
- Refactor code that is not related to the current task, even if it looks messy.
- Make assumptions about user intent on ambiguous tasks — ask for clarification.

### Database Changes

Any change to `packages/db/prisma/schema.prisma` requires:

1. A corresponding migration: `pnpm --filter @rohundo/db db:migrate`
2. A regenerated client: `pnpm --filter @rohundo/db db:generate`
3. Both files committed together in the same commit.

Never modify existing migration files. Create new ones.

### Adding Dependencies

Before adding a new package, ask:

1. Is this functionality already available in an installed package?
2. Is this package actively maintained and well-adopted?
3. Does this package have a permissive license compatible with AGPL v3?

If yes to all three, proceed. If unsure, flag it for human review.

## Security

- Rohundo is licensed under AGPL v3. Any dependency must be license-compatible.
- Never store secrets in code. Use environment variables.
- Never expose raw database errors to the client. Catch and sanitize.
- All user input must be validated server-side. Client-side validation is UI only.
- Auth checks belong in server components or middleware, not client components.
- Never trust data from the client. Always re-validate on the server.

## Project Philosophy

Rohundo is built to last, not to be clever. When choosing between a simple solution and a sophisticated one, choose the simple one. Complexity is a cost that compounds. The codebase should be readable by a competent developer who has never seen it before, without needing to ask questions.
