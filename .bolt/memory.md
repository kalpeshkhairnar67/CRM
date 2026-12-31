# Project memory

## Product intent & audience

- SargCRM: internal CRM for managing chat, attendance (WFO/WFH tracking), and employee/workflow pages.
- Frontend: React + TypeScript (Vite + Tailwind), styles centralized in `frontend/src/index.css`. Backend is Java Spring Boot (not runnable in this environment); frontend-only fixes are the norm.

## Brand personality & voice

- Practical, tool-like app; user communicates casually and expects direct, working fixes.

## Visual design & UX direction

- App-wide light theme with a purple accent (own chat messages use a purple gradient with white text).
- Avoid brown/"chocolate" color schemes — one was accidentally forced onto the chat panel and caused dark-on-dark text; it was removed.
- Chat bubbles: sender name and timestamps must be clearly readable on both received (light grey) and sent (purple) bubbles; avoid low-opacity timestamp text.
- Chat message history auto-scrolls to the newest message on open/receive.
- Interaction pattern preference: click-to-select large buttons (e.g., "WFO · Office" / "WFH · Home", selected state highlighted white) over dropdowns or drag-and-drop for work-mode selection on the dashboard attendance tracker.

## Decisions, constraints & rationale

- Theme bugs are fixed centrally in `frontend/src/index.css` since page-level color schemes were forced there.
- Changes must pass TypeScript check and production build before handoff.
- User expects proactive issue-finding across pages, delivered in a single consolidated response ("one chat").

## Open questions & assumptions

- Other pages may still have off-theme (brown/legacy) styling; user will report specific pages for the same central fix.
- WFO/WFH selection currently applies at check-in on the dashboard; persistence semantics for attendance records not yet verified against the Spring Boot backend.