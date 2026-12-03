# Remote integration handover — current03/12/2026

This update supersedes contradictory historical contract-blocker rows below; earlier
rows are retained for traceability. See [actual mapping](FE_BE_CONTRACT_MAPPING.md).
Public Backend online;55deployed operations,29Owner business;27business+GET/me adapter
coverage locally verified. Deployment SHA unknown; source cb412f9581644e1315c92a8426df771da4f90fd8.

| Team | Remaining action | Current Owner behavior / acceptance gate |
|---|---|---|
| Shared Auth FE + Backend Auth | Approve version/path/token/profile/register/recovery/password-policy patch in mapping; fix two stale refresh races | Production Auth untouched; remote mode not activated; new Owner profile read ready locally; shared security mutations disabled |
| Backend/test coordinator | Supply synthetic twoOwner+foreign-role identities and authorized mutation scope | User confirms none available; no protected business API verified, no shared DB mutation |
| Backend Vault/Workflow | Decide approved activation/readiness/executor management vs new Active-on-create source behavior | Real UI disables absent operations; Mock retains explicit legacy demo only |
| Backend Auth/Workflow | Resource/action-bound Owner step-up and halt proof contract | Secret endpoint exists but lacks required proof; secret/halt never fetched or faked |
| Backend Vault/Assets | Validate instructions encryption/read visibility, version4000/null-clear contract against staging | New versioned vault/asset instructions UI+local tests; no crypto claim or live mutation |
| Backend Owner | Confirm deployed first-settings confirmation, Paused/confirm409, deadline/history and access/action filter requirements | Confirmed source bounds/date query wired; no invented deadline/action filter or halt |
| Shared Notifications FE + Backend | Deliver agreed notifications interface and deployed endpoints | Unavailable Owner page; no second notification implementation |
| Shared UI FE + Backend Files | Deliver authorized scoped preview; test server limits/magic bytes/ownership/blob cleanup on synthetic data | Existing safe download; no preview/removal UI; upload/delete bytes never sent remotely |

Input DTO/enums/versions, grouped allocation responses, document metadata/multipart,
profile2FA, access date queries and instruction read fields are no longer wholly
unspecified: see snapshot+mapping. Source validators and transitions remain source
claims until staging checks. Keep existing release security findings and test-account
blockers; no commit/push/merge/PR or role-other-than-Owner implementation authorized.


# Owner Portal — dependency handover

03/12/2026 · `feature/owner-portal`, base dfa7af6. No commits/push/merge/PR.
Owner frontend/mocks are local work; no live backend integration has been verified.
This is a coordination document, not permission to change team code or a production API.
Responsibility names below are team roles; individual assignees must be supplied by the team.

## Dependency matrix

