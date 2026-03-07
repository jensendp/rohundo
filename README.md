# Rohundo

**Track your 100-hour mastery journey.**

Rohundo is an open-source platform built around the Rule of 100 — the idea that 100 hours of
concentrated, intentional work in any discipline will take you further than 95% of people who
dabble. Track your progress, share your journey, and find others on the same path.

---

## Features

- Track time sessions across any discipline or goal
- Visualize your progress toward 100 hours
- Share your journey publicly or keep it private
- Follow others and stay motivated together
- Self-hostable — run it yourself with Docker

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org) (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL via [Prisma](https://prisma.io)
- **Auth**: [Auth.js](https://authjs.dev)
- **Monorepo**: [Turborepo](https://turbo.build)

## Self-Hosting

### Prerequisites

- Docker and Docker Compose
- A PostgreSQL database (or use the included Compose file)

### Quick Start

```bash
git clone https://github.com/jensendp/rohundo.git
cd rohundo
cp apps/web/.env.example apps/web/.env.local
# Fill in your environment variables
docker-compose up
```

The app will be available at `http://localhost:3000`.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the full local development setup.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and our
[Code of Conduct](./CODE_OF_CONDUCT.md) before submitting a pull request.

Good first issues are labeled [`good first issue`](https://github.com/jensendp/rohundo/issues?q=label%3A%22good+first+issue%22).

## License

Rohundo is licensed under the [GNU Affero General Public License v3.0](./LICENSE).

This means you are free to self-host and modify Rohundo, but if you run it as a network service
you must make your source code available under the same license.

A hosted version is available at [rohundo.com](https://rohundo.com) for those who prefer not to
self-host.
