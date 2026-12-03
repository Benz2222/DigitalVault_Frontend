# Owner remote integration execution plan

Request c27ede4f,03/12/2026. Continue current branch/worktree, no setup/redesign/full audit,
no commits/push/merge/PR. Baseline freshly verified123/123,lint/buildPASS.

1. [x] Read-only HTTPS health/Swagger/OpenAPI; store deployed snapshot,55operations/45paths.
2. [x] Read latest Backend source pinned cb412f9581644e1315c92a8426df771da4f90fd8;
   deployment commit unknown. Compare source/controllers/DTO/validators, not old blueprint.
3. [x] Add tested deployed-contract Owner adapter over existing Axios; normalize IDs/DTOs,
   numeric percentages, multipart/query fields; no guessed endpoints or mock fallback.
4. [x] Add capability guards for absent readiness/activation/executor mutations and unconfirmed
   step-up. Keep declared legacy mock workflow in Mock Mode only.
5. [x] Prioritize read-only Owner Security `/me`; implement independent Owner instructions
   and date-filter acceptance now that their request/read contracts are concrete.
6. [x] Strict TLS proxy; ignored local Mock/remote profiles with Mock default. Never activate
   remote mode with mock tokens; shared Auth paths/DTO/races remain team-gated.
7. [x] Targeted tests first using local deployed-shape fixtures, then full lint/test/build
   and browser checks at50808. No protected live response/mutation tests without synthetic account.
8. [x] Persist FE_BE_CONTRACT_MAPPING/progress/report/backlog/handover and final evidence.

Ruling: user confirms no test account available. Only anonymous public/protected-denial GETs
permitted remotely; no registration/login/mail/password/assignment/life/file/handover mutation.
Connectivity and deployed schema evidence are separate from REAL_API_VERIFIED business operations.
Ruling: current source creates vaults Active immediately (Draft legacy); old activation/readiness
and executor management are not deployed. Do not emulate these transitions in real mode.
Ruling: deployed secret read exists but source has only Owner auth, no action-bound step-up.
Keep reveal blocked, do not treat endpoint presence as approval to bypass approved security policy.

Final local verification152/152,18files; lint/buildPASS;75responsive/12controls/5roles/3new-feature groupsPASS.
Protected business verification0; shared Auth/test account prerequisite remains.
Ruling: default Mock and no proxy unless explicit false; dev fallback404 and restored mock-token guard.
Ruling: test workers2 after observed CPU-contention timeouts; no timeout change/test removal.
Fresh review findings/fixes: evidence/owner-remote-review.md.
