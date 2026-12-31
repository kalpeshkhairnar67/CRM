# API notes

The Spring Boot API runs on port 8080. Actuator health is exposed at `/actuator/health`; business routes use the `/api` prefix.

## Authentication and users

| Method | Route | Access |
|---|---|---|
| POST | `/api/setup` | Public, one time; requires `SETUP_TOKEN` in the body |
| POST | `/api/auth/login` | Public; accepts username or email and password |
| POST | `/api/auth/refresh` | Public; rotates the HttpOnly refresh-token cookie |
| POST | `/api/auth/logout` | Revokes the refresh cookie, if present |
| GET | `/api/auth/me` | Authenticated |
| POST | `/api/auth/password` | Authenticated; invalidates all existing sessions |
| GET | `/api/users?search=...` | Admin or HR |
| POST | `/api/users` | Admin only; created account must change its temporary password |
| PUT | `/api/users/{id}` | Admin; HR may edit Employee accounts without changing role or status |
| POST | `/api/users/{id}/reset-password` | Admin only; returns a one-time temporary password |
| GET | `/api/profiles/{userId}` | Own profile; Admin may view any profile; HR may view Employees |
| PUT | `/api/profiles/{userId}/contact` | Own phone and date of birth |
| PUT | `/api/profiles/{userId}` | Admin; HR may update Employee profile details |
| GET/POST | `/api/profiles/{userId}/files` | Own documents; Admin may manage any profile's files; HR may manage Employee files |
| GET | `/api/profiles/files/{fileId}` | File owner, Admin, or HR for Employee documents; private, non-cacheable download |

Access tokens are short-lived JWTs sent as Bearer tokens. Refresh tokens are random, stored only as SHA-256 hashes, rotated on refresh, and delivered in an HttpOnly SameSite=Lax cookie. Authentication errors do not disclose whether a username exists. Login attempts are throttled per identifier and IP address. API role checks are enforced on the server; frontend route guards are only a navigation aid.
Profile documents are limited to 5 MB, signature-checked, and stored outside the web root under random names. Users may edit their own phone and date of birth; HR/Admin manage department, designation, and joining date, with HR limited to Employee profiles.

## Attendance, calendar, and dashboard

| Method | Route | Access |
|---|---|---|
| GET | `/api/dashboard` | Authenticated; team counts are included for Admin and HR |
| POST | `/api/attendance/check-in` | Authenticated; accepts `{"workMode":"WFO"}` or `{"workMode":"WFH"}`; omitted body defaults to WFO for compatibility |
| POST | `/api/attendance/check-out` | Authenticated; regular sessions close at the scheduled work end |
| GET | `/api/attendance/summary` | Authenticated; current week starts Monday |
| GET | `/api/attendance/summary?weekOf=YYYY-MM-DD` | Own weekly summary for the Monday-based week containing the requested date |
| GET | `/api/attendance/history?from=YYYY-MM-DD&to=YYYY-MM-DD` | Own records; range is limited to one year |
| GET | `/api/attendance/team?date=YYYY-MM-DD` | Admin or HR |
| GET | `/api/attendance/team/export?date=YYYY-MM-DD` | Admin or HR; CSV includes work mode and Asia/Kolkata check-in times |
| GET | `/api/attendance/reviews` | Admin or HR |
| PUT | `/api/attendance/{sessionId}/correction` | Admin or HR; requires corrected checkout time and reason |
| GET | `/api/attendance/policy` | Admin or HR |
| PUT | `/api/attendance/policy` | Admin |
| GET | `/api/calendar?month=YYYY-MM` | Admin or HR |
| PUT | `/api/calendar/{date}` | Admin or HR; creates/updates a holiday, off day, or working Saturday |
| DELETE | `/api/calendar/{date}` | Admin or HR; removes a date override |

Attendance instants are stored in UTC and evaluated in `Asia/Kolkata`. Default work hours are Monday–Friday, 09:30–18:30, with a 45-hour Monday-starting week. Saturdays are off unless explicitly marked as working; Sundays and holidays are overtime days. Scheduled attendance maintenance checks boundaries every minute using the current policy and also recovers missed boundaries at startup. Regular time ends at the scheduled work-end instant, irrespective of when the job runs. Overtime sessions split into regular attendance at the next working-day start; overtime exceeding the configured review window is excluded from totals until corrected by Admin/HR, with the correction reason retained in the database and audit log.
The WFO/WFH choice is stored per session and retained when an overnight overtime session splits into a regular session. Users see their own mode; only Admin/HR can view the team mode.

