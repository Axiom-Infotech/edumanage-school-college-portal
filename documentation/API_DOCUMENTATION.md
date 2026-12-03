# EduManage API

Base URL: `http://localhost:8080/api`. Interactive API: `/swagger-ui.html`.
Login first and enter the returned token in Swagger's **Authorize** dialog. Bearer JWTs expire after one hour. The server reads the current user role and enabled status on every request. No sensitive user entity is returned.

## Authentication and accounts
| Method | Path | Purpose |
|---|---|---|
| POST | /auth/login | `{email,password}` → `{token,user:{id,name,email,role}}` |
| POST | /auth/register | `{name,email,password}` → disabled STUDENT account awaiting administrator activation |
| GET | /auth/me | Current account DTO |
| POST | /auth/password | `{currentPassword,newPassword}` |
| GET | /users | ADMIN only; page, size, search |
| POST | /users | ADMIN only; `{name,email,role,enabled,password}` |
| PUT | /users/{id} | ADMIN only; update account or reset password; blank password preserves existing hash |

## Academic and administration resources
For each module below, these endpoints are implemented:
- `GET /records/{module}`: paginated list, scoped to the caller.
- `GET /records/{module}/{id}`: detail, with the same access restrictions.
- `POST /records/{module}`: create with allowed role.
- `PUT /records/{module}/{id}`: full editable-field replacement with validation.
- `DELETE /records/{module}/{id}`: administrator only; foreign keys prevent orphaning records.

Modules: institutions, academic_years, classes, sections, subjects, students, teachers, parents, student_parents, enrolments, attendance, assignments, assignment_submissions, examinations, examination_results, fee_structures, fee_payments, announcements, notifications.

Fields and field types are defined in `backend/src/main/resources/resources.json` and mirrored by the frontend form metadata. This is a deliberate resource-oriented API: one controller dispatches only allowlisted resource identifiers; input values are parameterized SQL. JPA manages accounts and a dedicated JDBC repository manages relational academic records. Payloads and page DTOs never expose password hashes.

List parameters: `page` (zero-based), `size` (1–100), `search` (text fields), `sort` (allowlisted field), `direction` (asc/desc), `classId`, `studentId`, `from`, `to`. Date filters use the first date field in the resource; otherwise created_at. Responses: `{items,total,page,size}`.

`GET /dashboard` accepts classId, studentId, from, to and returns scoped dashboard datasets. Date filters apply to attendance dates, result creation dates and payment dates. Dashboards show marked attendance, not assumed attendance on unmarked days.

## Example attendance request
```http
POST /api/records/attendance
Authorization: Bearer <token>
Content-Type: application/json

{"student_id":1,"class_id":1,"attendance_date":"2026-11-21","status":"PRESENT"}
```
Allowed statuses: PRESENT, ABSENT, LATE, EXCUSED. Duplicate student/class/date entries are rejected.

## Access rules
- ADMIN manages all records and links profiles to user accounts.
- TEACHER sees assigned classes and students; marks attendance for those classes, creates assignments for owned subjects, evaluates existing submissions and enters owned-subject examination results.
- STUDENT sees personal records and class information; submits text assignment answers for self only before the due date. Submitted marks/feedback are ignored. Evaluated submissions cannot be edited.
- PARENT sees only linked children, their records, and their class information. Parent filtering cannot broaden scope.
- Announcements use ALL or a role audience. Notifications are restricted to the addressed account.

## Errors
`400` invalid values or business rules; `401` missing/invalid credentials; `403` disallowed action; `404` missing or out-of-scope record; `409` duplicate or referenced record conflict. Error bodies contain a safe `message`. Do not depend on SQL exception details.

## Classroom and fee workflows
- `POST /attendance/bulk`: array of 1–100 attendance objects; optional `id` updates an existing row. The entire batch is transactional and every row is independently checked for class access and enrolment.
- `GET /fee-ledger`: per-student assessed, paid and outstanding amounts. Available to ADMIN, STUDENT and PARENT within their student scope.
- `POST /notifications/{id}/read`: marks an accessible notification read.

## Classroom assignment links

The assignments resource accepts optional `classroom_url`: an HTTPS link on classroom.google.com without URL credentials or a custom port. It is returned with assignment details to authorized roles. Linked assignments use Classroom for submission and evaluation; the internal assignment_submissions endpoint rejects those tasks. An empty link retains typed submissions. No automatic Google API synchronization is included. Existing databases must apply database/migrations/001_assignment_classroom_link.sql.
