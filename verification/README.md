# Additional acceptance checks

Run these only against a disposable demo instance; they create and modify fictional records.

- API: Python 3 standard library only. Run `python api_acceptance.py`; defaults to http://localhost:8080/api. Override API_BASE if necessary.
- Browser: run backend and Vite at ports 8080 and 5173; install Playwright in this directory with `npm install --no-save playwright`, then `npx playwright install chromium`, then `node browser_acceptance.cjs`. The script signs into all four demo roles, opens admin modules, creates an announcement and assignment, submits/evaluates work, saves class attendance and checks the mobile layout. It creates local screenshots for your review.
- Scripts expect the included fictional accounts and dates. Use a freshly seeded disposable database for each API acceptance run because duplicate marks/payments/attendance are intentionally prevented.
- Browser script uses a December 2026 assignment deadline; move it into the future when running later.
- Backend service tests remain the primary repeatable, isolated automated suite. Browser checks are smoke/acceptance tests, not an exhaustive accessibility or cross-browser certification.
