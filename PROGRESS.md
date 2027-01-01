# SargCRM implementation progress

## Phase 1 — Repository, backend skeleton, database, and CI

- **Done:** moved the project from `sargcrm-full-github/` to the repository root; placed the React application in `frontend/`; added root npm forwarding scripts; added a Java 21/Spring Boot backend, Flyway migration, MySQL 8 configuration, health endpoint, frontend/backend CI workflow, setup and database notes; installed/selected Java 21, Maven, Node 22, and MySQL 8 locally; created a private `.env.local` and dedicated local MySQL database user.
- **Tested:** frontend `npm ci`, root `npm run typecheck`, `npm run lint`, and `npm run build`; backend `mvn verify` using Java 21 and local MySQL 8 (1 test passed; Flyway V1 applied).
- **Remaining:** At Phase 1 completion, Phases 2–9 were pending. CI has been configured but its hosted GitHub Actions run has not yet been observed.

## Phase 2 — Authentication, setup, users, roles, and route guards

- **Done:** implemented one-time, token-protected Admin setup; BCrypt passwords; in-memory short-lived JWTs; rotating HttpOnly refresh cookies stored as hashes; login throttling and generic failures; active-user and role enforcement; password/session revocation; forced password changes for temporary passwords; Admin/HR-scoped user listing and Admin-only account changes; role-aware user, profile, and password screens.
- **Tested:** Java 21 `mvn verify` against local MySQL 8 (9 tests passed), covering setup token/one-time behavior, all five roles, forbidden operations, refresh rotation/replay rejection, password reset/change, deactivation revocation, login throttling, and actuator health. Frontend root `npm run typecheck`, `npm run lint`, and `npm run build` passed.
- **Remaining:** Phases 3–9. Hosted GitHub Actions has not yet been observed.

## Phase 3 — Attendance, calendar, policy, schedulers, and dashboards

- **Done:** added MySQL-backed attendance sessions and a configurable policy; server-side idempotent check-in/out; Monday-based weekly totals; regular/overtime separation; scheduled checkout and overnight splitting with startup recovery; overtime review and audited Admin/HR corrections; holiday/off-day/working-Saturday overrides; team attendance, CSV export, dashboards, weekly/monthly history, and role-protected frontend screens.
- **Tested:** Java 21 `mvn verify` against MySQL 8 passed (17 tests), including the exact 09:29/09:30 and 18:30 boundaries, re-check-in as overtime, Sunday/off-Saturday/working-Saturday behavior, missed-job recovery, a 12+ hour overtime review/correction, the one-open-session database constraint, and team API access controls. Frontend typecheck and production build passed; lint passed with the existing AuthContext Fast Refresh warning plus a hook-dependency warning now fixed.
- **Remaining:** Phases 5–9. Hosted GitHub Actions has not yet been observed.

## Phase 4 — Leave policy, balances, applications, and approvals

- **Done:** added configurable annual paid/sick leave entitlements, transactionally reserved pending days and updated approved balances, cross-year balance allocation, working-day counting using the office calendar, date/overlap/balance checks, sick-certificate validation and private storage, role-scoped request/attachment access, approval rules, leave UI, and API documentation.
- **Tested:** Java 21 `mvn verify` against MySQL 8 passed (23 tests total, including 6 leave integration tests); Flyway V4 applied successfully. Frontend typecheck and production build passed; lint passed with the existing AuthContext Fast Refresh warning.
- **Remaining:** Phases 5–9. Hosted GitHub Actions has not yet been observed.

## Phase 5 — Messages, notifications, feed, and real-time events

- **Done:** added General Chat and one-to-one private conversations, server-enforced member-only history and downloads, validated private image/PDF/Office attachments, delivery/read receipts, persisted per-user notifications and unread counts, a live company feed, responsive UI, and JWT-authenticated STOMP user queues. Updates are published after transaction commit.
- **Tested:** Java 21 `mvn verify` against MySQL 8 passed (27 tests total), including private access denial, receipts/unread counts, attachment signature/download permissions, feed authorization, and two live websocket clients where an unrelated third client receives no private event. Frontend typecheck and production build passed; lint passed with the existing AuthContext Fast Refresh warning.

