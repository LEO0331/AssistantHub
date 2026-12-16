# AssistantHub engineering rules

Public GitHub Pages is an offline synthetic demo. Do not deploy the API publicly, add real applicant data, enable remote database access, or change authorization/retention semantics without explicit owner review.

- Read docs/current-state.md, docs/api-contract.md and docs/agent-readiness.md before changing workflow or release behavior.
- Preserve actor-scoped idempotency, optimistic version checks, and atomic application/audit/replay-record writes. No route or UI may bypass the workflow service. Never retry an ambiguous write with a fresh key.
- Use shared/hiring-workflow.json for workflow rules; offline progression is intentionally narrower. Validate external inputs and response contracts. No silent unsafe defaults for authoritative state.
- Keep authentication tokens in memory. Do not log credentials, raw request bodies, applicant data or idempotency keys. Test only synthetic fixtures and disposable databases.
- Install the locked quality tooling with npm ci --prefix tools/quality --ignore-scripts and run npm run check:fast, npm run check:deps and npm run format:check. Run npm ci, npm run test:react-stack, npm run lint, npm run test:ci, npm run build, npm run test:tooling, npm run test:release; run API checks and real MySQL tests for API changes. Read CI output; never weaken gates or expected values to get green.
- Prefer narrow modules and syntax-aware refactors. Remove only verified unused code; retain intentional compatibility contracts. Human review owns business semantics, security exceptions, real PII, hosting, and release authorization.
