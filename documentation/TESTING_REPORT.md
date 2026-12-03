## Final source verification — 24 November 2026

This section describes the delivered revision and supersedes earlier revision counts below.

| Check | Actual result |
|---|---|
| Frontend Vitest / React Testing Library | 29 passed across 7 files |
| Frontend production build | Passed |
| Latest Java sources | Compiled for Java 17 |
| Backend JUnit 5 / Spring Boot / Mockito | 37 passed, 0 failures in the final Gradle run; also passed separately with JUnit Platform |
| ./gradlew clean test build | Passed: executable Spring Boot JAR produced for Java 17 |
| PostgreSQL 17.6 schema + seed | Passed twice; 50 students, 10 teachers, 20 parents, 5 classes, 10 subjects and 1,000 attendance records |
| Existing-database Classroom migration | Passed, including repeated application |
| Docker image build / Compose startup | Not executed; Docker engine unavailable |

The frontend checks include registration redirect/email prefilling without password exposure, administrator request links, request-account reuse during student onboarding, Classroom URL safety, Classroom submission guidance, connection recovery, assignments, fee loading and child switching. The backend checks include authentication, role restrictions, parent-child isolation, attendance rollback, assignments/results/fees, access-request notification ownership and duplicate prevention, and Classroom URL/submission rules.

Final Gradle results are in verification/results/final-gradle-junit and final-backend-build.log. Frontend logs, separate JUnit XML/logs and two PostgreSQL verification receipts are retained in verification/results. The hosted-review API rounds recorded elsewhere are separate JavaScript/D1 evidence, not a substitute for these Java tests.

# Verification report — EduManage

## Executed checks

| Check | Outcome | Evidence / scope |
|---|---|---|
| npm install | Completed | Dependencies installed and package-lock.json committed |
| npm run test | PASS, 10 tests | Login, registration, role navigation, attendance status and assignment form interactions; repeated successfully on final source |
| npm run build | PASS | Vite production assets generated; repeated successfully on final source |
| ./gradlew clean test | PASS, 34 tests | 31 Spring Boot/MockMvc integration tests and 3 JUnit/Mockito unit tests; retained XML in verification/results |
| ./gradlew build | PASS | Java 17 executable Spring Boot JAR generated |
| PostgreSQL 17.6 schema + seed | PASS | Schema and seed executed against real PostgreSQL; verified 50 students, 10 teachers, 20 parents and 1,000 attendance records |
| Live API acceptance | PASS, 140 HTTP checks | Authentication, every resource list across roles, family scoping, CRUD, submissions/evaluation, fee rules, bulk attendance rollback, health and OpenAPI endpoints |
| Chromium browser smoke run | PASS, 38 checkpoints | Four role dashboards, administrator routes, announcement creation/search, teacher attendance and assignment creation, student submission, teacher evaluation, parent child switching, fee ledger, mobile menu and overflow; zero page errors in that completed run |
| Final browser rerun after package updates | Incomplete verification record | A later rerun was started, but its temporary output did not survive the environment restart. Do not treat it as an additional completed pass. Final frontend tests and build were repeated successfully after the restart. |
| npm audit | 0 reported vulnerabilities | Last executed audit after router, validation and test package updates; advisory results are time-dependent |
| Compose configuration | Parsed successfully | Three services and durable PostgreSQL volume reviewed |
| Docker image build / docker compose up | NOT EXECUTED | Docker engine unavailable in the execution environment |

## Backend test coverage

- Login success/failure, disabled accounts, JWT integrity and safe account DTOs.
- Public registration cannot escalate roles and remains disabled pending administrator review.
- Administrator student updates; student write restrictions; pagination and safe sort/module identifiers.
- Parent-linked student lists, denial of other children, filtered attendance and fee ledger isolation.
- Teacher class attendance, duplicate protection and transactional batch rollback.
- Teacher-owned assignment creation, student submission ownership and marks limits.
- Owned-subject results, denial of other subjects and inclusive result end-date filtering.
- Positive fee payments, overpayment rejection and forbidden parent payment creation.
- All 1,000 attendance rows included in dashboard datasets.
- Notification ownership and teacher fee-ledger restrictions.

