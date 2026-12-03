# AeternaVault — Owner development checkpoint

**DEVELOPMENT CHECKPOINT — NOT PRODUCTION READY.**

Branch `feature/owner-portal`, implementation base `dfa7af6`. The Owner UI uses the
approved Premium Secure Fintech design. Other portals keep their existing behavior.
Shared Auth production code and dependencies are unchanged.

Latest local verification:152/152 tests in18files, ESLint and build PASS. Previous
browser evidence covers75responsive checks and5roles; checkpoint smoke confirms
Mock Mode and3new-feature groups. `REAL_API_VERIFIED=0` business operations.
27/29Owner business operations have adapters; GET `/me` adds account summary support.

## Continue development

Install dependencies with `npm ci`, copy `.env.example` to `.env.local`, then run
`npm run dev -- --host 127.0.0.1 --port 50808 --strictPort`. Keep Mock enabled while
shared Auth and synthetic test accounts are unavailable. Use only fictional data.
This is a development demo; the current shared Auth mock stores fixture data in the
browser and the production Mock release gate remains unresolved.

Run `npm run lint`, `npm run test` and `npm run build`. Dedicated security diagnostics
are separate: `npx vitest run --config docs/fe01/security/vitest.security.config.js`.
Their two known refresh/session failures remain OPEN; default-suite PASS does not fix
them. Do not use real credentials, upload sensitive documents or enable real business
mutations without the team-approved Auth integration and synthetic environment.

## Working documents

- [Development checkpoint and publication manifest](OWNER_DEVELOPMENT_CHECKPOINT.md)
- [Resumable progress](OWNER_PROGRESS.md) and [verification report](OWNER_VERIFICATION_REPORT.md)
- [Actual deployed contract and minimal shared Auth changes](FE_BE_CONTRACT_MAPPING.md)
- [Dependency handover](OWNER_DEPENDENCY_HANDOVER.md) and [security findings](SECURITY_FINDINGS.md)
- [Scope](OWNER_SCOPE.md), [design](OWNER_DESIGN_SPEC.md), [screen inventory](OWNER_SCREEN_INVENTORY.md)
  and [user flows](OWNER_USER_FLOWS.md)
- [Implementation plan](OWNER_IMPLEMENTATION_PLAN.md), [task backlog](OWNER_TASK_BACKLOG.md),
  [test plan](OWNER_TEST_PLAN.md) and [execution ledger](OWNER_IMPLEMENTATION_LEDGER.md)
- [Legacy Owner blueprint](OWNER_API_CONTRACT.md), [remote integration plan](OWNER_REMOTE_INTEGRATION_PLAN.md)
  and [earlier task acceptance audit](OWNER_FINAL_AUDIT.md)
- [Approved standalone Owner prototype](prototype/owner-prototype.html); proposed and
  unavailable views in this review artifact do not imply implemented production features.

Earlier no-commit/push instructions and historical counts in retained documents describe
prior checkpoints. The current user authorization permits this development checkpoint
commit/push only, with no merge/rebase/PR/release. Older raw logs, screenshots, workbook
extracts, backend document copies and superseded FE01 documents stay local. References
to those historical artifacts are provenance, not required build/test inputs. The
deployed OpenAPI JSON is included because adapter tests import it; the source manifest
contains only public source paths/hashes, not Backend source snapshots.
