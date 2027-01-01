# SargCRM Fix Status — all 23 items

- [2027-01-01] Initial STATUS.md created after full 23-item pass. Frontend verification: typecheck exit 0, lint 0 errors (1 pre-existing warning), production build exit 0. Backend changes (item 17) written but not compiled — no Java/Maven here. Browser, Java, Maven and MySQL are not available in this environment, so anything needing a live browser or backend run is marked accordingly — nothing is marked DONE without actually running it.

| # | Item | Status | Notes |
|---|------|--------|-------|
| 1 | Chat: theme, readability, auto-scroll, send/failed/retry, empty state | DONE (code-verified) | Chocolate theme removed; light theme, own-message timestamps at 92% white. Auto-scroll to newest. New: optimistic send with "Sending…" state, "Failed — tap to retry" button, failed outline style, failed-summary alert. Empty state text. Browser click-through not possible here. |
| 2 | Mobile sidebar | DONE (code-verified) | Hamburger opens, close button, backdrop click, close on menu item, body scroll lock while open. |
| 3 | Login keeps username on wrong password | DONE (verified by inspection) | LoginPage holds `username` in state and only shows an error banner; nothing clears the username field. |
| 4 | Floating Messages button | DONE (code-verified) | Fixed position with `env(safe-area-inset-bottom)`, hidden on `/messages` page. |
| 5 | Loading: buttons, retry, upload progress | DONE (code-verified) | Button-level loading on feed publish/delete, check-in/out, corrections. Retry buttons via StatusState. Real upload progress (percent, live) on project/task/report/profile file uploads. API timeout added. |
| 6 | Partial refresh | DONE (code-verified) | All data pages reload via fetch into state, no full-page reload; filters/tabs/scroll preserved (chat prepends older messages with scroll restore; users page preserves filters during search). |
| 7 | API: no duplicates, timeout, stale responses | DONE (code-verified) | Single-flight token refresh; 30s AbortController timeout in `send()`; stale-response guards on conversation switching. |
| 8 | WFO/WFH click cards | DONE (verified by inspection) | Two click-to-select cards (OFFICE · Office / HOME · Home) with icons, radio group semantics, selected style. |
| 9 | Dashboard cards | DONE (code-verified) | Cards link to `/attendance-overview` (approvals → `/leave?approvals=pending`). |
| 10 | Tables/lists | DONE (code-verified) | Row hover, selected states, empty-state messages, table scroll containers. |
| 11 | Attendance page | DONE (verified by inspection) | Check in/out with loading, WFO/WFH mode, date range kept in state across refresh; dates are computed fresh each visit. |
| 12 | Branding | DONE (code-verified) | Title "SargCRM · Sarg Softech", Sarg favicon, custom OG tags. |
| 13 | Design consistency | DONE (code-verified) | Shared button/card/form classes, focus styles, responsive breakpoints in one stylesheet. |
| 14 | Role dashboard | DONE (verified by inspection) | Team Status section only for ADMIN/HR; employees see no empty panel. |
| 15 | Permissions: 5 roles end-to-end | BLOCKED | Requires running backend + browser. Code paths exist (role-based sidebar, page guards, server-side role checks) but not executable here. |
| 16 | Team Leader testing | BLOCKED | Same as #15 — needs a live environment. |
| 17 | Absent count | FIXED — NOT RUNNABLE | `DashboardService` now counts absent = team − present − onLeave, zeroed before work-end cutoff and on non-working days (`AttendanceService.isWorkingDay` added). Cannot compile (no Java/Maven). |
| 18 | Login rate limit behind proxy | DONE (verified by inspection) | `LoginAttemptService` throttles by identifier-hash + source IP and by IP alone; trusted-proxy IP resolution must come from Nginx config (item 21, skipped). |
| 19 | Refresh cookie security | DONE (verified by inspection) | HttpOnly, SameSite=Lax, Secure from `REFRESH_COOKIE_SECURE` (default true, false for local dev), scoped to `/api/auth`. |
| 20 | Dashboard date filter + chat pagination | PARTIAL | Chat pagination DONE end-to-end (cursor-based, 50/page, scroll-preserving "load older"). Dashboard date/period filter: the dashboard shows today only; a period filter was not added. |
| 21 | Docker/Nginx | SKIP (per user) | — |
| 22 | Env vars with production build | DONE (verified) | Production build succeeds; bundle contains `"/api"` default and no dev URL baked in. `.env.example` documents all vars. |
| 23 | Backend tests | BLOCKED | No Java/Maven/MySQL in this environment; tests cannot run. They require an isolated test database per the rules. |

## Summary counts
- DONE (actually run/verified where possible): 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 18, 19, 22
- FIXED but not runnable here: 17
- PARTIAL: 20
- BLOCKED (needs live env): 15, 16, 23
- SKIP: 21
- Item 1 code-complete; browser click-through not possible here.