| Dependency / affected task | Required endpoint or component | Current state | Responsible team | Integration condition | Temporary behavior | Acceptance |
|---|---|---|---|---|---|---|
| Owner step-up: P2.2-S, P7.1-H, P10.1-C | **Owner challenge request/verify paths are unspecified.** Targets already in blueprint: GET `/api/v1/vaults/{vaultId}/assets/{assetId}/secret`; POST `/api/v1/owner/handover-cases/{caseId}/halt` | No Owner action/resource-bound proof contract. Login2FA and Beneficiary step-up cannot substitute | Backend Auth/Workflow + shared Auth FE | Confirm channels, request/verify DTO, challenge/proof binding to actor/action/resource, TTL/single-use/retry429, proof transport, cancel/session-change invalidation and error codes | Buttons disabled; secret never fetched; no fake successful OTP/halt | Valid proof permits only intended own action; missing/expired/wrong-resource proof denied; logout/navigation clears; Approved case never halted; no secret persistence/logging |
| Notifications: P8.1 | Shared `NotificationsPage`, notification service/handlers and unread-count consumer in team branch | Cached branch79e2aa4 read-only inspected, not integrated. Service uses PATCH/read-result DTO; blueprint uses POST204 | Shared Notifications FE + Backend Notifications | Team delivers approved base/import interfaces; settle PATCH vs POST, base URL, `{count}` vs `{unreadCount}`, `totalCount` vs `total`, deep-link scope and events | Honest unavailable page, no fake unread0 or duplicate Owner implementation | Own paging/read/read-all/count updates from response; deep links reauthorize; errors distinct; five-role regression passes |
| Shared preview: P6.1-D; primitives P1.2 | `src/components/common/FilePreviewModal.jsx` and dependencies (`StatusBadge`, `formatters`, `AvModal`); props currently `{show,onHide,file}` | Cached implementation accepts fileName/mimeType/fileSize/uploadedAt/uploadedBy/url/previewText/verified; no Owner integration performed | Shared UI FE + Owner FE | Team delivery; Owner-scoped modal theme/class support; consume authenticated Blob only, abort/discard on resource/session change, URL cleanup; exact permitted preview MIME policy | Authorized download works; inline preview unavailable | PDF/PNG/JPEG/TXT synthetic previews/download work; no HTML/SVG active-content bypass; no signed-URL/token persistence; no “signature valid” badge without verified response; cleanup on hide/logout; keyboard/mobile and five roles pass |
| Request DTO: P2.1/P2.2-W/P3.1/P4.1-N/P5.1-C/P6.1-U | Existing blueprint vault/asset PUT/POST, allocation POST/PUT, executor PUT/DELETE, life settings, multipart documents | Input names/limits/category secret schema, transition/version/idempotency policy incomplete | Backend Vault/Assets/Allocations/Workflow | Publish OpenAPI with fields/null semantics, numeric precision, allowed enums/lengths, validation400/422, stale409 and bulk atomicity | Metadata-only schemas and mock bounds clearly MOCK_ONLY; no secret input or client crypto | Contract tests against staging; no ownerId spoofing; no partial bulk writes; input retained after errors; no duplicate successful mutation |
| Response DTO: same tasks plus P7.1-V/P9.1/P8.2-S | Scoped vault/asset/readiness/assignment/life/case/activity/profile responses | `items/totalCount`, version, eligibility/history, serverNow/deadline and safe case projection provisional; actor/resource access fields MOCK_ONLY | Backend endpoint owners + Owner FE | Confirm safe whitelist, page wrappers, IDs, status/permission fields, null/empty/error semantics and server dates | Unknown status read-only; missing data shown unknown; masks only; no missing response converted to successful0 | Two owners/foreign404; wrong role403; no secrets/storageKey; authoritative schedule/status; schema mismatch handled without unsafe mutation |
| Instructions: P4.1-I | PUT `/vaults/{vaultId}/handover-instructions`; PUT `/vaults/{vaultId}/assets/{assetId}/handover-instructions`; read projection missing | Blueprint paths exist; fields/version/limits/read access/encryption projection absent | Backend Vault/Workflow; product priority owner | Confirm scope/priority and encrypted server storage, read/write DTO/version and Executor access conditions | Disabled instructions control; no false save/encryption | Owner edit own instructions, 409 recovery, locked states deny, no browser persistence; Executor can read only under approved server conditions |
| Case details/states: P7.1-V/P7.1-H | GET `/owner/handover-cases`, GET `/handover-cases/{caseId}/timeline`; full Owner-safe detail projection missing | Paged list/timeline work in mock; no full asset-safe details. Pending/PendingAcceptance, Cancelled/Halted and error-code alignment unresolved | Backend Workflow + shared domain owner | Confirm state machine, allowed actions, safe detail/asset DTO and halt response/life reset semantics | Display scoped list/timeline; unknown status/action unavailable; no legal approval/death-certificate action | Foreign404; no legal private conversations/secrets; concurrent Approved rejects halt; successful authorized halt refetches case/life without client grant |
| Activity filters/data: P9.1 | GET `/me/activity`; GET `/owner/vaults/{vaultId}/access-log` | Paging and separate scopes implemented; safe nonempty actor/resource MOCK_ONLY view tested. No live producer/filter whitelist | Backend Audit/Access Logs + relevant other-role FE | Supply actor/resource-safe fields, viewed/downloaded action enums, UTC date range/filter params, paging/order and retention | Memory accessEvents defaults empty; populated synthetic tests, no fabricated runtime access. Date/action filters unavailable | Beneficiary/Executor authorized access appears only in correct Owner vault log; foreign404; date/action filters exact; no binary/secret/token details; logs immutable |
| Security settings: P8.2-M | Blueprint shared `/me` profile/security/session/2FA/password operations; challenge/session/recovery contracts incomplete | Only session-confirmed summary implemented. Mutations team-gated | Shared Auth/Profile FE + Backend Auth | Approved cross-role ownership and complete authenticated challenge/recovery/session DTOs | Password/2FA/session buttons disabled; unknown2FA never claimed enabled | Real verification, precise session revoke, recovery-code one-time display; no sensitive browser persistence; all-five-role and security regression pass |
| Known refresh races: P10.1-S | Existing `axiosClient.refreshAccessToken`, AuthProvider logout/new-login and tokenStorage session ownership | **FAILED / OPEN:** stale refresh after logout restores tokens; A refresh overwrites new accountB. Historical deterministic RED proof retained | Shared Auth FE + Backend Auth, team approval required | Explicit separate remediation scope and reviewed session-generation/ownership approach | No Owner workaround or global interceptor changes; report release failure | Both existing RED regressions GREEN, control retry still GREEN, five-role login/expiry/logout/new-login verified |
| Live API integration: P10.1-C/P10.2, all business modules | Staging OpenAPI/API URL/test identities, ownership/crypto/jobs/file endpoints | No staging verification. Current auth `/api/auth/*` and blueprint `/api/v1` auth paths/DTOs differ | Backend + shared Auth FE + QA | Reachable synthetic staging, approved auth adapter/namespace, fixtures, error/state contract and access policy | Existing Axios per-request Owner namespace; MSW explicit and memory-only | Two-Owner/wrong-role matrix; 401/403/404/409/422/429; real step-up/file bytes/encryption/jobs/concurrency; no guessed successful production flow |
| Production mock/release gate: P10.1-S/P10.2 | Existing USE_MOCK gate, MSW initialization, fake auth persistence, deployment environment | Existing inspection finding: mock may enable in production and auth fixtures persisted. Owner adds no business/browser persistence | Frontend platform/release + shared Auth owner | Team-approved production flag/storage policy and deployment check | Local synthetic data only, prominent mock banner; build success not release sign-off | Production build cannot silently enable fixture auth/MSW; no fixture/password/PII leakage; regression tests and deployment evidence |
| Plans/Overview scope: P9.2-P/P9.2-O | No confirmed Plans pricing/subscription API; dashboard blueprint lacks accepted Owner UI scope | Plans audit-only unavailable page; Overview NOT_IMPLEMENTED/excluded | Product owner + Backend, Owner FE after approval | Explicit scope/contract approval before feature work | No price/checkout/fake subscription or Overview counts; Owner home stays `/owner/assets` | Approved requirements/DTOs/tests if promoted; do not count unavailable/audit screen as working subscription/dashboard |

