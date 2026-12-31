# Project memory

## Product intent & audience

- SargCRM: internal workforce/CRM web app for Sarg Softech with attendance (check-in/out, WFO/WFH), leave management, projects/tasks, dashboard stats, and team chat/messaging (WebSocket).
- Five roles with distinct permissions: ADMIN, HR, PROJECT_MANAGER, TEAM_LEADER, EMPLOYEE. Role-based sidebar, dashboard content, page access, and API authorization.

## Brand personality & voice

- Professional, internal-tooling tone; honest, verified reporting style expected (never claim unverified fixes; results recorded in PROGRESS.md).

## Visual design & UX direction

- Light theme with white cards/contrast on accent colors; the chat panel previously had a forced dark "chocolate" scheme that broke readability — removed in favor of the light theme (user's original complaint, kept despite a contradictory instruction to apply chocolate theme consistently).
- Chat: auto-scroll to newest message, empty-state message, emoji picker/attachment buttons in standard theme.
- WFO/WFH selection: two click-to-select cards/buttons (OFFICE/HOME) with building/home icons, hover effects, clear selected state; immediate selection, feeds existing check-in API.
- Tables/lists: row hover highlighting, active-row states, clickable stat cards with hover lift.
- Mobile: sidebar with hamburger open, close button/backdrop/menu-item close, body scroll lock; floating Messages button hidden on Messages page and respects safe-area insets.
- Stat cards: Total/Present/Absent clickable to open filtered views; status colors for On Leave, Present, Absent, Pending, Approved.
- Branding: title "SargCRM · Sarg Softech", Sarg logo favicon, custom Open Graph preview (Bolt share image removed).

## Decisions, constraints & rationale

- Frontend verified via typecheck, ESLint, and production build before declaring fixes; all results logged in PROGRESS.md.
- Data integrity rules: never show fake statistics; hide empty Team Status sections for roles without applicable data; employees on approved leave/holidays/pre-cutoff not counted as Absent.
- Update patterns: independent dashboard card refresh, no scroll reset on project/task updates, preserve filters/tabs/pagination/scroll, prevent stale API responses overwriting newer data; avoid duplicate API calls, use caching/invalidation, request cancellation, race-condition handling.
- Security: rate limiting must use real client IP behind Nginx (don't trust arbitrary X-Forwarded-For); refresh cookies Secure in production HTTPS, environment-specific for local HTTP; keep HttpOnly/SameSite correct.
- Deployment: Docker + Nginx production configs needed (reverse proxy, WebSocket upgrades, SPA fallback, health checks, no exposed DB ports); separate dev/prod env vars (VITE_API_URL), no hardcoded IPs/secrets.
- Backend environment constraint: this environment lacks MySQL and Java/Maven toolchain, so backend changes (absent calc fix, 18 failing test setups from shared test schema conflicts, rate limiting, cookie config, chat pagination) remain unverified/undone. Tests need isolated databases/containers; never run destructive integration tests against production data.
- Pending: Team Leader role testing, five-role permission verification, chat history server-side pagination (load recent first, older on upward scroll), final QA report.

## Open questions & assumptions

- Theme contradiction unresolved: prompt asked for consistent chocolate theme while user complained chat was unreadable with it — light theme kept; confirm which direction is final.
- Whether backend work should resume where MySQL/Maven are available (next steps: absent calculation fix, test isolation).
- "On project today" stat card uses existing data only; confirm data source is sufficient.
- Attendance cutoff rules, weekend/working-day configuration, and period filtering for dashboard feed ("Today" label mismatch) still need backend verification.