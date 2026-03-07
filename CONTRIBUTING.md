# Contributing to Rohundo

Thank you for your interest in contributing! This document covers how to get the project running
locally and how to submit changes.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Submitting Changes](#submitting-changes)
- [Coding Standards](#coding-standards)

## Code of Conduct

Please read our [Code of Conduct](./CODE_OF_CONDUCT.md) before contributing. We expect all
contributors to follow it.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) >= 20
- [pnpm](https://pnpm.io) >= 9
- [PostgreSQL](https://postgresql.org) >= 15 (or use the Docker Compose setup)
- [Docker](https://docker.com) (optional, recommended for local database)

### Local Setup

1. Fork and clone the repository:

```bash
git clone https://github.com/<your-username>/rohundo.git
cd rohundo
```

2. Install dependencies:

```bash
pnpm install
```

3. Copy the environment file and fill in your values:

```bash
cp apps/web/.env.example apps/web/.env.local
```

4. Start the local database:

```bash
docker-compose up -d
```

5. Run database migrations:

```bash
pnpm --filter @rohundo/db db:migrate
```

6. Start the development server:

```bash
pnpm dev
```

The app will be available at `http://localhost:3000`.

## Development Workflow

- `main` — stable, production-ready code
- `dev` — integration branch, all PRs target this branch
- `feature/*` — new features
- `fix/*` — bug fixes
- `chore/*` — maintenance tasks

Always branch off `dev`, not `main`.

```bash
git checkout dev
git pull
git checkout -b feature/my-feature
```

## Submitting Changes

1. Make your changes with clear, focused commits using [Conventional Commits](https://www.conventionalcommits.org):
   - `feat: add journey sharing`
   - `fix: correct hour calculation`
   - `docs: update setup guide`
   - `chore: bump dependencies`

2. Ensure your code passes all checks:

```bash
pnpm lint
pnpm typecheck
```

3. Push your branch and open a pull request against `dev`.

4. Fill in the PR template and wait for a review.

## Coding Standards

- TypeScript everywhere — no `any` unless absolutely necessary
- Prettier for formatting — run `pnpm format` before committing
- ESLint for linting — run `pnpm lint` to check
- Keep components small and focused
- Write accessible HTML (semantic elements, ARIA where needed)
