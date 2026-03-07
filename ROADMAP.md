# Rohundo Roadmap

This document outlines the high-level feature phases for Rohundo. Individual tasks are tracked
as [GitHub Issues](https://github.com/jensendp/rohundo/issues). This roadmap describes intent
and order, not specific timelines.

## Phase 1 — Foundation (current)

The core loop: sign up, create a journey, log time, see progress.

- [ ] Authentication (email/password sign up, login, logout)
- [ ] User profile (username, bio, avatar)
- [ ] Journey management (create, view, edit, delete)
- [ ] Time entry logging (log a session against a journey)
- [ ] Progress dashboard (total hours, progress toward 100, recent entries)

## Phase 2 — Social

Making journeys shareable and building community.

- [ ] Public journey profiles
- [ ] Follow / unfollow users
- [ ] Activity feed (see updates from people you follow)
- [ ] Journey discovery (browse public journeys by discipline)
- [ ] Milestone celebrations (10h, 25h, 50h, 100h)

## Phase 3 — Polish & Growth

Rounding out the experience.

- [ ] OAuth login (GitHub, Google)
- [ ] Email notifications (milestone reached, new follower)
- [ ] Rich time entry notes (markdown support)
- [ ] Journey stats and visualizations (streak, pace, best sessions)
- [ ] Embeddable progress badge (share on GitHub, personal site)

## Phase 4 — Mobile

Bringing Rohundo to mobile using the same API.

- [ ] React Native / Expo app
- [ ] Quick-log widget (log a session in seconds)
- [ ] Push notifications for milestones

## Phase 5 — Self-Hosting & Ops

Making self-hosting first-class.

- [ ] Full Docker Compose self-hosting guide
- [ ] One-click Railway / Render deploy button
- [ ] Admin panel (user management, basic analytics)
- [ ] Automated backups documentation

---

Items within a phase are roughly ordered by dependency, not strict priority. Phase boundaries
may shift as we learn what users actually need.
