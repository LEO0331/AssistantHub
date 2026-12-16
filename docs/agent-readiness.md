# AssistantHub engineering assurance

This branch improves the existing offline demo and private local API, not their hosting or data-access scope. Never deploy real applicant data or the API publicly without a separate reviewed security and infrastructure design.

## Verification

- Root/API/tool manifests are isolated; use `npm ci`, `npm ci --prefix api` and `npm ci --prefix tools/quality --ignore-scripts`. The quality tool lock reuses verified registry metadata from existing repositories and must pass npm ci.
- `npm run check:fast` performs strict shared-domain type checking, repository lint, AST import/mutation boundary checks and seeded properties. The full application remains JavaScript; strict migration is incremental. `npm run check:deps` adds dependency-cruiser. Knip and Prettier start as explicit diagnostics; review results before deleting compatibility code or mass-formatting.
- `npm run test:ci`, `npm run build`, `npm run test:release` verify the offline build. Run the API suite only against disposable MySQL with NODE_ENV=test; migrations and seeds must run twice without changing rows. Browser API E2E uses a separately built loopback-only artifact and synthetic provisioned credentials.
- Extended verification runs seeded properties and targeted Stryker mutation tests; initial mutation score is measured, not presumed. Formal model checks finite actor/key/state domains; TLC does not prove JS/MySQL refinement, network availability, retention or infinite-state liveness.
- Dependency comparison blocks new advisory/path/severity entries against the base; strict scheduled audit fails on outstanding high/critical findings. Production-only gates remain. No force-fix downgrades; assess major upgrades separately.

## Invariants and runtime

The shared JSON contract is authoritative; offline progression intentionally omits rejection. Runtime refinements check UUIDs, version range and keys, and compile-time fixtures reject unvalidated identifiers and unknown outcomes without a replay attempt. The API retains optimistic writes, transactional audit, actor-scoped idempotency, seven-day minimum replay retention while records exist, and no new write on ambiguous retry. Storage codec v1 keeps the raw shape for rollback compatibility and accepts versioned envelopes on read; unknown versions or invalid data fail to defaults. Write failures retain in-memory data.

Clocks/UUIDs and audit sinks can be injected in tests, with secure random defaults in runtime. Metrics expose bounded counters in memory; no public metrics endpoint, external collector or distributed traces are deployed. Synthetic differential operations and browser tests verify observable outcomes, not arbitrary distributed scheduling. Retain sanitized synthetic scenario seeds, never raw customer request bodies or credentials.

## CI and owner actions

Main is currently unprotected. Import `tools/quality/main-ruleset.json` in Settings > Rules > Rulesets after the required-quality check is available and verified. MCP cannot write rulesets. Test the enforcement using an unmerged PR. Do not allow unrestricted bypass. CI uses SHA-pinned actions, Node 24.22.3, Ubuntu 24.04 and locked npm installs; MySQL 8.4 still uses a moving tag pending verified digest, registry and hosted images are not hermetic. Lighthouse uses three runs and a blocking median regression floor 0.80, with 0.90 performance target and 0.90 other category floors. Reports use private workflow artifact storage (subject to repository visibility and GitHub access policy), not external temporary public dashboards.

## Future deployment policy

No public API, real PII, remote DB, production feature flags or canary traffic are authorized. Before staging: isolated synthetic-only DB, secret management, tenant boundaries, shared rate limits, revocation, backup/restore rehearsal, privacy review, monitoring and rollback owner. Feature flags default off for remote integrations; server-side policy remains authoritative. Canary requires a separately approved staging/production deployment and measurable rollback criteria (5xx, conflict, latency and audit integrity); never bypass auth/idempotency for a flag. Pages remains an offline build; do not reuse the API-enabled CI build for Pages.

## Golden visual baseline

The offline pool setup regression test compares dimensions and a 16×8 RGB tile signature derived from the actual successful Chromium screenshot (run 49684033569, artifact 16945519511). It catches coarse layout and color regressions; it is not a full pixel-for-pixel snapshot or a replacement for accessibility testing. CI publishes the actual screenshot for review. Baseline updates require human review, not automatic acceptance.
