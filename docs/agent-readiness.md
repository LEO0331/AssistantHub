# AssistantHub engineering assurance

This branch improves the existing offline demo and private local API, not their hosting or data-access scope. Never deploy real applicant data or the API publicly without a separate reviewed security and infrastructure design.

## Verification

- Root/API/tool manifests are isolated; use `npm ci`, `npm ci --prefix api` and `npm ci --prefix tools/quality --ignore-scripts`. The quality tool lock reuses verified registry metadata from existing repositories and must pass npm ci.
- `npm run check:fast` performs strict shared-domain type checking, repository lint, AST import/mutation boundary checks and seeded properties. The full application remains JavaScript; strict migration is incremental. `npm run check:deps` adds dependency-cruiser. Prettier is blocking for the normalized shared domain and property-test directories; Knip remains diagnostic while its inventory is reviewed. Existing legacy application formatting is not mass-rewritten.
- `npm run test:ci`, `npm run build`, `npm run test:release` verify the offline build. Run the API suite only against disposable MySQL with NODE_ENV=test; migrations and seeds must run twice without changing rows. Browser API E2E uses a separately built loopback-only artifact and synthetic provisioned credentials.
- Extended verification runs seeded properties and targeted Stryker mutation tests; initial mutation score is measured, not presumed. Formal model checks finite actor/key/state domains; TLC does not prove JS/MySQL refinement, network availability, retention or infinite-state liveness.
- Dependency comparison blocks new advisory/path/severity entries against the base; strict scheduled audit fails on outstanding high/critical findings. Production-only gates remain. No force-fix downgrades; assess major upgrades separately.

## Invariants and runtime

The shared JSON contract is authoritative; offline progression intentionally omits rejection. Runtime refinements check UUIDs, version range and keys, and compile-time fixtures reject unvalidated identifiers and unknown outcomes without a replay attempt. The API retains optimistic writes, transactional audit, actor-scoped idempotency, seven-day minimum replay retention while records exist, and no new write on ambiguous retry. Storage codec v1 keeps the raw shape for rollback compatibility and accepts versioned envelopes on read; unknown versions or invalid data fail to defaults. Write failures retain in-memory data.

Clocks/UUIDs and audit sinks can be injected in tests, with secure random defaults in runtime. Metrics expose bounded counters in memory; no public metrics endpoint, external collector or distributed traces are deployed. The synthetic replay fixture stores only operation aliases, target states and versions, with test-only fresh UUID mapping. Synthetic differential operations and browser tests verify observable outcomes, not arbitrary distributed scheduling. Retain sanitized synthetic scenario seeds, never raw customer request bodies or credentials.

## CI and owner actions

Main is currently unprotected. Import `tools/quality/main-ruleset.json` in Settings > Rules > Rulesets after the required-quality check is available and verified. MCP cannot write rulesets. Test the enforcement using an unmerged PR. Do not allow unrestricted bypass. CI uses SHA-pinned actions, Node 24.22.3, Ubuntu 24.04 and locked npm installs; the MySQL CI image is pinned to the digest observed in successful 37-test integration logs, registry and hosted images are not hermetic. Lighthouse uses three runs and a blocking median regression floor 0.80, with 0.90 performance target and 0.90 other category floors. Reports use private workflow artifact storage (subject to repository visibility and GitHub access policy), not external temporary public dashboards.

## Future deployment policy

No public API, real PII, remote DB, production feature flags or canary traffic are authorized. Before staging: isolated synthetic-only DB, secret management, tenant boundaries, shared rate limits, revocation, backup/restore rehearsal, privacy review, monitoring and rollback owner. Feature flags default off for remote integrations; server-side policy remains authoritative. Canary requires a separately approved staging/production deployment and measurable rollback criteria (5xx, conflict, latency and audit integrity); never bypass auth/idempotency for a flag. Pages remains an offline build; do not reuse the API-enabled CI build for Pages.

## Golden visual baseline

The offline pool setup regression test compares dimensions and a 16×8 RGB tile signature derived from the actual successful Chromium screenshot (run 49684033569, artifact 16945519511). It catches coarse layout and color regressions; it is not a full pixel-for-pixel snapshot or a replacement for accessibility testing. CI publishes the actual screenshot for review. Baseline updates require human review, not automatic acceptance.

## Dependency remediation evidence (2026-12-16)

The root `ws` high advisory was patched 8.22.0 → 8.23.0 using npm registry metadata. Root semver was patched 7.8.5 → 7.8.6 using a compatible already-locked package. The isolated tool lock was generated by npm after same-major Stryker 9.6.1 / Knip 5.88.1 updates and removal of duplicate unused ESLint packages. The review job reported zero high/critical and four moderate tooling package findings; remaining moderate Jest, Sequelize, Umzug and tooling advisories require separately reviewed compatible upgrades (npm suggested major/downgrade fixes). No vulnerability is waived. Final CI rechecks all three manifests; live advisories can change. Do not use npm audit fix --force.

## Backlog status and scope

- AH-01: Unified required-quality gate and ruleset JSON; actual rule activation remains owner-only.
- AH-02: Known root high advisory patched, compatible semver update and npm-generated isolated tooling lock with no reported high/critical; moderate debt remains. No force-fix.
- AH-03–05: AGENTS, fast verification, strict shared-domain types, repository JS lint, scoped blocking formatting and persistence hardening.
- AH-06–11: Shared hiring transitions, runtime refinements, domain types, extracted demo/shortlist modules, AST codemod, dependency boundaries, diagnostic Knip, and selected MySQL model/constraint parity. Existing application remains JavaScript; full migration and dead-export review are incremental.
- AH-12–16: Offline and loopback MySQL Playwright, seeded properties, golden differential replay, scoped mutation testing, and measured visual signature. Browser and mutation reports are CI evidence; no full distributed-system coverage is claimed.
- AH-17–21: Bounded TLC, injectable time/UUID and audit faults, synthetic replay fixture, structured metrics seam, pinned build and MySQL image, blocking Lighthouse floor and future staging/flag/canary policy. Actual public backend rollout is deliberately out of scope.