## Phase 6 — Projects, tasks, daily reports, and scope enforcement

- **Done:** added project and module management, scoped project visibility, member-assigned tasks, task status and comments, daily reports with blockers and next plans, project/task/report attachments, and private file downloads. Admins, project managers, team leaders, and employees see only the projects and records their role permits; employees can update only their assigned tasks and see only their own reports.
- **Tested:** `mvn verify` against local MySQL 8 passed (29 tests total), including project/task/report scope, unauthorized assignees and outsiders, status changes, duplicate daily reports, attachment access, and manager-only project creation. Frontend typecheck, lint, and production build passed; lint reports the existing AuthContext Fast Refresh warning.
- **Remaining:** Phases 7–9. Hosted GitHub Actions has not yet been observed.

## Phase 7 — Complaints, performance, hiring, onboarding, and uploads

- **Done:** added anonymous complaints with Admin/HR review and resolution; role-scoped performance summaries and project-bound manager reviews; an Admin/HR candidate pipeline with validated private resume uploads; and employee onboarding checklists with private document uploads. Employees can view and complete their own onboarding items; project managers and team leaders can review only staff on their projects.
- **Tested:** `mvn verify` against local MySQL 8 passed (32 tests total), including complaint identity privacy and workflow authorization, project-scoped performance reviews, candidate pipeline restrictions, onboarding completion, and private file access. Frontend typecheck, lint, and production build passed; lint reports the existing AuthContext Fast Refresh warning.
- **Remaining:** Phases 8–9. Hosted GitHub Actions has not yet been observed.

## Phase 8 — Accounts and Executive Collection

- **Done:** added Admin-only company accounts, an append-only income/expense ledger with derived balances and audited writes, date-bounded summaries, expiring one-time public collection links stored only as SHA-256 hashes, public business/GP intake, and private PNG/JPEG attachments. Link consumption and submission creation are transactional; the public form and received data are cache-disabled.
- **Tested:** `mvn verify` against local MySQL 8 passed (33 tests total), including Admin-only finance access, balance calculations, hashed tokens, unauthenticated public form access, single-use submission, and private photo authorization. Frontend typecheck, lint, and production build passed; lint reports the existing AuthContext Fast Refresh warning.
- **Remaining:** Phase 9. Hosted GitHub Actions has not yet been observed; AWS deployment remains excluded.

## Phase 9 — Security review and operations

- **Done:** reviewed the Phase 7–8 changes for exploitable vulnerabilities (none found); added provider-neutral deployment, release, backup, and monitoring guidance; documented setup and API behavior; added audited Admin revocation for active, unused collection links.
- **Tested:** final `mvn -f backend/pom.xml verify` against local MySQL passed (34 tests, no failures or errors), including revocation and rejection of revoked links. Frontend typecheck, lint, and production build passed; lint reports the existing AuthContext Fast Refresh warning. `git diff --check` passed.
- **Remaining:** AWS deployment remains excluded. GitHub Actions passed for the Phase 9 implementation commit.

## Remaining phases

| Phase | Scope | Status |
|---|---|---|
| 2 | Authentication, first-admin setup, users, roles, and route guards | Done; tested locally |
| 3 | Attendance, calendar, policy, schedulers, and dashboards | Done; tested locally |
| 4 | Leave policy, balances, applications, and approvals | Done; tested locally |
| 5 | Messaging, notifications, feed, and real-time events | Done; tested locally |
| 6 | Projects, tasks, daily reports, and scope enforcement | Done; tested locally |
| 7 | Complaints, performance, hiring, onboarding, and uploads | Done; tested locally |
| 8 | Accounts and Executive Collection | Done; tested locally |
| 9 | Security review, full testing, operations/deployment docs | Done; hosted CI passed; AWS deployment excluded |

## Role-testing Fix Plan — requested batches

### Batch 1 — C1–C6, R1–R6: Done

