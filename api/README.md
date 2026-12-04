# AssistantHub API foundation (PR #2–#8)

This is an **isolated, not-yet-deployed backend**. PR #8 enforces loopback-only `API_HOST` (127.0.0.1, ::1 or localhost) and adds API-wide no-store, nosniff, frame-deny, no-referrer, deny-by-default JSON CSP and Permissions-Policy response headers, including error responses. **Public API hosting is blocked pending a separate reviewed architecture.** The public GitHub Pages build continues using local/mock browser data; local development may opt into the authenticated API mode with an explicit non-secret API origin. The implemented endpoints are:

- GET /api/health/live: 200 { "status": "ok" } even when DB is unavailable.
- GET /api/health/ready: 200 when MySQL responds, otherwise 503 { "status": "unavailable" }.
- GET /api/candidates: synthetic candidate list with server query `q` (name/role/skills), `role`, `availability`, `rate` (all/under40/40to60/over60), `sort` (nameAsc/rateAsc/rateDesc), `page` (1–1000), `pageSize` (1–96); returns { items, page, pageSize, total }.
- GET /api/candidates/:id: minimal synthetic candidate detail by UUID; 400 for malformed IDs, 404 for missing records.
- GET /api/candidates/:id/application: JWT-protected candidate-to-application lookup, returning { id, candidateId, status, version, updatedAt }; no fabricated ID assumptions.

Candidate discovery is **protected by Bearer JWT with server-validated RBAC** and returns synthetic-only fields. POST /api/auth/login exchanges operator-provisioned credentials for a 15-minute access token; GET /api/auth/me returns the authenticated identity; GET /api/admin/users/summary is admin-only and returns aggregate counts. The backend additionally implements:
- `GET /api/applications/:id` — authenticated Viewer/Recruiter/Admin application status and version.
- `POST /api/applications/:id/transitions` — Recruiter/Admin only; compare-and-swap status/version, audit event, and durable idempotency record in one InnoDB transaction; requires UUID-v4 Idempotency-Key and supports committed-response replay. Terminal Hired/Rejected may not change in this MVP.
- `GET /api/applications/:id/audit-events` — authenticated paginated audit history, stable ordering, server-owned actor/timestamp/request ID.

The optional React API mode **now renders authenticated workflow controls and server-sourced audit history** in PR #6, without changing local/mock modes. Candidate-to-application discovery is available through `GET /api/candidates/:id/application` and returns the real application status/version/ID. See [PR #5 workflow design](../docs/workflow-audit-pr5.md). Do not expose this unfinished service publicly or use real candidate data.

## Local setup (Node 20.19+ / 22.12+, Docker)

From the repository root:

1. Run docker compose up -d mysql (the dev database binds only to 127.0.0.1:3307).
2. Copy api/.env.example to api/.env; local-only example credentials must never be used for real deployments. After MySQL is healthy, copy its public key through the trusted local Docker control plane: `docker compose cp mysql:/var/lib/mysql/public_key.pem api/.mysql-public-key.pem`. Keep `DB_SERVER_PUBLIC_KEY_FILE` set to this file (relative to `api/` for npm --prefix commands, or use an absolute path). Repeat the copy if the MySQL volume or RSA key changes. Never copy the private key or obtain the public key over an unauthenticated network connection.
3. Run commands below from the root, using the values in api/.env as your environment. Node supports --env-file, but npm does not automatically load api/.env.
4. Run npm ci --prefix api.
5. Run npm run db:migrate --prefix api and npm run db:seed --prefix api (both are safe to repeat on the same healthy schema). Do not expose MySQL or API to non-loopback clients.
6. Run npm start --prefix api and open http://127.0.0.1:3100/api/health/live and /api/health/ready.

Example Unix/macOS shell for the commands in steps 4–6:

    set -a
    . api/.env
    set +a
    npm ci --prefix api
    npm run db:migrate --prefix api
    npm run db:seed --prefix api
    npm start --prefix api