## Reproduction

See README.md for standard build commands and verification/README.md for additional live API/browser acceptance scripts. Use a disposable freshly seeded database for acceptance scripts; these scripts intentionally modify demo records. XML reports are retained directly from the completed Gradle run. Temporary browser/API result files were not retained after the environment restart; their outcomes above were observed during execution, not reconstructed test output.

## Limits of verification

No claim of Docker runtime verification, independent penetration testing, accessibility certification, cross-browser certification, high-volume load testing or institution-specific acceptance. These remain deployment/handover tasks. The provided deployment checklist identifies the operational work needed before loading real student data.

Production build emitted harmless Rollup notices about third-party Zod comment annotations; build completed successfully. Academic records use a parameterized JDBC repository and allowlisted metadata; JPA manages user accounts. Assignment submissions are text-only, fee payments are manual records, and messages are in-app only.

## Redesigned workspace verification — 23 November 2026

Frontend: **18 tests passed across 3 test files**. `npm run build` also passed after the redesign. Added meaningful workflow tests for direct assignment submission, retaining an answer on API failure, read-only parent access, teacher evaluation preserving the student answer, native date-field submission, guided account/profile/enrolment activation, retry without duplicate logins, and child switching across attendance and assignments. Logs are in verification/results/redesign-frontend-tests.log and redesign-frontend-build.log.

Observed in the running Chromium preview against PostgreSQL 17.6:
- Admin student search and connected profile/enrolment/guardian details.
- Class/subject overview and fee ledger/payment receipt display.
- Teacher class-register save with explicit student status.
- Teacher creates a named assignment and future deadline; the task appears in the student's portal.
- Student submits a response directly from that task; teacher saves 23/25 marks and feedback.
- Parent sees the saved feedback for the linked learner. Switching to another child hides that task and changes the learning view.
- Parent published results and single-child fee breakdown load.
- All four role demo sign-ins reached their own workspace.

A development hot-reload context mismatch was observed while source files were changing. A full reload recovered the preview; context identity was moved to a stable module, and a root recovery boundary was added. No claim of exhaustive browser/device coverage is made. Backend source was unchanged during this redesign; the earlier retained 34 passing backend tests remain the backend evidence and were not rerun for the frontend-only revision. Docker execution remains untested.

## Interface polish verification — 23 November 2026

Frontend: **23 tests passed across 5 files** and the production build passed. Logs: verification/results/polish-frontend-tests.log and polish-frontend-build.log. Added checks for saved-session recovery after a network failure, clearing rejected authentication, ignoring late responses after logout, preserving workspace data when refresh fails, and fee loading without a misleading zero balance.

Observed in Chromium: administrator demo sign-in, the revised Create assignment dialog, loaded fee ledger and updated dashboard. Mobile child selection is implemented; this pass did not include a separate mobile browser run. Backend source remains unchanged, with earlier retained backend test evidence.

## Access-request update — 24 November 2026

Hosted review: 26 frontend tests passed, 22 API test cases passed across two workflow rounds, and production build passed. Request success returns to login with email prefilled and no password in navigation state. Registration creates unread administrator notifications atomically. Duplicate registration does not create a second notification; students cannot read administrator notices. Notification links open user management.

The same frontend and Spring registration notification logic were added to the Java/PostgreSQL delivery source. The Gradle recheck could not run because the cached distribution was removed and its download was blocked by network access; javac is unavailable in this runtime. Earlier backend test evidence does not verify this modified Java revision. Run ./gradlew clean test build before final production handover. The latest hosted revision was submitted for publication; local tests are not a live browser verification claim.