## Short checklist to send Backend

- [ ] Publish versioned OpenAPI + synthetic staging accounts for two Owners and a foreign role.
- [ ] Define Owner step-up challenge/verify/proof binding/TTL/retry and secret/halt contracts.
- [ ] Finalize request/response enums, versions, validation limits, bulk atomicity, page wrappers and error codes.
- [ ] Provide encrypted instructions read/write and Owner-safe case/asset detail DTOs.
- [ ] Confirm life deadlines/state transitions and access-log actor/resource/date/action contracts.
- [ ] Resolve notification methods/count/page DTO with shared FE; verify files/magic bytes/ownership/crypto server-side.

## Short checklist to send shared FE

- [ ] Deliver approved Notifications/common UI base and import contracts; no direct merge requested by this document.
- [ ] Supply Owner-theme-compatible authenticated FilePreviewModal; agree MIME safety and Blob URL lifecycle.
- [ ] Agree shared Auth/security ownership and Owner proof provider; fix the two refresh races in separately approved work.
- [ ] Validate all five portals after shared changes and close production mock/storage release gates.

## Owner FE acceptance work still recorded PARTIAL

- P1.2: complete the remaining foundation/confirm/error accessibility matrix, adopt delivered shared primitives without duplication.
- P2.2-W: UI edit409/network draft retention and account-switch write completion scenarios.
- P3.1-R/P4.1-N: per-action cancel0requests and edit/revoke/nominate403/409/no-success error scenarios.
- P5.1-S: complete Warning/Triggered/failure/duplicate-confirm fixtures after state policy agreement; do not invent live history.
- P6.1-D/P7.1-V/P9.1: integrate supplied preview, safe detail and audit/filter DTOs, then run affected acceptance.
- P10.2: native200% zoom/screen-reader and staging security/state/file verification. Green local tests alone do not close these rows.

Nothing in this handover asks Codex to message teammates, merge a branch or invent an API.
Evidence/task decisions: OWNER_FINAL_AUDIT.md and OWNER_VERIFICATION_REPORT.md.
