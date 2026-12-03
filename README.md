<div align="center">

# 🎓 EduManage

### School & College Management Portal

**One campus. Four connected portals.**

A welcoming workspace for administrators, teachers, students and families — built for **AXIOM INFOTECH**.

![React](https://img.shields.io/badge/React-18-149ECA?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0891B2?style=flat-square&logo=tailwindcss&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-E76F00?style=flat-square)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5.7-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=flat-square&logo=postgresql&logoColor=white)

[Overview](#overview) · [Portals](#four-portals-one-campus) · [Workflows](#how-the-workflows-connect) · [Run locally](#getting-started) · [Demo accounts](#demo-accounts) · [Screenshots](#portal-screenshots)

</div>

---

## Overview

EduManage connects academic administration, classroom activities and family communication in one React application backed by Java, Spring Boot and PostgreSQL. Each person signs in to a workspace shaped around their role, with permissions enforced by the backend.

The interface combines a navy sidebar, soft backgrounds, violet accents, clear cards, searchable records and charts. It supports desktop and mobile navigation, guided student onboarding, a class attendance register, assignment feedback and a parent view with multiple-child switching.

**Designed for:** a school or college demonstrating and piloting a single-institution management system. The sample institution, people and records are fictional. An institution rollout still needs its own configuration, deployment and acceptance checks; see the [deployment checklist](documentation/DEPLOYMENT_CHECKLIST.md).

### At a glance

| Campus management | Teaching & learning | Family connection |
|---|---|---|
| Student, teacher and parent records | Class attendance and history | Linked-child profiles |
| Academic years, classes and sections | Assignments and teacher feedback | Multiple-child switching |
| Subjects and enrolments | Exam schedules and published results | Attendance and academic progress |
| Fee structures and payment records | Optional Google Classroom links | Fee balances and receipts |
| Announcements, accounts and reports | Class performance charts | Announcements and notifications |

## Explore this README

- [Four portals, one campus](#four-portals-one-campus)
- [How the workflows connect](#how-the-workflows-connect)
- [Dashboards and reports](#dashboards-and-reports)
- [Technology and architecture](#technology-and-architecture)
- [Database and demonstration data](#database-and-demonstration-data)
- [Getting started](#getting-started)
- [Demo accounts](#demo-accounts)
- [First institution setup](#first-institution-setup)
- [API overview](#api-overview)
- [Security and access](#security-and-access)
- [Tests and verification](#tests-and-verification)
- [Project structure](#project-structure)
- [GitHub upload](#github-upload)
- [Troubleshooting](#troubleshooting)
- [Current scope and extension points](#current-scope-and-extension-points)
- [Documentation and contact](#documentation-and-contact)
- [Portal screenshots](#portal-screenshots)

---

## Four portals, one campus

### 🏫 Administrator

A campus-wide view of people, academics and operations.

- Manage institution details, academic years, classes, sections and subjects.
- Create accounts and student, teacher and parent profiles.
- Complete guided student setup with class enrolment and an optional guardian link.
- Review access requests and activate eligible accounts after profile setup.
- Manage attendance, assignments, exam schedules and results.
- Set fee structures, record partial payments and review balances and receipts.
- Publish announcements, manage notifications and use filtered reports.
- Search records, export supported lists and print overview reports.

### 👩‍🏫 Teacher

A teaching workspace limited to assigned classes and subjects.

- See assigned subjects, classes and their student lists.
- Mark class attendance and review attendance history.
- Create assignments for owned subjects and evaluate existing student submissions.
- Enter marks for examinations in owned subjects.
- View class performance, announcements, notifications and personal profile details.

Teachers view exam schedules; administrators manage examination scheduling. Fee ledgers and user administration are not teacher functions.

### 🎒 Student

A personal learning dashboard with the next steps in one place.

- View profile, enrolment, class, section and subject information.
- Follow attendance, assignments, examination schedules and published results.
- Submit typed assignment answers and read marks and teacher feedback.
- Open Google Classroom for assignments linked by a teacher or administrator.
- Review fee balances, recorded payment history and receipts.
- Read campus announcements and account notifications.

### 👨‍👩‍👧 Parent

A family view built around the institution's verified parent-child links.

- See only linked children and switch between them.
- Follow the selected child's attendance, subjects, results and academic progress.
- Read assignment submissions and teacher feedback.
- Review fee balances, payment records and receipts.
- Read announcements and personal notifications.

The selected child controls the academic view. Parents cannot submit work for students, enter marks or create payment records.

### Permission summary

| Action | Admin | Teacher | Student | Parent |
|---|:---:|:---:|:---:|:---:|
| Manage accounts and academic setup | ✓ | — | — | — |
| Manage student/teacher/parent profiles | ✓ | — | — | — |
| View learner records | Campus | Assigned classes | Self | Linked children |
| Mark attendance | ✓ | Assigned classes | — | — |
| Create assignments | ✓ | Owned subjects | — | — |
| Submit typed assignment answers | Administration access | — | Self | — |
| Evaluate existing submissions | ✓ | Owned assignments | — | — |
| Schedule examinations | ✓ | — | — | — |
| Enter examination results | ✓ | Owned subjects | — | — |
| Record fee payments | ✓ | — | — | — |
| Read fee ledger | Campus | — | Self | Linked children |
| Publish announcements | ✓ | — | — | — |
| View notifications | Administrative access | Own | Own | Own |

---

## How the workflows connect

### 1. Request access → review → activate

1. A new learner selects **Request access** on the login page and enters their name, email and password.
2. The backend creates a **disabled STUDENT account**. Public registration cannot select a staff or administrator role.
3. The learner returns to login with their email prefilled and an approval-pending message. The password is not shown or stored in navigation state.
4. Active administrators receive an unread **Access request** notification containing the requester's name and email.
5. The administrator reviews the request and opens **Students → Add student**.
6. Entering the same requested email detects the pending account. The administrator completes the student profile and enrolment; the chosen password is preserved and a duplicate login is avoided.
7. Setup activates the account. The learner can sign in using the originally chosen email and password.

Teacher, parent and additional administrator accounts are created by an administrator. They do not obtain staff access through public registration.

### 2. Student onboarding and family linking

| Step | What the administrator provides | Result |
|---|---|---|
| Account | Name, email, role and an initial password for a new account | Disabled login until setup completes |
| Profile | Admission details for a student, employment details for a teacher, or guardian contact details | Account linked to its campus profile |
| Enrolment | Class, section, academic year and roll number | Student belongs to the right academic group |
| Family connection | Existing parent profile and relationship | Parent gains access to the verified linked child |
| Activation | Successful completion of the setup | User can enter the correct portal |

The guided form retains completed step identifiers during retries so a later failure does not create another login. Existing pending access requests can be reused during student setup.

### 3. Daily attendance

1. Administrator or assigned teacher opens **Attendance / Class attendance**.
2. Choose a class and attendance date.
3. Review every student's status: **Present, Absent, Late or Excused**.
4. Save the class register. The API accepts batches of 1–100 entries and checks every student's enrolment and staff access.
5. If one row in a batch is invalid, that batch rolls back. Duplicate student/class/date records and future attendance are rejected.
6. Students and parents see their permitted history; staff can filter records and export attendance.

**Register default:** rows without an existing mark initially show Present; staff must review them before saving. Unmarked days are not silently counted as present in dashboard analytics. The displayed attendance rate is `(Present + Late) ÷ all marked records`.

### 4. Assignments inside EduManage

**Teacher/Admin creates → Student submits → Teacher evaluates → Student/Parent reads feedback**

1. Create an assignment with title, instructions, class, subject, responsible teacher, deadline and maximum marks.
2. Students in that class see the task under **Assignments**.
3. A student opens the task, types an answer and selects **Submit my work**.
4. The student may update an unevaluated answer before the deadline.
5. The teacher opens **Student submissions**, enters marks and adds feedback. Marks cannot exceed the assignment maximum.
6. Reviewed submissions are locked for student editing. Students and linked parents can view the saved work and feedback.

Internal submission supports **text answers**. Binary PDF, document and photo uploads are not implemented in the internal form.

### 5. Assignments through Google Classroom

| Teacher/Admin | Student | Submission and marks |
|---|---|---|
| Create the task in Google Classroom, then paste its HTTPS assignment URL into EduManage's optional **Classroom url** field | Select **Open in Google Classroom** and use an authorized Google account already joined to the class | Managed in Google Classroom |

Only HTTPS links on `classroom.google.com` are accepted; embedded URL credentials and custom ports are rejected. Linked tasks use Classroom rather than EduManage's internal submission endpoint.

**This is a link integration.** File submissions, marks, feedback and submission status do not automatically synchronize into EduManage. Parents need access provided by the teacher. No Google Classroom API key or OAuth setup is needed for simple links. Leave the link empty to retain the internal typed-answer workflow.

### 6. Examination schedule → marks → results

1. Administrator schedules an examination with class, subject, date, start time, room and maximum marks.
2. Students, parents and teachers see the relevant schedule.
3. Administrator or a teacher assigned to that subject enters student marks and remarks.
4. The backend checks student enrolment, subject ownership and the permitted marks range.
5. Students see their results; parents see results for their linked children. Dashboards summarize academic performance from available results.

### 7. Fees → payment record → balance and receipt

1. Administrator creates a fee structure for a class, with amount and due date.
2. Enrolled students receive the associated assessed fee in the ledger.
3. Administrator records a payment with student, fee, amount, date, method and reference.
4. Positive partial payments are supported; payments exceeding the outstanding balance are rejected.
5. The ledger shows assessed, paid and outstanding values. Students and parents can review their permitted payment history and receipts.

Payment methods are **Cash, Bank transfer, UPI and Cheque**. These are records of payments received elsewhere; the application does not collect money through a payment gateway or reconcile bank transactions automatically.

### 8. Announcements and notifications

- Administrators post announcements for **Everyone** or a specific role audience.
- Account-targeted notifications appear in the addressed user's notification view.
- New access requests generate administrator notifications automatically.
- Users can mark accessible notifications as read; unread counts appear in the workspace header.
- Delivery is **in-app**. Email, SMS, WhatsApp and mobile push services are not connected.

## Dashboards and reports

| Portal | Useful dashboard information |
|---|---|
| Administrator | Student/teacher/class counts, marked attendance, recorded fee collections, academic records, upcoming exams and announcements |
| Teacher | Assigned classes and subjects, student count, submissions needing feedback, attendance trends and upcoming assessments |
| Student | Personal attendance, assignment follow-up, published result average, fee balance and assessment schedule |
| Parent | Selected-child attendance, assignments, results, fees and academic journey, plus a child switcher |

Class and date filters are available in staff overview/report views. Academic percentages normalize marks against each examination's maximum. CSV exports and printable views are available on supported screens. These are operational summaries of recorded data, not an assumed full timetable or a configurable GPA engine.

---

## Technology and architecture

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite 6, JavaScript, Tailwind CSS 4 with the supported Vite integration |
| Navigation and HTTP | React Router DOM, Axios |
| Forms and feedback | React Hook Form, Zod, Hook Form resolvers, React Hot Toast |
| UI and analytics | Lucide React, Recharts, React Helmet Async |
| Backend | Java 17, Spring Boot 3.5.7, Spring Web, Spring Security, Validation, Actuator |
| Persistence | Spring Data JPA for accounts; parameterized JDBC repository for academic resources |
| Authentication | JJWT and BCrypt password hashing |
| Database | PostgreSQL 17 |
| API documentation | Springdoc OpenAPI / Swagger UI |
| Tests | Vitest, React Testing Library, JUnit 5, Mockito, Spring Boot Test / MockMvc |
| Deployment | Gradle wrapper 8.14.3, Docker, Docker Compose and Nginx |

Exact package versions are declared in [frontend/package.json](frontend/package.json), [package-lock.json](frontend/package-lock.json) and [backend/build.gradle](backend/build.gradle). Dependency folders and build caches are excluded from the source ZIP.

```mermaid
flowchart TD
    UI["React: four role-based workspaces"] --> API["Spring REST API: JWT and validation"]
    API --> ACC["Accounts: JPA repository"]
    API --> ACAD["Academics: scoped JDBC repository"]
    ACC --> DB["PostgreSQL 17"]
    ACAD --> DB
```

The backend is organized into `controller`, `service`, `repository`, `entity`, `dto`, `security`, `config` and `exception` packages. Resource identifiers and editable fields are allowlisted through shared metadata. The academic service applies scope checks, business validation and transactions before records are returned or changed.

### Request path

**React page → Axios request → JWT/security filter → controller/service → scoped repository → PostgreSQL → safe response DTO.** Frontend route guards improve navigation; the backend remains the authority for permissions.

## Database and demonstration data

**Database:** `edumanage_db` · **Model:** one institution per installation.

| Area | Tables |
|---|---|
| Identity and people | `users`, `roles`, `students`, `teachers`, `parents`, `student_parents` |
| Academic setup | `institutions`, `academic_years`, `classes`, `sections`, `subjects`, `enrolments` |
| Classroom work | `attendance`, `assignments`, `assignment_submissions` |
| Examinations | `examinations`, `examination_results` |
| Fees | `fee_structures`, `fee_payments` |
| Communication | `announcements`, `notifications` |

Profiles link uniquely to user accounts. Enrolments connect a student, class, section and academic year. Family links connect parents and children. Assignment submissions, results and attendance use uniqueness constraints to prevent duplicate records. Foreign keys protect related records, and indexes support common lookups. Operational records include created/updated timestamps; these are not a full immutable audit-event history.

### Fictional demo campus

| Students | Teachers | Parents | Classes | Subjects | Attendance records |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **50** | **10** | **20** | **5** | **10** | **1,000** |

The seed also includes assignments, submissions, examinations, results, fees, payment records, announcements and notifications. Dates belong to academic year **2026–2027**; review deadlines and examination dates before demonstrating the application at a later date.

- [Schema and constraints](database/schema.sql)
- [Fictional seed data](database/seed.sql)
- [Existing-installation Classroom upgrade](database/migrations/001_assignment_classroom_link.sql)

---

## Getting started

### Option A — Docker Compose

This is the shortest setup path. Install Docker Desktop or Docker Engine with Compose v2, start it, and allow roughly 4 GB of available memory. Initial builds require access to npm, Maven Central, the Gradle distribution host and container registries.

**1. Extract the ZIP and open a terminal in the `edumanage` folder.**

**2. Create your environment file.**

Windows CMD:

```cmd
copy .env.example .env
```

macOS / Linux:

```bash
cp .env.example .env
```

**3. Edit `.env`.** Set a unique `DB_PASSWORD` and a random `JWT_SECRET` of at least 32 characters. Keep `DEMO_MODE=true` only for the fictional demonstration. Do not commit `.env`.

**4. Build and start.**

```bash
docker compose up --build -d
docker compose logs -f backend
```

**5. Open the application after the backend starts.**

| Service | Local URL |
|---|---|
| EduManage | http://localhost:3000 |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| Health endpoint | http://localhost:8080/actuator/health |

Stop services with `docker compose down`. The named PostgreSQL volume preserves records. Adding `-v` removes that volume and its data; it is not a routine restart command.

The schema initializes only on the first database-volume creation. Demo records are inserted only when `DEMO_MODE=true` and there are no user accounts. Changing the flag to false does not delete an existing demo dataset.

### Option B — Local development without Docker

#### Required software

| Software | Requirement | Verify |
|---|---|---|
| Java | Full JDK 17, with `JAVA_HOME` and PATH configured | `java -version` and `javac -version` |
| Node.js | Node 22.12+ or Node 24 (verified runtime) | `node --version` and `npm --version` |
| PostgreSQL | 17, service running and credentials available | `psql --version` |
| Gradle | Included wrapper; global Gradle is unnecessary | `gradlew.bat --version` / `./gradlew --version` |

Install a JDK from [Eclipse Temurin](https://adoptium.net/temurin/releases/?version=17), Node from [nodejs.org](https://nodejs.org/), and PostgreSQL from [postgresql.org](https://www.postgresql.org/download/). Reopen your terminal after changing PATH. On Windows, `where java` helps identify an older Java installation taking precedence.

#### 1. Create the database

Using an administrator connection in psql or pgAdmin, create an application user and database:

```sql
CREATE USER edumanage WITH PASSWORD 'your-unique-database-password';
CREATE DATABASE edumanage_db OWNER edumanage;
```

Connect to **edumanage_db as edumanage**, then apply the schema from the project root:

```bash
psql -h localhost -U edumanage -d edumanage_db -v ON_ERROR_STOP=1 -f database/schema.sql
```

For fictional demo data, choose **one** of these approaches:

- Run `database/seed.sql` once on the empty schema, or
- Start the backend with `DEMO_MODE=true` and let its empty-user-table bootstrap load the seed.

Manual seeding command:

```bash
psql -h localhost -U edumanage -d edumanage_db -v ON_ERROR_STOP=1 -f database/seed.sql
```

Do not reapply schema or seed scripts over a populated installation.

#### 2. Configure and start Spring Boot

Spring Boot reads process environment variables. A manually launched backend does **not** automatically import a `.env` file.

<details>
<summary><strong>Windows CMD</strong></summary>

From the project root:

```cmd
cd backend
set "DB_URL=jdbc:postgresql://localhost:5432/edumanage_db"
set "DB_USER=edumanage"
set "DB_PASSWORD=your-unique-database-password"
set "JWT_SECRET=replace-with-a-random-secret-of-at-least-32-characters"
set "CORS_ORIGINS=http://localhost:5173,http://localhost:3000"
set "DEMO_MODE=true"
gradlew.bat bootRun
```

Replace the password and JWT placeholder before running. Keep this terminal open.

</details>

<details>
<summary><strong>PowerShell</strong></summary>

```powershell
cd backend
$env:DB_URL='jdbc:postgresql://localhost:5432/edumanage_db'
$env:DB_USER='edumanage'
$env:DB_PASSWORD='your-unique-database-password'
$env:JWT_SECRET='replace-with-a-random-secret-of-at-least-32-characters'
$env:CORS_ORIGINS='http://localhost:5173,http://localhost:3000'
$env:DEMO_MODE='true'
.\gradlew.bat bootRun
```

</details>

<details>
<summary><strong>Bash — macOS / Linux</strong></summary>

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials, random JWT secret and demo choice.
set -a
source .env
set +a
chmod +x gradlew
./gradlew bootRun
```

If you did not seed manually and want demo records, set `DEMO_MODE=true` before starting. Otherwise use the clean-institution setup below.

</details>

Canonical backend configuration: [backend/src/main/resources/application.yml](backend/src/main/resources/application.yml). Default backend port is **8080**; `PORT` overrides it.

#### 3. Start React in a second terminal

From the project root:

```bash
cd frontend
npm ci
npm run dev
```

Open **http://localhost:5173**. The Vite development server proxies `/api` to the backend on port 8080.

If changing the API path, copy `frontend/.env.example` to `frontend/.env` and configure `VITE_API_URL`. Vite environment values are build-time frontend settings and must not contain secrets.

#### 4. Build for deployment

```bash
# In frontend/
npm run build

# In backend/ — macOS / Linux
./gradlew clean test
./gradlew build
```

Windows CMD uses `gradlew.bat clean test` and `gradlew.bat build`.

Build outputs are `frontend/dist/` and `backend/build/libs/edumanage-1.0.0.jar`. `npm run preview` serves frontend assets only; use Docker/Nginx or a configured reverse proxy for a complete frontend/API deployment.

### Configuration reference

| Variable | Used by | Purpose |
|---|---|---|
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | Backend | PostgreSQL connection; Compose supplies its internal DB URL and user |
| `JWT_SECRET` | Backend | Signing secret, at least 32 characters |
| `CORS_ORIGINS` | Backend | Comma-separated permitted frontend origins |
| `PORT` | Backend | HTTP port, default 8080 |
| `DEMO_MODE` | Backend | Seed fictional data only when the user table is empty |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Backend | Bootstrap an administrator for a clean installation |
| `WEB_PORT` | Compose | Published frontend port, default 3000 |
| `VITE_API_URL` | Frontend | API base path, default `/api` |
| `VITE_SHOW_DEMO_LOGINS` | Frontend | Optional fictional-demo shortcut buttons; hidden by default |

Environment examples are included at [project root](.env.example), [backend](backend/.env.example) and [frontend](frontend/.env.example). Enabling frontend demo buttons alone does not create database accounts. Compose does not expose a special build argument for this flag; normal demo credentials work through the sign-in form.

## Demo accounts

**Shared fictional-demo password:** `EduDemo@2026`

| Portal | Email | Seeded experience |
|---|---|---|
| Administrator | `admin@edumanage.demo` | Aarav Shah; campus-wide access |
| Teacher | `teacher@edumanage.demo` | Anjali Desai; Grade 8 Mathematics and its students |
| Student | `student@edumanage.demo` | Aanya Sharma; Grade 8 |
| Parent | `parent@edumanage.demo` | Sunita Patel; Aanya, Nisha and Pihu across three classes |

Additional accounts use `teacher2`…`teacher10`, `parent2`…`parent20` and `student2`…`student50` at `@edumanage.demo`, with the same demo password. These credentials are intentionally public and belong only to fictional records.

## First institution setup

1. Use a fresh database. Apply the schema, without the fictional seed.
2. Set `DEMO_MODE=false`, `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 12 characters. Bootstrap creates the administrator only if no users exist.
3. Sign in and configure institution details and an academic year under **Campus setup**.
4. Create classes and their sections.
5. Add teacher and parent accounts/profiles through the guided people workflows.
6. Assign subjects to classes and teachers.
7. Add students with the correct class, section, academic year and roll number, or finish their pending access requests.
8. Create and verify parent-child family connections.
9. Configure fee structures, exam schedules and announcements.
10. Verify each portal using institution-approved sample accounts before onboarding real users.

For an older installation without the Classroom column, back up the database and apply:

```bash
psql -h localhost -U edumanage -d edumanage_db -v ON_ERROR_STOP=1 -f database/migrations/001_assignment_classroom_link.sql
```

Fresh installations already include this column in the base schema.

---

## API overview

**Base:** `http://localhost:8080/api` · **Swagger:** `http://localhost:8080/swagger-ui.html`

| Method | Route | Purpose |
|---|---|---|
| POST | `/auth/login` | Email/password → JWT and safe account data |
| POST | `/auth/register` | Create a disabled student access request |
| GET | `/auth/me` | Current account |
| POST | `/auth/password` | Change password with current-password verification |
| GET / POST / PUT | `/users`, `/users/{id}` | Administrator account management |
| GET / POST | `/records/{module}` | Scoped list or validated create |
| GET / PUT / DELETE | `/records/{module}/{id}` | Scoped detail, update or administrator delete |
| POST | `/attendance/bulk` | Validate/save an attendance batch atomically |
| GET | `/fee-ledger` | Scoped assessed, paid and outstanding fees |
| GET | `/dashboard` | Scoped dashboard datasets |
| POST | `/notifications/{id}/read` | Mark an accessible notification read |

Resource modules include people, academic setup, attendance, assignments/submissions, examinations/results, fees/payments and messages. List endpoints support pagination, safe sorting, search and applicable class/student/date filters. Login tokens can be entered in Swagger's **Authorize** dialog.

For request fields, examples, scope rules and error responses, see [API_DOCUMENTATION.md](documentation/API_DOCUMENTATION.md).

## Security and access

- Passwords are stored as BCrypt hashes; account responses do not expose password hashes.
- Bearer JWTs expire after **one hour**. The server checks the account's current role and enabled status.
- Frontend route guards and backend permissions are both present.
- Parent access is restricted to verified family links, even when filters or IDs are changed.
- Teacher attendance and assessment actions are checked against assigned classes/subjects.
- Public registration always requests a disabled student account.
- Editable resource fields, module names and sort fields are allowlisted; SQL values are parameterized.
- Validation covers relationships, dates, marks, payment amounts, duplicates and Classroom links.
- CORS is configured through explicit permitted origins.

An administrator can reset an account password through account management. Email password reset, refresh tokens and a token-revocation store are not included. An already-issued JWT remains valid until expiry unless the account is disabled; changing a password alone does not revoke that token.

## Tests and verification

**Recorded application verification: 24 November 2026.** This documentation/screenshot update does not represent a new full application test run.

| Check | Recorded result |
|---|---|
| Frontend — Vitest / React Testing Library | **29 passed** across 7 files |
| Backend — JUnit 5 / Mockito / Spring Boot | **37 passed**, no failures; final Gradle run and a separate JUnit Platform run |
| Frontend production build | Passed |
| `./gradlew clean test build` | Passed; Java 17 executable Spring Boot JAR produced |
| PostgreSQL 17.6 schema and seed | Passed twice |
| Classroom database upgrade | Passed, including repeat application |
| Compose configuration and referenced files | Static checks passed |
| Docker image build and Compose startup | **Not executed** — Docker engine was unavailable |

Coverage includes authentication and role restrictions, parent-child isolation, student onboarding, access-request notices, attendance rollback, assignment submission/evaluation, result limits, fee validation, connection recovery, loading states and Classroom-link safety.

Reproduce frontend checks in `frontend/`:

```bash
npm ci
npm run test
npm run build
```

Reproduce backend checks in `backend/`:

```bash
./gradlew clean test
./gradlew build
```

Backend automated tests use **H2 in PostgreSQL compatibility mode**. Real PostgreSQL schema/seed checks are recorded separately. Full logs, JUnit XML and the distinction between Java delivery evidence and the separate hosted-demo API checks are in [TESTING_REPORT.md](documentation/TESTING_REPORT.md) and [verification/results](verification/results).

The release manifest records source checksums for this delivered snapshot; it is not an independent security, load, accessibility or institution-acceptance certification.

## Project structure

| Path | Contents |
|---|---|
| `frontend/src/components/` | Reusable authentication and form components |
| `frontend/src/pages/` | Public pages, login and registration request |
| `frontend/src/workspace/` | Portal shell, dashboards and module workflows |
| `frontend/src/context/` | Authentication/session context |
| `frontend/src/services/` | Axios client and record loading |
| `frontend/src/utils/` | Navigation and resource field definitions |
| `frontend/src/test/` | Frontend component/workflow tests |
| `backend/src/main/java/com/axiom/edumanage/` | Controllers, services, repositories, entities, DTOs, security, configuration and exception handling |
| `backend/src/main/resources/` | Application configuration, metadata and demo seed |
| `backend/src/test/` | JUnit/Mockito integration/unit tests and test database resources |
| `backend/gradle/`, `gradlew`, `gradlew.bat` | Reproducible Gradle wrapper |
| `database/` | PostgreSQL schema, seed and migration |
| `docker/`, `docker-compose.yml` | Deployment configuration |
| `documentation/` | Guides, API details, reports and screenshots |
| `verification/` | Acceptance helpers, retained results and source checksum manifest |
| `START_HERE.md` | Short initial run guide |

## GitHub upload

Upload the **contents of the extracted `edumanage` folder**, keeping `README.md` and `documentation/` together at the repository root. The relative screenshot links below will then render on GitHub.

From CMD inside that folder:

```cmd
git init
git add .
git status
git commit -m "Initial commit: EduManage school and college portal"
git branch -M main
```

Create an empty GitHub repository, use its exact **remote URL** with `git remote add origin`, then run `git push -u origin main`. Check staged files before committing: include `.env.example`, the lockfile, wrapper, documentation and screenshots; exclude real `.env` files, credentials, `node_modules` and build caches.

Uploading stores source code. It does not deploy the Java/PostgreSQL application.

## Troubleshooting

| Symptom | What to check |
|---|---|
| Login cannot reach the API | Start the backend; check the health endpoint, Vite proxy/Nginx routing and `VITE_API_URL` |
| Incorrect email/password on a fresh demo | Confirm seed data loaded, `DEMO_MODE` choice and the exact demo credentials |
| A new account cannot sign in | Complete its student profile/enrolment and administrator activation; public requests remain disabled |
| User signs in but has no academic data | Check the profile-to-user link, enrolment, teacher subject assignment or parent-child relationship |
| Parent cannot see a child | Administrator must create and verify the family connection; changing a frontend filter cannot grant access |
| JDK/Gradle error | Confirm `java -version`, `javac -version`, `JAVA_HOME`, and access to Gradle/Maven downloads |
| Database connection refused | Start PostgreSQL and verify host, port, database name, username and password |
| CORS error after changing ports/domain | Update the exact permitted origin in `CORS_ORIGINS` |
| Classroom column is missing after upgrading | Apply the supplied migration to the existing database before starting this version |
| Classroom opens but access is denied | Use a Google account joined to the correct class; Google enforces its own membership permissions |
| Assignments or exams look old | Review the fictional seed's dates and update deadlines for the current demonstration |
| `npm run preview` loads UI but no records | It serves build assets only; configure API routing or use Docker/Nginx |
| Screenshots do not appear on GitHub | Upload `documentation/screenshots/` with the README and preserve filenames/case |

## Current scope and extension points

| Included now | Separate future work |
|---|---|
| One institution per deployment | Multi-tenant SaaS and subscription billing |
| Typed answers and optional Classroom links | Internal binary uploads and automatic Classroom synchronization |
| Manual fee/payment records | Payment gateway and bank reconciliation |
| In-app notifications | Email, SMS, WhatsApp and push delivery |
| Account/profile/academic management | Admissions CRM, timetable builder, library, hostel, transport, payroll and biometric integrations |
| Audit timestamps | Immutable audit-event history |
| Scoped small-institution dashboards | High-volume aggregate-query optimization and load testing |

Before real deployment, configure institution data, unique secrets, allowed origins, HTTPS/domain routing, backups and restore procedures. Complete the institution's data, retention, training and acceptance requirements using the [deployment checklist](documentation/DEPLOYMENT_CHECKLIST.md).

## Documentation and contact

| Document | Use it for |
|---|---|
| [START_HERE.md](START_HERE.md) | Short Docker setup and demo credentials |
| [API documentation](documentation/API_DOCUMENTATION.md) | Endpoints, payloads and access rules |
| [Demo walkthrough](documentation/DEMO_WALKTHROUGH.md) | A guided institution demonstration |
| [Design and workflow notes](documentation/REDESIGN_NOTES.md) | Navigation and workspace design |
| [Dependency notes](documentation/DEPENDENCIES.md) | Dependency context |
| [Testing report](documentation/TESTING_REPORT.md) | Executed checks and verification limits |
| [Deployment checklist](documentation/DEPLOYMENT_CHECKLIST.md) | Institution handover and operational setup |
| [Delivery notes](documentation/DELIVERY_NOTES.md) | Package contents and feature boundaries |

**Built for AXIOM INFOTECH** · [axiom-infotech.com](https://axiom-infotech.com) · [connect@axiom-infotech.com](mailto:connect@axiom-infotech.com)

---

## Portal screenshots

Actual captures of the packaged React interface, using its supplied fictional SQL data in a local read-only documentation preview. These images illustrate the UI; they are not a new end-to-end Java/PostgreSQL test run. Capture details are in the [screenshot notes](documentation/screenshots/README.md). Click an image to open it at full size.

<details>
<summary><strong>Login and portal selection</strong></summary>

[![EduManage login and four demo portals](documentation/screenshots/00-login.jpg)](documentation/screenshots/00-login.jpg)

</details>

### 🏫 Administrator portal

Campus-wide counts, attendance trends, recorded fee collections, quick actions and notices.

[![EduManage administrator dashboard](documentation/screenshots/01-admin-dashboard.jpg)](documentation/screenshots/01-admin-dashboard.jpg)

<details>
<summary><strong>Student management</strong></summary>

Searchable learner cards with class, admission details and attendance summaries.

[![Administrator student management](documentation/screenshots/02-admin-students.jpg)](documentation/screenshots/02-admin-students.jpg)

</details>

### 👩‍🏫 Teacher portal

Assigned classes, student count, work awaiting evaluation and teaching shortcuts.

[![EduManage teacher dashboard](documentation/screenshots/03-teacher-dashboard.jpg)](documentation/screenshots/03-teacher-dashboard.jpg)

<details>
<summary><strong>Class attendance register</strong></summary>

Class/date selection and explicit status controls for each learner.

[![Teacher class attendance register](documentation/screenshots/04-teacher-attendance.jpg)](documentation/screenshots/04-teacher-attendance.jpg)

</details>

### 🎒 Student portal

Personal attendance, assignments, academic average, fee balance and upcoming assessments.

[![EduManage student dashboard](documentation/screenshots/05-student-dashboard.jpg)](documentation/screenshots/05-student-dashboard.jpg)

<details>
<summary><strong>Assignments and feedback</strong></summary>

Subject cards show instructions, deadline, marks and the learner's submission state.

[![Student assignments view](documentation/screenshots/06-student-assignments.jpg)](documentation/screenshots/06-student-assignments.jpg)

</details>

### 👨‍👩‍👧 Parent portal

A selected child's learning journey, with child switching and a family-specific overview.

[![EduManage parent dashboard](documentation/screenshots/07-parent-dashboard.jpg)](documentation/screenshots/07-parent-dashboard.jpg)

<details>
<summary><strong>Multiple linked children</strong></summary>

The fictional parent account has three children across different classes.

[![Parent linked-child profiles](documentation/screenshots/08-parent-children.jpg)](documentation/screenshots/08-parent-children.jpg)

</details>
