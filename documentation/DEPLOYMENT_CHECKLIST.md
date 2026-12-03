# Institution handover checklist

This is a pilot software delivery, not an assertion that the receiving school's production environment has been deployed or audited.

## Before loading real data
- Agree institution name, academic year structure, permissions, privacy notice, retention, backup schedule and responsible administrator.
- Use a fresh PostgreSQL database with DEMO_MODE=false. Never mix fictional and real pupil records.
- Generate a unique database password, JWT secret and administrator password. Keep .env out of source control.
- Deploy behind HTTPS at the institution domain; keep PostgreSQL private and backend port 8080 bound to localhost/internal networking. Restrict Swagger and management access to operators.
- Configure the exact CORS origin when frontend/API are separated; the included Nginx deployment uses same-origin API calls.
- Test backup AND restore. Example: `docker compose exec -T db pg_dump -U edumanage edumanage_db > backup.sql`. Store encrypted backups separately. Restore into an empty validation database, not directly into production.
- Run dependency vulnerability scanning and review current vendor security patches before handover. Package versions are locked for reproducibility, not permanently guaranteed secure.
- Agree support, monitoring, availability and recovery expectations. Set resource limits appropriate to institution size after load testing.

## Acceptance checks with institution staff
1. Create representative accounts, classes, enrolments and family connections.
2. Confirm each parent sees exactly the expected children, including parents with children in different classes.
3. Confirm each teacher can modify only assigned-class attendance and owned-subject work.
4. Validate fees, partial payments, correction policy and outstanding balances against known examples.
5. Validate result rules, marking maxima, deadlines and attendance statuses with academic staff.
6. Exercise mobile workflows, accessibility, actual school browser versions and realistic record volumes.
7. Confirm exports, backup recovery, account offboarding and administrator password-reset procedures.
8. Sign off gaps and institution-specific customizations before moving from pilot to live operations.

## Operations
- `docker compose logs backend` for startup/API errors; `docker compose ps` for containers.
- Health: `/actuator/health`.
- Keep PostgreSQL storage durable and backed up. Updating containers should not remove the named volume.
- Upgrade through a staging deployment. The initial SQL scripts are bootstrap scripts, not a migration framework; use reviewed migrations for subsequent schema changes.
- Nginx limits login/registration request rates. If the backend is exposed separately, enforce equivalent rate limiting at that ingress.
- A full tamper-evident audit log, MFA, central session revocation, email verification/recovery, automated observability and enterprise load testing are future hardening work.
