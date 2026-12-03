# Owner FE ↔ deployed Backend contract mapping

03/12/2026 · request c27ede4f · branch `feature/owner-portal` · base/HEAD
`dfa7af637202da56dabb371307842c35ed464148`. No commit/push/merge/PR.

## Evidence and verification boundary

- Backend [Swagger UI](https://digitalvault-api-latest-1.onrender.com/swagger/index.html)
  and [OpenAPI](https://digitalvault-api-latest-1.onrender.com/swagger/v1/swagger.json)
  returned 200 with certificate validation enabled. Snapshot:
  [deployed-openapi-2026-12-03.json](evidence/deployed-openapi-2026-12-03.json).
- Bounded anonymous GET probes: OpenAPI200/0.583s, UI200/0.337s,
  health200/0.267s, `/api/v1/me`401/0.264s, `/api/v1/vaults`401/0.205s;
  curl `ssl_verify_result=0` for all. No cold start observed; these timings
  are one warm sample, not an uptime/performance guarantee. No retries needed.
- `/health` returns Healthy; pinned Program implements liveness only. It proves
  neither database connectivity nor migrations/job/encryption readiness.
- Latest source inspected at
  [cb412f9581644e1315c92a8426df771da4f90fd8](https://github.com/Benz2222/DigitalVault_Backend/tree/cb412f9581644e1315c92a8426df771da4f90fd8).
  Source blob paths/hashes are in [source manifest](evidence/backend-source-manifest-2026-12-03.json).
  Deployment revision is **unknown**; source behavior below is source evidence,
  not a claim that deployed code is this commit.
- **55 HTTP operations on45 paths**:28 dedicated Owner +1 personal activity
  =29 Owner business operations;14 other `/me` account/security operations;
  11 Auth operations;1 health. An endpoint count counts method+path, not screens.
- **27/29 Owner business operations have a deployed-contract adapter** (secret
  deliberately blocked; document removal not implemented). Add GET `/me` for
  **28 transport operations wired**. These are eligible after shared Auth approval
  and account provisioning, not28 live-verified operations.
- **REAL_API_VERIFIED business operations=0**. User confirms no synthetic/staging
  account; no login/register/OTP/mail, protected successful reads, writes, uploads,
  assignment/life/handover mutations were performed remotely. All mutation tests
  use local MSW or an injected fake transport.

## Status vocabulary

`DEPLOYED` = operation/schema advertised by actual downloaded OpenAPI, not business
verification. `SOURCE_ONLY` = behavior found in pinned source but absent from deployed
schema/runtime evidence. `DOCUMENTED_ONLY` = earlier FE blueprint only.
`MOCK_ONLY` = local MSW behavior only. `NOT_IMPLEMENTED` = missing FE operation/UI.
`CONTRACT_MISMATCH` = actual FE/policy/schema disagrees. These tags can coexist on
different parts of a feature. No observed extra Owner endpoint is SOURCE_ONLY;
several validators/transitions/status codes are SOURCE_ONLY details.

## Owner task → service → endpoint → match → status

All paths below use `/api/v1` unless noted. Production service is
`createDeployedOwnerApi` through the existing `ownerApi` Axios seam; local legacy
workflow is a separate Mock facade. There is no per-request mock fallback.

| Owner task | FE service | Actual endpoint(s) | Contract match / limitation | Integration status |
|---|---|---|---|---|
| P2.1-V vault metadata | vaults/vault/createVault/updateVault/removeVault | GET/POST `/vaults`; GET/PUT/DELETE `/vaults/{vaultId}` | Page+DTO+GUID version projected; source creates Active immediately, not Draft | DEPLOYED; adapter locally verified; shared Auth gated |
| P2.1-R readiness/activation | readiness/activateVault | None | Old GET readiness / POST activate not advertised or in inspected controllers | DOCUMENTED_ONLY/MOCK_ONLY; real controls disabled, no HTTP |
| P2.1-A/P2.2-W asset metadata | assets/asset/assetOptions/createAsset/updateAsset/removeAsset | GET/POST `/vaults/{v}/assets`; GET/PUT/DELETE child `/{a}` | Integer IDs normalized to strings; only Page/PageSize server query. Search/category filter fetched metadata across pages | DEPLOYED; locally verified; source-only Active projection explanation below |
| P2.2-S reveal | secret | GET child `/{a}/secret` | Endpoint exists but source has Owner auth only, no action-bound step-up; cannot meet approved reveal policy | DEPLOYED + CONTRACT_MISMATCH; real facade blocks before HTTP |
| P3.1-A/P/R allocations | allocations/allocate/allocateVault/updateAllocation/revokeAllocation | GET `/vaults/{v}/allocations`; POST asset `/{a}/allocations`; POST `/vaults/{v}/beneficiary-allocations`; PUT/DELETE `/vaults/{v}/allocations/{id}` | Grouped allocations flattened; numeric percentage not string; no vault-wide remove invented | DEPLOYED; locally verified; staging atomicity/concurrency pending |
| P4.1-N assignment read | executor | GET `/vaults/{v}/executor` | current/history DTO; executorId/name, method/status mapped; omitted/null collections are errors, not confirmed emptiness | DEPLOYED; locally verified |
| P4.1-N assignment write | candidates/nominate/revokeExecutor | None | No eligible-candidate list or nominate/revoke production methods | DOCUMENTED_ONLY/MOCK_ONLY; real controls disabled |
| P4.1-I instructions | saveVaultInstructions/saveAssetInstructions | PUT `/vaults/{v}/handover-instructions`; PUT asset `/{a}/handover-instructions` | `{instructions,version}`, nullable/empty clears,4000 chars; detail includes handoverInstructions | DEPLOYED; local versioned UI+MSW implemented; crypto/access verification pending |
| P5.1-C/S life | life/saveLife/confirmLife | GET `/owner/proof-of-life`; PUT `/owner/proof-of-life/settings`; POST `/owner/proof-of-life/confirm` | intervalDays/graceDays; lastConfirmedAt/nextDueAt/status. No responseDeadlineAt/serverNow/history | DEPLOYED; DTO/settings bounds locally verified; scheduler/live semantics unverified |
| P6.1-U/D files | documents/upload/download | GET/POST asset `/{a}/documents`; GET child `/{d}/content` | Array metadata, multipart File/DocumentType, Blob download | DEPLOYED; local transport/UI verified; live server bytes/authorization unverified |
| P6.1-D optional removal | none | DELETE asset `/{a}/documents/{d}` | Advertised but optional UI not implemented; preview still shared UI dependent | DEPLOYED + NOT_IMPLEMENTED |
| P7.1-V cases | cases/caseOptions/timeline | GET `/owner/handover-cases` | No case detail/timeline route. Existing UI projects only supplied initiated/submitted/completed timestamps, not full history | DEPLOYED list; DOCUMENTED_ONLY full detail/timeline; PARTIAL |
| P7.1-H halt | disabled UI | None | No halt or Owner action/resource step-up endpoint | DOCUMENTED_ONLY; safe guard only |
| P8.1 notifications | unavailable UI | None | No notification list/count/read operation in deployed snapshot | DOCUMENTED_ONLY; shared FE/Backend blocked |
| P8.2-S security summary | profile | GET `/me` | Safe read projection; strict twoFactorEnabled true/false/unknown; method Email/Totp | DEPLOYED; new UI locally verified; no live profile response |
| P8.2-M password/2FA/sessions | no Owner mutation facade | `/me` account operations in inventory below | Shared Auth approval required; token rotation/one-time recovery codes affect all portals | DEPLOYED + NOT_IMPLEMENTED Owner mutations; team gated |
| P9.1 personal history | activity | GET `/me/activity` | Page/PageSize only; timestamp/result/entityType/entityId; strips IP | DEPLOYED; local projection verified; date/action filter absent |
| P9.1 vault access | accessLog | GET `/owner/vaults/{v}/access-log` | Page/PageSize/From/To only; inclusive offset timestamps, actorName; no action filter | DEPLOYED; date UI and pagination scoped locally verified |
| P9.2-P plans | audit-only unavailable | None | No pricing/payment/subscription contract | NOT_IMPLEMENTED feature; audit task previously complete |
| P9.2-O overview | none | None dedicated | Proposed/excluded, no redesign or new overview | NOT_IMPLEMENTED/excluded |
| P10.1-C live track | deployed facade |27 business + GET `/me` | OpenAPI/adapter blockers partly resolved; no compatible approved Auth or test account | PARTIAL; protected verification BLOCKED |
| P10.1-S shared races | existing shared Auth | existing refresh/session implementation | Logout vs stale refresh; newer login vs stale refresh still OPEN | CONTRACT_MISMATCH/security gate FAILED; untouched |

## DTO, validation and error decisions

- IDs are int32, versions UUID; old Mock UUIDs do not become real IDs. Malformed
  deep links enter a resource error state. Global Swagger Bearer scheme applies;
  source Owner controllers require Owner role and scope objects to current user.
  These are not substitutes for two-owner/wrong-role staging checks.
- Assets repository lists/gets only Active, while DTO omits status. The adapter
  derives Active **only when absent**, based on pinned repository behavior; explicit
  unknown/null stays read-only. Deployment changing this invariant requires a DTO
  status or adapter review. Active asset does not override a locked vault/server409.
- Categories: BankAccount, Cryptocurrency, EmailAccount, SocialMedia, CloudStorage,
  Credential, Document, Other. Name100; vault description500; asset description1000;
  instructions4000 (pinned source validation, not fully described in Swagger).
- Metadata writes whitelist fields and **omit secret**: source update with null/
  omitted secret preserves it; `{}` clears it. No secret creation/reveal/crypto is
  implemented to bypass Owner step-up requirements.
- Percentages use decimal0<value≤100 with at most2decimal places; UI uses integer
  hundredths, request sends number. Grouped response uses allocationId,beneficiaryId,
  beneficiaryName,beneficiaryEmail,percentage,version. Nullable email is not a crash.
  Null/missing allocation/history collections are contract errors, not empty lists.
- Pagination Page≥1≤100000,PageSize1..100 in pinned source; wrapper items,totalCount,
  page,pageSize. Search/category on assets is local across read pages, increases
  request cost and is not a transactionally consistent server search. No data is
  persisted in browser storage. Server sorting/filter improvements remain a backend
  follow-up if inventory size makes this costly.
- Life settings30..365 interval and7..90 grace; default90+30 and null dates until
  first confirmation. Source first settings save also confirms life; dialog discloses
  that effect. Paused is a known state; server decides action acceptance. Confirm409
  when any owned open handover exists, never implicitly halts a case. UI does not
  invent response deadlines or infer death. Legacy Mock dates remain labeled simulated.
- Access dates are inclusive UTC+7 start/end with explicit offsets (end at .9999999
  for .NET tick precision); service forwards only From/To, never invented action/date
  parameters on personal activity. Case states include Pending_Executor,Draft,
  Pending_Legal,Additional_Info,Approved,In_Progress,Completed,Rejected,Declined,Cancelled.
- Files: multipart exact keys File,DocumentType; response fileName,sizeBytes,
  uploadedAt. Source rules10MiB/file,20active files/asset,100MiB/owner; filename≤255;
  PDF/PNG/JPEG signature checks and strict UTF8 TXT without NUL. Client validation
  is convenience only. No promise of server encryption/legal validity from metadata.
- Source failures are ProblemDetails with code/traceId;400 validation,401 auth,
  403 authorization,404 scope,409 state/version,422 business,413/415 file,503 service.
  Existing Axios retains response data/detail without fallback. **Swagger metadata
  mismatch:** many operations document only200 while source create returns201,
  deletes/no-content auth operations204, and failures above are undeclared. No real
  mutation was made to decide which source statuses deployment actually returns.

## Shared Authentication compatibility — minimum team patch, not implemented

| Area | Current FE | Actual deployed contract / minimum approved change |
|---|---|---|
| Base version | default `/api` and shared unversioned relative paths | Consistent `/api/v1`; Owner base normalizer appends v1 once, cannot migrate shared Auth itself |
| Login/Google | `/auth/login`; flat token consumer | Login and Google200 TokenResponse or202 `{challengeId,method}`; method Email/Totp, no expiry/destination fields promised |
| Register | `/auth/register/request` then `/confirm` with challengeId | POST `/auth/register` `{fullName,email,password}`→source201 `{userId,status}`; `/verify-email` `{email,code}` and `/resend-verification`→source204 |
| Login2FA | verify path usable after version; resend expects challenge DTO | `/auth/2fa/verify` `{challengeId,code}`→TokenResponse; resend `{challengeId}`→source204; do not replace challenge with an empty response |
| Refresh | `/auth/refresh-token` | `/auth/refresh` `{refreshToken}`; preserve single-flight and session ownership fencing |
| Profile/restore | `/auth/me`, userId/status assumptions | GET `/me` id/fullName/email/phone/roles/hasPassword/twoFactorEnabled/twoFactorMethod/googleLinked; no account-status field; agree missing-status policy |
| TokenResponse | saveTokens reads flat userId/roles | accessToken/accessTokenExpiresAt/refreshToken/refreshTokenExpiresAt + nested user{id,fullName,email,roles}; normalize atomically before session restore |
| Logout | captured access+refresh tokens | POST `/auth/logout` bearer + `{refreshToken}`→source204; keep fencing against delayed refresh resurrecting cleared session |
| Password recovery | forgot then verify-otp→resetToken then reset | `/auth/password/forgot` `{email}`204; `/auth/password/reset` `{email,code,newPassword}`204; no standalone verify/resetToken route |
| Password policy | new password12..1024,digit+special; login nonempty | source new password20..128,Unicode letter+digit; login nonempty/max128. Update approved shared validators/checklists/tests together |
| Security mutations | Owner controls disabled | `/me/password`, `/me/2fa/*`, sessions need agreed current-session replacement; security stamp-changing operations return new tokens and one-time recovery codes. Never persist QR/codes/secrets |
| Races | stale refresh may overwrite logout/new login | Existing two OPEN reproductions/evidence remain unchanged. Team approval, ownership generation checks, targeted race+5role regressions before enabling remote |

Login2FA is not an Owner step-up proof. No shared Auth production, interceptor,
tokenStorage or recovery-flow edits were made by this integration task.

## Local operating modes

- Default `VITE_USE_MOCK` missing/true selects Mock; `.env.example` and ignored
  `.env.local` explicitly keep true. `/api` proxy is absent in Mock and a dev-only
  boundary responds404 MOCK_WORKER_REQUIRED if MSW is missing. MSW is not a remote fallback.
- Ignored `.env.remote.local` is prepared, **not activated**: `VITE_USE_MOCK=false`,
  `VITE_API_BASE_URL=/api/v1`, proxy target Render. HTTPS `secure:true`; no TLS bypass.
  Only explicit false enables the proxy. Local proxy additionally rejects mock Bearer
  sessions and legacy `/auth/refresh-token` before forwarding. Owner facade rejects
  missing/mock/non-JWT-shaped tokens (mixing guard, not signature verification).
- Before future approved remote use: shared Auth patch+race tests; isolated fresh
  browser context with no Mock session/worker; synthetic account and permitted mutation
  scope; restart `npm run dev -- --mode remote --host 127.0.0.1 --port 50808 --strictPort`.
  Do not reuse a logged-in Mock tab. Failed real calls remain errors, never simulated success.
- No .NET/Docker/database setup, migrations, load tests, remote file operations,
  credential logging or new dependencies. Two-person Owner/foreign-role tests remain
  blocked until team supplies synthetic identities and permission.

## Deployed operation inventory

Generated directly from the preserved deployed OpenAPI. Request/response names are
schema references, not inferred live responses; full field definitions stay in JSON.
Auth/account operations are inventory only, not Owner implementation authorization.

| Method | Deployed path | Request schema / query | Declared response | Status |
|---|---|---|---|---|
| GET | `/api/v1/vaults/{vaultId}/allocations` | — | 200:VaultAllocationsDto | DEPLOYED |
| PUT | `/api/v1/vaults/{vaultId}/allocations/{allocationId}` | UpdateAllocationRequest | 200:AllocationDto | DEPLOYED |
| DELETE | `/api/v1/vaults/{vaultId}/allocations/{allocationId}` | — | 200:— | DEPLOYED |
| POST | `/api/v1/vaults/{vaultId}/beneficiary-allocations` | AllocationRequest | 200:VaultAllocationCreatedDto[] | DEPLOYED |
| GET | `/api/v1/vaults/{vaultId}/assets` | — / Page,PageSize | 200:AssetSummaryDtoPagedResult | DEPLOYED |
| POST | `/api/v1/vaults/{vaultId}/assets` | CreateAssetRequest | 200:AssetDetailDto | DEPLOYED |
| GET | `/api/v1/vaults/{vaultId}/assets/{assetId}` | — | 200:AssetDetailDto | DEPLOYED |
| PUT | `/api/v1/vaults/{vaultId}/assets/{assetId}` | UpdateAssetRequest | 200:AssetDetailDto | DEPLOYED |
| DELETE | `/api/v1/vaults/{vaultId}/assets/{assetId}` | — | 200:— | DEPLOYED |
| PUT | `/api/v1/vaults/{vaultId}/assets/{assetId}/handover-instructions` | UpdateHandoverInstructionsRequest | 200:AssetDetailDto | DEPLOYED |
| GET | `/api/v1/vaults/{vaultId}/assets/{assetId}/secret` | — | 200:AssetSecretDto | DEPLOYED |
| POST | `/api/v1/vaults/{vaultId}/assets/{assetId}/allocations` | AllocationRequest | 200:AllocationDto | DEPLOYED |
| POST | `/api/v1/auth/register` | RegisterRequest | 200:RegisterResponse | DEPLOYED |
| POST | `/api/v1/auth/verify-email` | VerifyEmailRequest | 200:— | DEPLOYED |
| POST | `/api/v1/auth/resend-verification` | ResendVerificationRequest | 200:— | DEPLOYED |
| POST | `/api/v1/auth/login` | LoginRequest | 200:TokenResponse; 202:TwoFactorChallengeResponse | DEPLOYED |
| POST | `/api/v1/auth/2fa/verify` | TwoFactorVerifyRequest | 200:TokenResponse | DEPLOYED |
| POST | `/api/v1/auth/2fa/resend` | TwoFactorResendRequest | 200:— | DEPLOYED |
| POST | `/api/v1/auth/google` | GoogleLoginRequest | 200:TokenResponse; 202:TwoFactorChallengeResponse | DEPLOYED |
| POST | `/api/v1/auth/refresh` | RefreshTokenRequest | 200:TokenResponse | DEPLOYED |
| POST | `/api/v1/auth/logout` | RefreshTokenRequest | 200:— | DEPLOYED |
| POST | `/api/v1/auth/password/forgot` | ForgotPasswordRequest | 200:— | DEPLOYED |
| POST | `/api/v1/auth/password/reset` | ResetPasswordRequest | 200:— | DEPLOYED |
| GET | `/health` | — | 200:— | DEPLOYED |
| POST | `/api/v1/vaults/{vaultId}/assets/{assetId}/documents` | object | 200:DocumentDto | DEPLOYED |
| GET | `/api/v1/vaults/{vaultId}/assets/{assetId}/documents` | — | 200:DocumentDto[] | DEPLOYED |
| GET | `/api/v1/vaults/{vaultId}/assets/{assetId}/documents/{documentId}/content` | — | 200:— | DEPLOYED |
| DELETE | `/api/v1/vaults/{vaultId}/assets/{assetId}/documents/{documentId}` | — | 200:— | DEPLOYED |
| GET | `/api/v1/me` | — | 200:ProfileDto | DEPLOYED |
| PUT | `/api/v1/me` | UpdateProfileRequest | 200:ProfileDto | DEPLOYED |
| PUT | `/api/v1/me/password` | ChangePasswordRequest | 200:TokenResponse | DEPLOYED |
| POST | `/api/v1/me/password` | SetPasswordRequest | 200:TokenResponse | DEPLOYED |
| POST | `/api/v1/me/password/request-code` | — | 200:— | DEPLOYED |
| GET | `/api/v1/me/2fa` | — | 200:TwoFactorStatusDto | DEPLOYED |
| POST | `/api/v1/me/2fa/totp/setup` | TotpSetupRequest | 200:TotpSetupResponse | DEPLOYED |
| POST | `/api/v1/me/2fa/totp/enable` | TwoFactorEnableRequest | 200:EnableTwoFactorResponse | DEPLOYED |
| POST | `/api/v1/me/2fa/email/setup` | — | 200:— | DEPLOYED |
| POST | `/api/v1/me/2fa/email/enable` | TwoFactorEnableRequest | 200:EnableTwoFactorResponse | DEPLOYED |
| POST | `/api/v1/me/2fa/disable/request-code` | — | 200:— | DEPLOYED |
| POST | `/api/v1/me/2fa/disable` | DisableTwoFactorRequest | 200:TokenResponse | DEPLOYED |
| GET | `/api/v1/me/sessions` | — | 200:SessionDto[] | DEPLOYED |
| DELETE | `/api/v1/me/sessions/{sessionId}` | — | 200:— | DEPLOYED |
| GET | `/api/v1/me/activity` | — / Page,PageSize | 200:ActivityEntryDtoPagedResult | DEPLOYED |
| GET | `/api/v1/owner/proof-of-life` | — | 200:ProofOfLifeDto | DEPLOYED |
| POST | `/api/v1/owner/proof-of-life/confirm` | — | 200:ProofOfLifeDto | DEPLOYED |
| PUT | `/api/v1/owner/proof-of-life/settings` | UpdateProofOfLifeSettingsRequest | 200:ProofOfLifeDto | DEPLOYED |
| GET | `/api/v1/owner/vaults/{vaultId}/access-log` | — / From,To,Page,PageSize | 200:AccessLogEntryDtoPagedResult | DEPLOYED |
| GET | `/api/v1/owner/handover-cases` | — / Page,PageSize | 200:OwnerHandoverCaseDtoPagedResult | DEPLOYED |
| GET | `/api/v1/vaults` | — / Status,Page,PageSize | 200:VaultDtoPagedResult | DEPLOYED |
| POST | `/api/v1/vaults` | CreateVaultRequest | 200:VaultDto | DEPLOYED |
| GET | `/api/v1/vaults/{vaultId}` | — | 200:VaultDetailDto | DEPLOYED |
| PUT | `/api/v1/vaults/{vaultId}` | UpdateVaultRequest | 200:VaultDetailDto | DEPLOYED |
| DELETE | `/api/v1/vaults/{vaultId}` | — | 200:— | DEPLOYED |
| PUT | `/api/v1/vaults/{vaultId}/handover-instructions` | UpdateHandoverInstructionsRequest | 200:VaultDetailDto | DEPLOYED |
| GET | `/api/v1/vaults/{vaultId}/executor` | — | 200:VaultExecutorDto | DEPLOYED |
