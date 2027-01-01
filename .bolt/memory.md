# Project memory

## Product intent & audience

- SargCRM: internal workforce/CRM web app for Sarg Softech with attendance (check-in/out, WFO/WFH), leave management, projects/tasks, company feed, users management, dashboard stats, and team chat/messaging (WebSocket).
- Five roles with distinct permissions: ADMIN, HR, PROJECT_MANAGER, TEAM_LEADER, EMPLOYEE. Role-based sidebar, dashboard content, page access, and API authorization.

## Brand personality & voice

- Professional, internal-tooling tone; honest, verified reporting style expected (never claim unverified fixes; results recorded in PROGRESS.md).

## Visual design & UX direction

- Light theme with white cards on accent colors; a forced dark "chocolate" chat scheme was removed for readability (see Open questions).
- Chat: auto-scroll to newest, empty-state message, emoji picker/attachment buttons in standard theme.
- WFO/WFH selection: two click-to-select cards (OFFICE/HOME) with icons, hover, clear selected state; feeds existing check-in API.
- Tables/lists: row hover, active-row states, clickable stat cards with hover lift; status colors for On Leave, Present, Absent, Pending, Approved.
- Mobile: hamburger sidebar with close button/backdrop/menu-item close and scroll lock; floating Messages button hidden on Messages page, respects safe-area insets.
- Branding: title "SargCRM · Sarg Softech", Sarg favicon, custom Open Graph preview.

## Decisions, constraints & rationale

- Verify via typecheck, ESLint, production build before declaring fixes; log results in PROGRESS.md.
- Data integrity: no fake statistics; hide empty Team Status sections for inapplicable roles; employees on approved leave/holidays/pre-cutoff not counted Absent.
- UX patterns established as project standard: debounce search inputs (no full-list spinner per keystroke), preserve list state during refresh; discard stale API responses on rapid state changes (e.g., chat conversation switching race condition); submitting/disabled states on action buttons to prevent double submits (feed publish); confirmation dialogs on destructive actions (feed delete).
- Other update patterns: independent dashboard card refresh, no scroll reset on updates, preserve filters/tabs/pagination/scroll, avoid duplicate API calls, caching/invalidation, request cancellation.
- Security: rate limiting must use real client IP behind Nginx (don't trust arbitrary X-Forwarded-For); refresh cookies Secure in production HTTPS, environment-specific locally; keep HttpOnly/SameSite correct.
- Deployment: Docker + Nginx configs needed (reverse proxy, WebSocket upgrades, SPA fallback, health checks, no exposed DB ports); separate dev/prod env vars (VITE_API_URL), no hardcoded IPs/secrets.
- Backend environment constraint: no MySQL/Java/Maven here, so backend work (absent calc fix, failing tests from shared test schema, rate limiting, cookie config, chat pagination) remains unverified. Tests need isolated databases; never run destructive integration tests against production data.
- Pending: project/tasks and finance/collection pages not yet reviewed; Team Leader role testing; five-role permission verification; server-side chat history pagination (recent first, older on upward scroll); final QA report.

## Open questions & assumptions

- Theme contradiction unresolved: prompt asked for consistent chocolate theme while user complained chat was unreadable with it — light theme kept; confirm final direction.
- Whether backend work should resume where MySQL/Maven are available (absent calculation fix, test isolation).
- "On project today" stat card uses existing data only; confirm data source is sufficient.
- Attendance cutoff rules, weekend/working-day configuration, and dashboard feed period filtering ("Today" label mismatch) need backend verification.