- **Implemented:** C1–C6 changes cover authenticated-request refresh/retry (including downloads), General Chat deduplication and uniqueness, message read-receipt membership checks, server-backed attendance actions, leave-aware attendance summaries, and year-independent pending approval counts. R3 feed management is limited to Admin/HR; R4 permits project managers to create projects without a team leader while retaining project/member task scope.
- **Tested:** backend `RoleRulesIntegrationTest`, `CommunicationIntegrationTest`, `ProjectIntegrationTest`, and `LeaveIntegrationTest` passed (19 tests) on isolated MySQL schema `sargcrm_test`; frontend retry tests passed (4 cases), and typecheck, lint, and production build passed. Lint reports the existing AuthContext Fast Refresh warning. The running app's backend health was UP and its login screen rendered in the browser.
- **Permissions verified:** Admin create/reset, HR employee-detail editing without role/status changes, HR denial for Admin edits, feed read/write roles, and PM task scope without a team leader passed API integration checks. Team Leader was not included in these role checks.
- **Database safety incident:** Earlier integration runs used the configured application database. Authentication test setup deleted rows from audit, login, refresh-token, password-reset, employee-profile, and conversation-membership tables before failing on an existing leave-balance foreign key. Leave test setup also clears leave attachments, requests, and balances globally. Conversation memberships were reconstructed; the other deleted application rows cannot be confirmed or restored without a backup. Do not run destructive integration tests against the application schema; subsequent tests use `sargcrm_test`.
- **Role scope note:** No Team Leader testing was done.

### Batch 2 — U1–U8, M1–M5: Done

- **Implemented:** messaging supports colleague search, sender role/name/avatar, Kolkata-localized dates, and emoji insertion; leave submissions notify active approvers. The floating Messages control supports remembered drag positioning, and the shared shell/status styling adds sticky-header spacing, compact loading, and messaging layout improvements.
- **Tested:** `CommunicationIntegrationTest` and `LeaveIntegrationTest` passed (13 tests) against isolated `sargcrm_test`; authenticated-request retry tests passed (4 cases); frontend typecheck, lint, and production build passed. Lint retains the existing AuthContext Fast Refresh warning. `git diff --check` passed; the running backend health endpoint returned UP and the frontend returned HTTP 200.
- **Remaining:** No more fix-plan batches; final Batch 5 verification is recorded below. Team Leader is not included in role testing.

### Batch 3 — D1–D9: Done

- **Implemented:** added a WFO/WFH choice to check-in and persisted it for each attendance session using new Flyway migration V14; pre-existing sessions migrate to WFO. The selected mode survives automatic overtime-to-regular splits and is included in personal history, current-session summaries, overtime reviews, Admin/HR attendance views, and CSV exports. Existing Admin/HR team-view restrictions remain enforced.
- **Tested:** `AttendanceIntegrationTest` passed (8 tests), including WFH persistence through history, team view, and an automatic split; the focused attendance authorization/API test passed for Employee, HR, Admin, and Project Manager, confirming each can see their own mode while only Admin/HR can access team attendance. Frontend typecheck, lint, production build, authenticated retry tests (4 cases), and `git diff --check` passed. Lint retains the existing AuthContext Fast Refresh warning. The running backend health endpoint returned UP and the frontend returned HTTP 200.
- **Remaining:** No more fix-plan batches; final Batch 5 verification is recorded below. Team Leader is not included in role testing.

### Batch 4 — P1–P7: Done

- **Implemented:** employees can view/update their own phone and date of birth; Admin/HR can manage department, designation, and joining date, with HR limited to Employee profiles. Added private profile document upload/list/download, role-scoped access, audited profile changes/uploads, and a Users-page link to profile management. Added Flyway V15; no existing migration was edited.
- **Tested:** `EmployeeProfileIntegrationTest` passed (2 tests), covering self-edit restrictions, HR-managed fields, profile privacy, and private document upload/download for the owner and HR while denying another employee. V15 applied successfully to isolated `sargcrm_test`. Frontend typecheck, lint, and production build passed; lint retains the existing AuthContext Fast Refresh warning. `git diff --check` passed.
- **Remaining:** No more fix-plan batches; final Batch 5 verification is recorded below. Team Leader is not included in role testing.