## Leave

| Method | Route | Access |
|---|---|---|
| GET | `/api/leave/balances?year=YYYY&userId=...` | Own balance; Admin/HR may request a user's balance |
| GET | `/api/leave/requests` | Own requests; Admin and HR can review all requests |
| POST | `/api/leave/requests` | Authenticated; multipart `request` JSON part and optional sick-leave `medicalCertificate` |
| PUT | `/api/leave/requests/{requestId}/decision` | HR for Employee/Team Leader/Project Manager; Admin for HR; no self-approval |
| GET | `/api/leave/attachments/{attachmentId}` | Applicant, Admin, or HR; private, non-cacheable download |
| GET | `/api/leave/policy` | Admin or HR |
| PUT | `/api/leave/policy` | Admin |

Paid leave must start in the future; sick leave may start today. Overlapping pending/approved requests and requests over the yearly balance are rejected. Only working days count: Sundays, off Saturdays, and holidays are excluded, while explicitly working Saturdays count. Sick leave longer than the configured certificate threshold requires a PDF, PNG, or JPEG certificate (maximum 5 MB); files are stored outside the web root under random names. Pending requests reserve allowance, approvals update balances transactionally, and cross-year requests allocate days to each year's balance.

## Messages, notifications, and feed

| Method | Route | Access |
|---|---|---|
| GET | `/api/messages/conversations` | Authenticated; General Chat and conversations the user belongs to |
| GET | `/api/messages/directory` | Authenticated; active users' names, IDs, and roles only |
| POST | `/api/messages/conversations` | Authenticated; opens or reuses a one-to-one private conversation |
| GET | `/api/messages/conversations/{conversationId}` | Conversation members only; records delivery when retrieved |
| POST | `/api/messages/conversations/{conversationId}` | Conversation members only; multipart `body` and optional `attachment` |
| PUT | `/api/messages/{messageId}/read` | Message recipient only |
| GET | `/api/messages/attachments/{attachmentId}` | Conversation members only; private non-cacheable download |
| GET | `/api/notifications` | Authenticated; current user's latest 200 notifications |
| GET | `/api/notifications/unread-count` | Authenticated; own message and notification counts |
| PUT | `/api/notifications/{id}/read` | Notification owner |
| PUT | `/api/notifications/read-all` | Authenticated; marks own notifications read |
| GET | `/api/feed` | Authenticated |
| POST | `/api/feed` | Admin, HR, or Project Manager |
| DELETE | `/api/feed/{id}` | Admin, HR, or Project Manager |

Messages support images and PDF/Office files up to 5 MB, checked by extension, MIME type, and file signature; files use random names outside the web root. Private conversations are participant-only on both the API and downloads. Delivery/read receipts and unread counts are persisted. STOMP connects at `/ws` using a `Bearer` access token in the CONNECT `Authorization` header. Only `/user/queue/messages`, `/user/queue/notifications`, and `/user/queue/feed` subscriptions are accepted; events are emitted after database commit. Clients refetch persisted records after reconnect.

## Projects, tasks, reports, and files

| Method | Route | Access |
|---|---|---|
| GET | `/api/projects` | Authenticated; Admin sees all, other roles see assigned projects |
| POST | `/api/projects` | Admin or Project Manager |
| GET | `/api/projects/{projectId}` | Project members and assigned leads/managers |
| PUT | `/api/projects/{projectId}/status` | Admin, assigned Project Manager, or assigned Team Leader |
| PUT | `/api/projects/{projectId}/modules/{moduleId}/status` | Admin, assigned Project Manager, or assigned Team Leader |
| GET | `/api/tasks?projectId=...` | Project scope; employees see only assigned tasks |
| POST | `/api/tasks` | Admin, assigned Project Manager, or assigned Team Leader; assignee must be a project member |
| PUT | `/api/tasks/{taskId}/status` | Project managers/leaders or the assigned employee |
| GET/POST | `/api/tasks/{taskId}/comments` | Project scope; employees must be assigned to the task |
| GET/POST | `/api/daily-reports?projectId=...` | Project scope; employees see only their own reports |
| GET/POST | `/api/projects/{projectId}/files` | Project scope; uploads by project managers/leaders |
| GET/POST | `/api/tasks/{taskId}/files` | Project scope; uploads by project managers/leaders or task assignee |
| GET/POST | `/api/daily-reports/{reportId}/files` | Project scope; upload by report owner |
| GET | `/api/files/{fileId}` | Project/task/report scope; private, non-cacheable download |

