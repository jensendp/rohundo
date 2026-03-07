# apps/web — AI Contribution Guide

This is the Next.js 15 web application for Rohundo. Read the root `CLAUDE.md` first, then this file. Rules here are specific to `apps/web`.

## App Structure

```
apps/web/src/
├── app/                  # Next.js App Router — routes and layouts
│   ├── (auth)/           # Route group: auth pages (login, register)
│   ├── (app)/            # Route group: authenticated app pages
│   ├── api/              # API routes (Auth.js, webhooks)
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Landing page (public)
├── components/
│   ├── ui/               # Generic, reusable UI primitives (buttons, inputs, etc.)
│   └── <feature>/        # Feature-specific components (journey/, profile/, etc.)
├── lib/
│   ├── auth.ts           # Auth.js configuration
│   └── utils.ts          # Shared utility functions
└── middleware.ts          # Route protection (auth guards)
```

Add new route groups as features grow. Do not dump everything into the root of `app/`.

## Server vs Client Components

Next.js App Router defaults to **Server Components**. This is the right default — prefer it.

**Use Server Components (default) when:**

- Fetching data from the database
- Accessing environment variables
- Rendering static or mostly static content
- The component does not need user interaction

**Add `'use client'` only when:**

- Using React hooks (`useState`, `useEffect`, `useRef`, etc.)
- Using browser APIs (`window`, `document`, etc.)
- Handling user events directly (onClick, onChange on interactive elements)
- Using client-side-only libraries

Push `'use client'` as far down the component tree as possible. A page should almost never be a client component — instead, extract only the interactive part into a client component and keep the page server-rendered.

**Never** fetch data in a client component using `useEffect`. Use server components for data fetching, and pass data down as props, or use React Server Actions.

## Data Fetching

- Fetch data in Server Components directly using `async/await`.
- Use React Server Actions for mutations (form submissions, button actions).
- Do not create client-side API routes for data that can be fetched server-side.
- All database access goes through `@rohundo/db`. Import `prisma` from there.

```typescript
// Correct — server component data fetching
import { prisma } from '@rohundo/db'

export default async function JourneyPage({ params }: { params: { id: string } }) {
  const journey = await prisma.journey.findUnique({ where: { id: params.id } })
  // ...
}
```

## Server Actions

Use Server Actions for all mutations. Place them in `actions.ts` files colocated with the feature.

```typescript
// app/(app)/journeys/actions.ts
'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@rohundo/db'

export async function createJourney(data: CreateJourneyInput) {
  const session = await auth()
  if (!session?.user?.id) throw new Error('Unauthorized')
  // ...
}
```

Always validate the session inside every Server Action. Never assume the caller is authenticated.

## Authentication

- Auth.js is configured in `src/lib/auth.ts`.
- Use the `auth()` helper to get the current session in server components and server actions.
- Route protection is handled in `src/middleware.ts` using Auth.js middleware.
- Never put auth checks in client components. Auth on the server, always.

Protected routes live in the `(app)` route group. The middleware protects this group. Public routes live in the root of `app/` or the `(auth)` group.

## Components

### UI Primitives (`components/ui/`)

Generic, unstyled-ish components: `Button`, `Input`, `Card`, `Badge`, etc. These have no knowledge of Rohundo business logic. They accept standard HTML attributes and are fully reusable.

### Feature Components (`components/<feature>/`)

Components that know about Rohundo domain concepts. Examples: `JourneyCard`, `TimeEntryForm`, `UserAvatar`. These may call server actions or receive domain data as props.

### Rules

- One component per file.
- File name matches the component name, in `kebab-case`: `journey-card.tsx` exports `JourneyCard`.
- Props interfaces are defined in the same file as the component, not in a separate types file.
- Do not use default exports in `components/ui/`. Use named exports.

## Forms

Use native HTML forms with Server Actions. Progressively enhance with client state only when necessary.

```typescript
// Preferred: native form with server action
<form action={createJourney}>
  <input name="title" type="text" required />
  <button type="submit">Create</button>
</form>
```

Use `useFormState` and `useFormStatus` from `react-dom` for loading/error states when needed.

## Styling

- Tailwind CSS only. No inline styles. No CSS modules.
- Use the `cn()` utility (from `@/lib/utils`) to conditionally merge class names.
- Use the `brand-*` color palette defined in `tailwind.config.ts` for Rohundo-specific colors.
- Design for mobile-first. Use responsive prefixes (`sm:`, `md:`, `lg:`) to scale up.
- Ensure adequate color contrast for accessibility (WCAG AA minimum).

## Error Handling

- Use Next.js `error.tsx` files for route-level error boundaries.
- Use Next.js `not-found.tsx` for 404 states.
- Server Actions should return structured results, not throw to the client:

```typescript
type ActionResult = { success: true; data: Journey } | { success: false; error: string }
```

- Never expose raw database errors or stack traces to the client.

## Environment Variables

- All env vars must be defined in `.env.example` with a description and example value.
- Server-only vars: no prefix. Example: `DATABASE_URL`, `AUTH_SECRET`.
- Public vars (exposed to client): prefix with `NEXT_PUBLIC_`. Use sparingly.
- Never commit `.env.local` or any file with real credentials.
- Access env vars at the top of the file where they're used, not inline.