### Batch 5 — E1–E6, V1: Done

- **Implemented:** preserved the hashed, expiring, single-use public collection link and Admin-only finance/submission access. Added optional executive attribution to links and submissions, storage/return of validated dynamic fields, and the legacy GP data sections (including Yojana 1–15) plus Business/Other website fields. Empty GP submissions are rejected without consuming the link. Added Flyway V16 and updated API notes.
- **Tested:** `FinanceCollectionIntegrationTest` passed (3 tests), including dynamic Business/GP submissions, persisted executive attribution, empty-GP rejection, and Admin success with Employee/HR/Project Manager denials for finance/collection access. V16 applied successfully on isolated `sargcrm_test`. Frontend typecheck, lint, and production build passed; lint reports the existing AuthContext Fast Refresh warning. Full `mvn verify` was also attempted: the changed collection tests and 28 other tests passed, but 18 Authentication/Attendance test setups errored while deleting users referenced by existing attendance-session/notification rows in the shared test schema. The application schema was not used.
- **Requirements source note:** the requested Fix Plan PDF was not available in the workspace; these E/V changes follow the requested batch and the existing legacy collection field definitions inspected in `legacy/`.
- **Remaining:** No remaining fix-plan batches. Team Leader was not tested, per the requested role scope.

## UI fix batch — chat theme, WFO/WFH, mobile sidebar, branding

### Implemented (frontend only; backend untouched)

- **Chat theme:** removed the forced brown/chocolate panel styles from `AppShell.css`; chat now uses the app light theme with readable sender names and timestamps on both received and own bubbles (own-bubble time is white at 92% opacity), the standard avatar gradient, and light-theme emoji picker, attachment button, and composer.
- **Chat behavior:** conversation history auto-scrolls to the newest message; an empty state shows when no conversation is selected or a conversation has no messages; the floating Messages button is hidden while on the Messages page so it can never cover the Send button; the floating button respects the mobile safe-area inset.
- **Mobile sidebar:** `mobileOpen` state is passed from `AppShell` into `Sidebar` (`sidebar-mobile-open` class); the hamburger opens, close button and backdrop close, nav links close after navigation, and background scrolling is locked while open. The old CSS rule tied the open state to the collapse toggle and is replaced.
- **WFO/WFH:** dashboard dropdown replaced with two click-to-select buttons (building/home icons, hover and selected states) feeding the existing check-in API; check-in remains idempotent server-side.
- **Dashboard stats:** secondary stat row added ("On project today", using the existing `onProject` figure — no new backend field); clickable cards use a hover-lift wrapper link; table rows have hover highlighting.
- **Branding:** tab title changed to "SargCRM · Sarg Softech", favicon set to the Sarg logo, Bolt preview image replaced with the logo, and Open Graph/Twitter tags configured in `frontend/index.html`.

### Verified

- `npm run typecheck` passed, `npm run lint` passed (only the pre-existing AuthContext Fast Refresh warning), `npm run build` passed.
- Not executed in this environment: browser interaction testing, Spring Boot test suite (requires MySQL), Docker/Nginx runtime checks.

### Known remaining gaps

- Backend items from the request (absent calculation, rate limiting behind Nginx, cookie settings, chat pagination, Docker configs) were not changed in this batch; the earlier documented issues in Batch 5 (18 test-setup failures on the shared test schema) still stand.

## UI fix batch 2 — race conditions, search behavior, feed safety

### Implemented (frontend only; backend untouched)

- **Users search:** the directory now waits ~300ms after typing stops before reloading, and refreshing the list while searching no longer blanks the panel (the loading state only replaces an empty list). Previously every keystroke fired a full reload with a full-page spinner.
- **Chat race condition:** when switching conversations quickly, a slow response for the old conversation could overwrite the newly opened one; message loads now discard results that arrive after the selection changed.
- **Feed publishing:** the publish button shows its own "Publishing…" state and cannot double-submit; deleting a feed update asks for confirmation and disables its button while working.

### Verified

- `npm run typecheck` passed, `npm run lint` passed (only the pre-existing AuthContext Fast Refresh warning), `npm run build` passed.