Project, task, and daily-report files are limited to 5 MB, signature-checked, and stored outside the web root using random names. Employees can report only on projects they belong to; duplicate reports for the same project and date are rejected.

## Complaints, performance, hiring, and onboarding

| Method | Route | Access |
|---|---|---|
| GET/POST | `/api/complaints` | GET returns own complaints; Admin/HR can review all. POST is available to authenticated users |
| PUT | `/api/complaints/{complaintId}/decision` | Admin or HR |
| GET | `/api/performance` | Employees see themselves; delivery leads see project members; Admin/HR see all active delivery staff |
| GET | `/api/performance/{userId}` | Same performance scope as above |
| POST | `/api/performance/{userId}/reviews` | Admin/HR or a Project Manager/Team Leader with that employee on a managed project; no self-review |
| GET/POST | `/api/hiring/candidates` | Admin or HR |
| PUT | `/api/hiring/candidates/{candidateId}/status` | Admin or HR |
| GET/POST | `/api/hiring/candidates/{candidateId}/files` | Admin or HR; private candidate documents |
| GET/POST | `/api/onboarding` | Employees see their own record; Admin/HR can list all and create checklists |
| PUT | `/api/onboarding/{onboardingId}/items/{itemId}` | Onboarding employee or Admin/HR |
| GET/POST | `/api/onboarding/{onboardingId}/files` | Onboarding employee or Admin/HR |
| GET | `/api/hr/files/{fileId}` | Admin/HR for candidate documents; onboarding employee or Admin/HR for onboarding documents |

Anonymous complaints do not return the submitter identity, including in the Admin/HR review list. Candidate and onboarding uploads use the same 5 MB signature-validated private file storage as other application attachments. Candidate stages are New, Screening, Interview, Selected, and Rejected; onboarding status is completed only when every checklist item is complete.

## Company finance and Executive Collection

| Method | Route | Access |
|---|---|---|
| GET/POST | `/api/finance/accounts` | Admin; list or create a company account |
| GET/POST | `/api/finance/accounts/{accountId}/transactions` | Admin; view up to 500 recent ledger entries or append an income/expense |
| GET | `/api/finance/summary?from=YYYY-MM-DD&to=YYYY-MM-DD` | Admin; date range is limited to two years |
| GET/POST | `/api/collection/links` | Admin; view issued links or create a one-time link with a 1–720 hour expiry and optional `executiveName` attribution |
| DELETE | `/api/collection/links/{linkId}` | Admin; revoke an active, unused link |
| GET | `/api/collection/submissions` | Admin; latest 500 submissions |
| GET | `/api/collection/files/{fileId}` | Admin; private photo download |
| GET | `/api/public/collection/{token}` | Public; displays an unused, unexpired intake form |
| POST | `/api/public/collection/{token}` | Public; consumes the link and accepts one submission with an optional PNG/JPEG photo |

Finance transactions are append-only. Account balances are computed from the opening balance and ledger entries; each finance write is audited. Collection links use 256-bit random tokens, store only a SHA-256 token hash, and are atomically consumed by the first accepted submission. Admins can revoke an unused link; raw tokens are returned only when a link is created. Collection photos are signature-checked, limited to 5 MB, and stored privately outside the web root.

The public form displays the optional executive attribution. Business/Other submissions include the standard contact fields and accept additional named `extraFields`; GP submissions accept the legacy GP, village, staff, scheme (Yojana 1–15), development, facility, tax, digital, and visit fields as optional `extraFields`. Each extra-field name is 1–40 alphanumeric characters, each value is at most 1,000 characters, and a submission may contain at most 250 fields (60 KB of serialized data). Empty GP forms are rejected without consuming their link. Accepted records retain the executive as `filledBy`, and admins can inspect all extra values from the collection submissions view.

Database changes belong in versioned Flyway migrations under `backend/src/main/resources/db/migration`. Never use Hibernate schema generation to update the database.
