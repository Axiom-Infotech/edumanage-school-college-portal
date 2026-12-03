# Guided campus experience — review release

This revision replaces the first generic dashboard with a React interface designed around each person's school day. The PostgreSQL database, Spring Boot API and server-enforced role restrictions remain in place.

## Four dedicated experiences

- **Administrator:** campus overview; guided student/teacher/parent creation; people profiles; class and subject management; attendance; assignments; examinations/results; fees; messages; reports; institution/account setup.
- **Teacher:** own classes and students; class register; assignment creation; student work review and feedback; owned-subject examination marks; announcements and reports.
- **Student:** academic information; personal attendance; assignment instructions and direct submission; feedback; examination schedule and results; fee balance and receipts; announcements.
- **Parent:** linked-child selection; each child's attendance, work, feedback, results and fees; profiles and notifications. Database/API permissions remain the authority for linked-child access.

## Practical workflows

- Person setup creates a disabled account first, then a profile, then student enrolment and an optional verified guardian link. The account activates when setup succeeds. If a later step fails, the form retains completed IDs so retry does not duplicate the account. These are separate API transactions, not a single backend transaction. If the dialog is closed mid-setup, the administrator can finish linking the disabled account through Campus setup.
- Assignment submissions start from the assignment itself; students do not choose internal assignment or student identifiers.
- Teachers review an existing response and enter marks/feedback; the original response is shown read-only.
- Class attendance provides explicit present/absent/late/excused controls. An initial unmarked row defaults to present and must be reviewed before saving. Batches up to 100 are transactional; larger classes are sent in multiple batches and can require retry after a partial network failure.
- Fee views separate assessed, paid and outstanding balances. Receipts show institution, learner, fee, amount, date, method and reference. These remain manual payment records, not online bank transactions.
- Everyday screens resolve relationships to human names. Advanced configuration lives in a collapsed Campus setup section.
- Parent dashboards show linked-child cards and a global desktop selector. On narrow screens, select the child on Family overview and continue to the relevant screen.

## Demonstration

`VITE_SHOW_DEMO_LOGINS=true` adds explicit **Try Admin / Try Teacher / Try Student / Try Parent** buttons to the login page. They sign in through the regular authentication endpoint using the public fictional seed accounts. They do not bypass backend security. The flag is false in .env.example and normal production builds. Never enable the demonstration seed or demo buttons against real student records.

The current in-chat preview uses these buttons, a disposable PostgreSQL database, and the configured preview origin. Initial production setup and deployment instructions remain in README.md.

## Scope carried forward

The original academic and administrative resource APIs are retained. Submitted work is text-only; fee payment records are manually entered; communication is in-app. SMTP/SMS/WhatsApp, payment gateways, file-upload storage, and institution-specific grading/promotion policies remain unconfigured. Review DEPLOYMENT_CHECKLIST.md before live deployment.

## Interface polish

Clearer resource action labels, improved secondary text contrast, more visible navigation, mobile child switching on every workspace page, session recovery after temporary network failures, retained workspace data during refresh errors, and fee loading/retry states.
