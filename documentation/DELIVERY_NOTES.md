# Delivery contents

The `edumanage/` folder is the requested Java/PostgreSQL project, with the redesigned React interface reviewed during development.

- `frontend/`: React 18, Vite, Tailwind, React Router, Axios, Lucide, React Hook Form, Zod, toast messages, Recharts and Helmet. Includes package.json, package-lock.json, tests and a Dockerfile.
- `backend/`: Java 17 / Spring Boot 3.5.7, Gradle wrapper, Web, Security, JWT, Validation, JPA for accounts, parameterized JDBC for academic records, Actuator, OpenAPI, Lombok and JUnit/Mockito tests.
- `database/`: PostgreSQL 17 schema, fictional seed data and the optional Classroom-link upgrade migration.
- `docker-compose.yml`, Nginx configuration and environment examples.
- `documentation/` and `verification/`: setup, API details, demo walkthrough, deployment checklist, test results and source checksum manifest.

## Four portals

Administrators manage accounts, people, academic setup, attendance, assignments, exams/results, fee structures/payment records, announcements and reports. Teachers work with assigned classes, attendance, assignments/evaluation and marks. Students see their learning, attendance, assignments/results, fees and notifications. Parents switch among their linked children and view each child's academic and fee information.

New access requests return to login and create unread administrator notifications. Requested student accounts remain disabled until profile setup and administrator activation.

## Assignment choices

Without a Classroom link: students type answers in EduManage, teachers evaluate them, and parents can read linked-child submissions and feedback.

With a Classroom link: the assignment opens Google Classroom for submission, attachments and evaluation. A Google account and class membership are required. Marks, feedback and submission status do not automatically synchronize with EduManage. No Classroom API credentials are needed for this link-only option.

## Configuration

Set database credentials and a random JWT secret in `.env`, choose permitted CORS origins, and replace fictional institution details. Use DEMO_MODE=true only for the fictional demonstration. For production, use a clean database and the administrator bootstrap instructions in README.md. Configure HTTPS, backups and your institution's access and retention requirements before using real records.

Dependencies are declared in manifests and lockfiles; node_modules, build caches, local passwords and developer toolchains are intentionally excluded from the ZIP. Docker and non-Docker execution instructions are in README.md. The hosted GPT review is a separate JavaScript/D1 demonstration; this ZIP's backend is the requested Java/PostgreSQL implementation.