Set `API_CORS_ORIGIN=http://127.0.0.1:3000` for the local frontend origin; other browser origins get no CORS access. Also set `AUTH_JWT_SECRET` to a unique, random 32+ byte value (never commit or expose it). Run `npm run user:provision --prefix api` with `BOOTSTRAP_USER_EMAIL`, `BOOTSTRAP_USER_ROLE` and `BOOTSTRAP_USER_PASSWORD` in your *private* environment to provision a user; no default login is seeded. See [security-auth-pr4.md](../docs/security-auth-pr4.md) for the full safe workflow. Run Vite with `VITE_ASSISTANTHUB_API_BASE_URL=http://127.0.0.1:3100` to enable the optional authenticated workflow browser; do not put passwords or tokens in Vite variables. Use only the synthetic seed; no actual candidate PII is returned. Follow [PR #6 hiring UI and failure recovery](../docs/hiring-ui-pr6.md): Viewer read-only, Recruiter/Admin writes, 409 version conflict requires refresh, and unknown outcome permits an explicit retry with the exact original idempotency key and payload.

Run `npm run db:prune-idempotency --prefix api` only as an operator-approved manual retention cleanup for expired completed records (max 500 per invocation), after a backup/retention review. See [PR #7 retention policy](../docs/idempotency-pr7.md).

To run database-backed tests locally (use only a disposable database), set NODE_ENV=test and run npm test --prefix api. The GitHub Actions api-ci.yml job provisions isolated MySQL and runs migration twice, seed twice, authentication and HTTP security-header tests, real concurrent/idempotency tests and a DB integration test, plus a **blocking production-only high-severity npm audit** and a separately labeled report of all dependency findings. `umzug` currently retains a **dev-tooling** transitive `picomatch` finding (GHSA-fc5q-39xc-vjpf) without a verified patched upstream version; Sequelize's `uuid` transitive advisory is also tracked. Neither is claimed as resolved.

## MySQL authentication

mysql2 3.26.0 disables unauthenticated RSA public-key retrieval by default. Local development and CI pin the server's RSA public key obtained directly from their trusted MySQL container. The API does not enable `allowPublicKeyRetrieval`. RSA pinning protects password authentication but does not encrypt SQL traffic; this remains a local-only backend. A future remote deployment must use verified TLS and undergo separate security review.

## Schema and seed policy

- Five tables: users, candidates, applications (unique candidate_id, version starting at 1), audit_events (actor/application FKs, recorded status/reason/request ID), and idempotency_records (actor+key unique, canonical payload hash and stored response).
- Migration history is recorded in SequelizeMeta using Umzug. Never use sequelize.sync() as a migration shortcut.
- Both migrations deliberately have NO automatic destructive down migrations; dropping idempotency records would destroy response-replay protection.
- Umzug is a migration-time **devDependency**: CI installs it for migration and seed setup. The runtime-only production package installation (`npm ci --omit=dev`) does not include Umzug; deployment must execute migrations as a separately provisioned release job before installing/deploying runtime-only dependencies.
- **MySQL DDL is not transactionally atomic across tables.** An interrupted fresh migration may leave a partial schema even without a SequelizeMeta entry; investigate and restore backup (production) or recreate a disposable database (development) before retrying.
- Synthetic seed inserts 36 stable records and 36 New applications, with no real personal data or test users/passwords. It uses findOrCreate rather than overwriting an existing hiring state.
- API database credentials are required through environment variables; no default production password. Docker Compose passwords are clearly local-only and must not be reused outside a developer machine.
- A green /ready response tests connectivity, not that all schema migrations were applied. Run migrations as a separate deployment step. See the [PR #8 no-public-backend deployment decision](../docs/release-readiness-pr8.md) for security prerequisites, release gates and rollback.

The architecture's history and the implemented local API contract are documented in [architecture-v2.md](../docs/architecture-v2.md) and [api-contract.md](../docs/api-contract.md). Candidate discovery was added in PR #3, JWT login/RBAC in PR #4, and transactional workflow/audit APIs in PR #5. PR #6 connects the authenticated hiring UI; PR #7 adds persistent idempotency, safe response replay, sanitized request logging, and seven-day manual retention cleanup. PR #8 adds security headers and local-only binding. PR #37 keeps the React and React DOM 18 runtimes aligned. See [verified current status](../docs/current-state.md). [PR #7 contract and recovery](../docs/idempotency-pr7.md).
