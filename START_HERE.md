# EduManage — AXIOM INFOTECH

This ZIP contains the React frontend, Java 17 / Spring Boot backend, PostgreSQL 17 schema and fictional sample data, Gradle wrapper, npm lockfile, tests, Docker Compose, Nginx and documentation.

1. Install Docker Desktop and start it.
2. Extract the ZIP and open a terminal in the `edumanage` folder.
3. Copy `.env.example` to `.env`, set unique `DB_PASSWORD` and `JWT_SECRET` values, and retain `DEMO_MODE=true` for a fictional demonstration.
4. Run `docker compose up --build -d`.
5. Open http://localhost:3000.

Demo password for every role: `EduDemo@2026`.

- Admin: admin@edumanage.demo
- Teacher: teacher@edumanage.demo
- Student: student@edumanage.demo
- Parent: parent@edumanage.demo

Read README.md for installation without Docker, Java/Node/PostgreSQL setup, database creation, testing and Swagger. Read documentation/TESTING_REPORT.md for executed checks and limits. Docker execution itself was not available for verification here. Source dependencies are declared and locked; node_modules, local secrets and build caches are excluded.

Optional Classroom links open Google's Classroom website; they do not synchronize marks or submission status. Typed answers remain available for assignments without a Classroom link.

Before real student data: institution configuration, HTTPS deployment, secrets, backups and institution acceptance remain necessary. See documentation/DEPLOYMENT_CHECKLIST.md.
