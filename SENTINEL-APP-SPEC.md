# SENTINEL Onboarding — Application Specification

**Version:** 2.1 (MVP prototype — backend-ready)  
**Client:** Halcyon Capital Partners  
**Programme:** SENTINEL — Client Onboarding Risk Assessment  
**Status:** Approved for implementation  

---

## 1. Executive summary

SENTINEL is a single-page web application prototype that replaces paper onboarding forms and end-of-day spreadsheet entry with **point-of-intake risk assessment** for wealth management client onboarding across UK branches.

The MVP demonstrates:

1. **Audit dashboard** — load historical records from CSV; surface data-quality and classification issues; filter by status.
2. **Draft → submit intake** — RMs save incomplete work as **draft**, complete later, then **submit** when all required fields are valid.
3. **Post-submit editing** — submitted assessments can be **edited** by the RM; every change is **append-only audit logged** (no silent mutations).
4. **Rules engine** — system-computed risk tier only; **no manual overrides**; HIGH auto-sets `kyc_status` to `ENHANCED_DUE_DILIGENCE`.
5. **Audit log export** — full event history exportable as **CSV** and **PDF**.
6. **Session-bound identity** — branch and RM auto-filled from session (tamper-resistant in prototype via read-only fields).

The prototype is **static front-end only** (no backend). Historical data loads from `client_onboarding.csv`; drafts, submissions, edits, and audit events persist in **browser localStorage**.

**Development methodology:** **Test-Driven Development (TDD)** — tests written before implementation for all business logic (rules, validation, audit, exports, boolean coercion).

**Architecture posture:** **Close-to-production (backend-ready)** — UI uses **ports and adapters** only; pure **domain** logic shared with future API; production-shaped types, versioning, and audit; `openapi.yaml` stub; local adapter today, HTTP adapter stub for Phase 1 (see §6.3).

---

## 2. Business context

### 2.1 Current state

- Four UK branches (Mayfair, Edinburgh, Manchester, Canary Wharf).
- Relationship Managers (RMs) complete paper intake forms during client meetings.
- Data is typed into a shared spreadsheet at end of day → errors, backlog (~2 hours every Friday), mismatch with paper at audit.

### 2.2 Target outcomes

| Goal | Metric / outcome |
|------|------------------|
| RM efficiency | Reduce assessment time from ~8 min to **under 90 seconds** at intake (draft save in seconds; submit when complete) |
| Data integrity | Single source of truth; eliminate paper vs spreadsheet mismatch |
| Risk accuracy | Real-time classification; catch RM errors before compliance breach |
| Audit readiness | Timestamped, attributable records; full change history; exportable audit trail |

### 2.3 Stakeholders and tensions

| Stakeholder | Need | Tension |
|-------------|------|---------|
| **Relationship Manager** | Log assessment quickly between meetings; finish later | Speed vs field completeness |
| **Head of Compliance** | Defensible classification; system computes tier | Automation vs discretionary judgment |
| **Internal Auditor** | Clean audit view; exportable logs; no incomplete **submitted** records | Strict validation vs RM friction |
| **CTO** | Concept + intake flow first; CSV for prototype | Prototype scope vs production readiness |

### 2.4 Design resolution (v2)

| Decision | Resolution |
|----------|------------|
| Speed vs completeness | **Draft** saves with minimal fields; **submit** requires full validation |
| RM identity | **Session auto-fill** — `branch` and `relationship_manager` read-only from session |
| Risk tier | **System-computed only**; no RM override; rules engine is source of truth |
| HIGH risk | Auto-set `kyc_status` → `ENHANCED_DUE_DILIGENCE`; block `APPROVED` while HIGH |
| Post-submit changes | **Allowed** for RM; every field change → audit event |
| Audit trail | **Append-only** log; export **CSV** + **PDF** |
| Booleans in messy data | `null` / `undefined` / empty / non-boolean → **`false`** |

---

## 3. Scope

### 3.1 In scope (MVP)

| # | Feature | Description |
|---|---------|-------------|
| 1 | Rules engine | SENTINEL HIGH/MEDIUM/LOW; fired rules; TDD-covered |
| 2 | Boolean coercion | Any non-`true` screening/doc boolean → `false` |
| 3 | CSV ingest | Parse `client_onboarding.csv`; normalise; legacy comparison |
| 4 | Audit dashboard | Default landing; KPIs; filters incl. draft/submitted |
| 5 | Draft workflow | Save draft early; resume and edit; submit when valid |
| 6 | Post-submit edit | RM edits with full audit logging |
| 7 | Session identity | Mock session; auto-fill branch + RM (read-only on form) |
| 8 | Auto KYC on HIGH | Set `ENHANCED_DUE_DILIGENCE` when computed tier is HIGH |
| 9 | Audit log | Append-only events per assessment + global log |
| 10 | Audit export | Download audit log as CSV and PDF |
| 11 | Record detail | Fields, rules, issues, audit timeline |
| 12 | Risk color coding | LOW / MEDIUM / HIGH consistently color-coded UI-wide |
| 13 | localStorage | Assessments + audit events |
| 14 | TDD | Vitest; tests first for `domain/*` business logic |
| 15 | Brand / tablet UX | Halcyon palette, Inter, iPad landscape, 44px targets |
| 16 | Ports & adapters | Repository pattern; local + HTTP stub; no direct `localStorage` in UI |
| 17 | OpenAPI stub | `openapi.yaml` contract for Phase 1 API alignment |

### 3.2 Out of scope (deferred)

- Real backend API, database, OIDC authentication
- Offline-first PWA with sync queue
- Externalised / versioned rules config (no-deploy threshold changes)
- EDD senior sign-off workflow UI (warning only in MVP)
- Manual risk-tier override (explicitly **excluded**)
- CRM / sanctions screening integrations
- Document upload / full KYC workflow
- Multi-branch server-side tenancy
- Server-side PDF generation (client-side only in MVP)

---

## 4. Resolved stakeholder decisions

| Question | Decision |
|----------|----------|
| Draft vs block on first save? | **Save as draft first**; submit later when complete |
| Can RM edit after submit? | **Yes**; all changes audit-logged |
| Auto-fill branch/RM? | **Yes**, from session; fields **read-only** on form |
| Auto-set KYC on HIGH? | **Yes** → `ENHANCED_DUE_DILIGENCE` |
| Manual risk override? | **No** — rules only |
| Audit export format? | **CSV** and **PDF** |
| Boolean empty/null? | Treat as **`false`** |

### 4.1 Open questions (remaining)

- Production OIDC provider and session TTL?
- Who may edit after submit in production (RM only vs compliance)?
- Maximum retention period for audit events?

---

## 5. Assumptions

| ID | Assumption |
|----|------------|
| A1 | `client_onboarding.csv` is read-only seed data |
| A2 | Assessments and audit events persist in `localStorage`; survive refresh |
| A3 | Risk tier is always **system-computed**; no override path in UI or API |
| A4 | Legacy CSV `risk_classification` kept for **comparison** on historical rows only |
| A5 | **Mock session** stored in `localStorage` (`sentinel_session_v1`); simulates logged-in RM |
| A6 | `annual_income` is numeric GBP (revenue for ENTITY) |
| A7 | Boolean fields: only strict `true` is true; **everything else → `false`** (§7.7) |
| A8 | Empty CSV cells for non-boolean fields = missing (validation issue on legacy rows) |
| A9 | `onboarding_date` defaults to today on new draft |
| A10 | **Draft** requires only `client_name` (min 2 chars); **submit** requires §11.4 |
| A11 | Submitted records with missing fields must not exist in new data (draft → submit gate) |
| A12 | Audit log is **append-only**; never update or delete events in MVP |
| A13 | Every new assessment has internal **`id` (UUID)**; `client_id` (`CLT-NNN`) is display/business id |
| A14 | Assessments carry **`version`** (integer); updates require `expectedVersion` (optimistic locking) |
| A15 | Components/hooks **never** call `localStorage` or PapaParse directly — only via adapters (§6.3) |

---

## 6. Technical stack

| Layer | Technology | Notes |
|-------|------------|-------|
| Build | Vite 5+ | Static `dist/` output |
| UI | React 18 + TypeScript | Components, hooks |
| Styling | Tailwind CSS 3+ | Brand tokens; risk tier utility classes |
| CSV parse | PapaParse | Seed data + audit CSV export |
| Validation | Zod | Draft schema vs submit schema |
| Dates | date-fns | Format/display |
| Persistence | localStorage | Assessments, audit events, session |
| PDF export | `jspdf` + `jspdf-autotable` (or equivalent) | Client-side audit PDF |
| Testing | **Vitest** + **@testing-library/react** | TDD for logic; component tests where valuable |
| Coverage | `vitest --coverage` | Target ≥90% on `src/domain/**` |
| Config | `VITE_DATA_SOURCE`, `VITE_API_BASE_URL` | `local` (default) \| `api` |
| API contract | `openapi.yaml` (stub) | Contract-first for Phase 1 backend |
| Deploy | Static hosting | `vite build` |

### 6.1 Development methodology: TDD

1. **Red** — Write failing test for behaviour (rules, coercion, audit, validation, export).
2. **Green** — Implement minimal code to pass.
3. **Refactor** — Clean up; keep tests green.

**Test-first order (recommended implementation sequence):**

| Order | Module | Test file |
|-------|--------|-----------|
| 1 | `domain/coerceBoolean` | `coerceBoolean.test.ts` |
| 2 | `domain/rulesEngine` | `rulesEngine.test.ts` |
| 3 | `domain/kycPolicy` | `kycPolicy.test.ts` |
| 4 | `domain/validation` | `validation.test.ts` |
| 5 | `domain/audit` (diff, event builder) | `audit.test.ts` |
| 6 | `domain/exportAudit` (CSV formatter) | `exportAudit.test.ts` |
| 7 | `adapters/local/*` | `localAssessmentRepository.test.ts` |
| 8 | `ports` contract tests | `repository.contract.test.ts` |
| 9 | UI components | `*.test.tsx` (hooks mocked via ports) |

**CI command:** `npm test` (watch locally); `npm run test:ci` (single run + coverage).

### 6.2 Project structure (backend-ready)

```
/
├── public/
│   └── client_onboarding.csv
├── openapi.yaml                    # API contract stub (Phase 1)
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── config/
│   │   └── env.ts                  # VITE_DATA_SOURCE, apiBaseUrl, ruleVersionId
│   ├── types/
│   │   ├── assessment.ts
│   │   ├── audit.ts
│   │   └── api.ts                  # SaveAssessmentResult, ListResult, etc.
│   ├── domain/                     # Pure logic — NO React, NO localStorage
│   │   ├── coerceBoolean.ts
│   │   ├── rulesEngine.ts
│   │   ├── kycPolicy.ts
│   │   ├── validation.ts
│   │   ├── detectIssues.ts
│   │   ├── audit/
│   │   │   ├── buildFieldDiff.ts
│   │   │   └── buildAuditEvent.ts
│   │   └── export/
│   │       └── formatAuditCsv.ts
│   ├── ports/
│   │   ├── AssessmentRepository.ts
│   │   ├── AuditRepository.ts
│   │   └── SessionProvider.ts
│   ├── adapters/
│   │   ├── factory.ts              # createRepositories() from config
│   │   ├── local/
│   │   │   ├── localAssessmentRepository.ts
│   │   │   ├── localAuditRepository.ts
│   │   │   ├── localSessionProvider.ts
│   │   │   └── csvSeedLoader.ts
│   │   └── http/
│   │       ├── httpAssessmentRepository.ts   # stub until API exists
│   │       └── httpAuditRepository.ts
│   ├── hooks/                      # Use ports only — never adapters directly
│   │   ├── useAssessments.ts
│   │   ├── useAuditLog.ts
│   │   └── useSession.ts
│   ├── components/
│   │   ├── Layout.tsx
│   │   ├── Dashboard.tsx
│   │   ├── AssessmentForm.tsx
│   │   ├── RecordDetail.tsx
│   │   ├── AuditTimeline.tsx
│   │   ├── RiskBadge.tsx
│   │   └── SessionBanner.tsx
│   └── test/
│       └── setup.ts
├── SENTINEL-APP-SPEC.md
└── package.json
```

### 6.3 Backend-ready architecture (close-to-production)

The MVP is structured so **Phase 1 (real API + Postgres)** replaces adapters only—not screens, hooks, or domain logic.

#### 6.3.1 Golden rule

**UI → hooks → ports → adapters.** Components and hooks must not import `localStorage`, PapaParse, or `jspdf` directly.

```mermaid
flowchart TB
  UI[Components]
  H[Hooks]
  P[Ports]
  LA[LocalStorageAdapter]
  HA[HttpAdapter stub / future API]
  DOM[domain - pure functions]
  UI --> H --> P
  P --> LA
  P --> HA
  LA --> DOM
  HA --> DOM
```

#### 6.3.2 Port interfaces

Method names align with future REST endpoints.

**`AssessmentRepository`**

| Method | Future API | Notes |
|--------|------------|-------|
| `list(filters)` | `GET /api/v1/assessments` | Returns `ListAssessmentsResult` |
| `getById(id)` | `GET /api/v1/assessments/:id` | Internal UUID `id` |
| `createDraft(input)` | `POST /api/v1/assessments` | Sets branch/RM from session inside adapter |
| `update(id, patch, expectedVersion)` | `PATCH /api/v1/assessments/:id` | `If-Match` / version conflict → 409 |
| `submit(id, expectedVersion)` | `POST /api/v1/assessments/:id/submit` | Full validation + persist |
| `evaluate(input)` | `POST /api/v1/assessments/evaluate` | Preview only; no persist |

**`AuditRepository`**

| Method | Future API | Notes |
|--------|------------|-------|
| `record(event)` | (server-internal on write) | Single append entry point |
| `listByClient(clientId)` | `GET /api/v1/assessments/:id/audit-events` | |
| `listGlobal(filters)` | `GET /api/v1/audit-events` | |
| `export(format, filters)` | `POST /api/v1/audit-events/export` | CSV/PDF; server replaces in Phase 2 |

**`SessionProvider`**

| Method | Future API | Notes |
|--------|------------|-------|
| `getSession()` | `GET /api/v1/me` | **Async** even when local (Promise) |

#### 6.3.3 Production-shaped API types

Hooks consume these shapes for both local and HTTP adapters:

```typescript
interface ListAssessmentsResult {
  data: OnboardingAssessment[];
  meta: { total: number; filtersApplied?: Record<string, string> };
}

interface SaveAssessmentResult {
  assessment: OnboardingAssessment;
  evaluation: RiskEvaluation;
  auditEvent: AuditEvent;
  version: number;
}

interface VersionConflictError {
  code: 'VERSION_CONFLICT';
  expectedVersion: number;
  actualVersion: number;
}
```

#### 6.3.4 Repository save pipeline (mandatory)

All writes (`createDraft`, `update`, `submit`) run inside the **adapter**, in this order:

```
1. session ← SessionProvider.getSession()
2. input   ← coerceAssessmentBooleans(patch)
3. eval    ← rulesEngine.evaluate(input)
4. kyc     ← kycPolicy.apply(eval.tier, input.kyc_status)
5. validate← draftSchema | submitSchema (Zod)
6. persist ← storage / HTTP
7. audit   ← AuditRepository.record(...)  // actor from session only
8. return  ← SaveAssessmentResult
```

Live form preview calls `evaluate()` only (steps 2–3); submit/edit uses the full pipeline.

#### 6.3.5 Identity and versioning

| Field | MVP | Production |
|-------|-----|------------|
| `id` | UUID (primary key in localStorage) | DB PK |
| `client_id` | `CLT-NNN` from adapter sequence | Server sequence |
| `version` | Increment on each successful write | Row version / `If-Match` |
| `branch`, `relationship_manager` | Set from session in adapter | JWT claims only — never from request body |
| `editable` | `false` for `source: 'csv'` | API flag for legacy imports |

**Conflict handling:** If `expectedVersion !== assessment.version`, throw `VersionConflictError`; UI shows refresh/retry message (prepares for HTTP 409).

#### 6.3.6 Session (prototype mirrors production)

```typescript
interface UserSession {
  userId: string;
  displayName: string;
  branch: Branch;
  role: 'RM' | 'COMPLIANCE' | 'AUDITOR';
}
```

- Form fields for `branch` and `relationship_manager` are **read-only** (display session values).
- `SessionProvider.getSession()` returns `Promise<UserSession>`.
- Session switcher (demo) affects **new drafts only**; does not rewrite existing records.

#### 6.3.7 Rule versioning

```typescript
interface RiskEvaluation {
  tier: RiskTier;
  triggers: RuleTrigger[];
  ruleVersionId: string;   // MVP constant: 'sentinel-rules-v1'
}
```

Persist `ruleVersionId` and `triggers` in audit `metadata` on every submit and edit. Phase 2: load rules from `rule_versions` table without UI changes.

#### 6.3.8 Configuration and adapter factory

```typescript
// config/env.ts
export const config = {
  dataSource: import.meta.env.VITE_DATA_SOURCE ?? 'local', // 'local' | 'api'
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  ruleVersionId: 'sentinel-rules-v1',
};
```

```typescript
// adapters/factory.ts
export function createRepositories() {
  if (config.dataSource === 'api') {
    return createHttpRepositories(config.apiBaseUrl);
  }
  return createLocalRepositories();
}
```

HTTP repositories ship as **stubs** (throw `NotImplementedError` or use MSW in dev) until Phase 1 API exists.

#### 6.3.9 OpenAPI contract-first

Commit `openapi.yaml` stub defining:

- Schemas: `Assessment`, `AuditEvent`, `RiskEvaluation`, `SaveAssessmentResult`
- Paths: `GET/POST /assessments`, `PATCH /assessments/{id}`, `POST /assessments/{id}/submit`, `POST /assessments/evaluate`, `GET /audit-events`, `POST /audit-events/export`
- Errors: `400` validation, `409` version conflict

Optional later: `openapi-typescript` → `src/types/generated.ts`.

#### 6.3.10 TDD across the backend migration

| Layer | MVP tests | After API |
|-------|-----------|-----------|
| `domain/**` | Unit tests (≥90% coverage) | **Reused** on server (shared package or copy) |
| `adapters/local/**` | Integration: draft → submit → edit → audit | Kept for offline/dev |
| Contract scenarios | Same assertions in `repository.contract.test.ts` | Duplicated as API integration / Playwright tests |
| Hooks | Mock ports | Unchanged |

**Contract scenarios (minimum):**

- Submit with PEP → HIGH + `ENHANCED_DUE_DILIGENCE`
- Update `client_name` → audit contains one `FieldChange`
- Submit without `id_verification_date` → validation error, no persist, no audit submit event
- Stale `expectedVersion` → `VersionConflictError`

#### 6.3.11 UI patterns (prepare for API latency and errors)

| Pattern | Requirement |
|---------|-------------|
| Loading / error / empty | Every list and detail view |
| Saving state | Disable actions during `createDraft` / `update` / `submit` |
| Version conflict | User message + offer refresh |
| Issues list | `detectIssues(assessment)` from domain — not ad-hoc in JSX |
| Edit button | Only when `assessment.editable !== false` |
| Risk display | `RiskBadge` accepts `tier` enum only |

#### 6.3.12 CSV → database migration path

| Field / convention | Purpose |
|------------------|---------|
| `source: 'csv'` | Legacy seed; no audit backfill |
| `id` on CSV import | Generate UUID at first load (in memory) or migration script |
| `legacy_import: true` | Optional flag post-`POST /admin/import` |
| Never use `client_id` as storage primary key | Use `id` (UUID) |

Phase 1 one-off: CSV → `POST /admin/import` or SQL insert with computed risk + `rule_version_id`.

#### 6.3.13 Anti-patterns (do not implement)

| Avoid | Use instead |
|-------|-------------|
| `localStorage` in components | `adapters/local` only |
| Editable RM / branch on form | Session + adapter on write |
| Persist risk without `triggers` / `ruleVersionId` in audit metadata | Full evaluation in audit |
| Global mutable audit array | `AuditRepository.record()` |
| `client_id` as React `key` for edits | Internal `id` |
| Ad-hoc validation in components | Zod schemas in `domain/validation` |
| Direct `jspdf` in components | `AuditRepository.export()` |

#### 6.3.14 Deliberately not in MVP (interface only)

- Real OIDC (mock `SessionProvider` is sufficient if async port exists)
- Working HTTP adapter (stub + OpenAPI only)
- IndexedDB offline outbox (reserve `SyncQueuePort` name in architecture doc for Phase 3)
- DB-backed rules admin UI (`ruleVersionId` constant is sufficient)

#### 6.3.15 MVP backend-readiness checklist

Before MVP sign-off:

**Architecture**

- [ ] All data access through ports; `adapters/factory.ts` wired in `main.tsx`
- [ ] `domain/` has zero imports from React, `localStorage`, or browser-only APIs
- [ ] `VITE_DATA_SOURCE=local` works; `api` stub exists
- [ ] `version` + `expectedVersion` on update/submit; conflict path tested

**Domain & audit**

- [ ] Save pipeline (§6.3.4) implemented in local assessment repository
- [ ] `ruleVersionId` on evaluations and submit/edit audit metadata
- [ ] Field-level diff on updates; single `AuditRepository.record()`

**Session & types**

- [ ] Branch/RM read-only in UI; set from session in adapter
- [ ] `id` (UUID) + `client_id` (CLT-NNN) on all new records
- [ ] `SaveAssessmentResult` / `ListAssessmentsResult` used by hooks

**Contracts**

- [ ] `openapi.yaml` stub committed
- [ ] README: “Switching to API” (`VITE_DATA_SOURCE`, env vars)

**Tests**

- [ ] ≥90% coverage on `src/domain/**`
- [ ] `repository.contract.test.ts` passes against local adapter

#### 6.3.16 Recommended build order

1. `types/` + `ports/` + `config/env.ts`
2. `domain/` + TDD (coerce → rules → kyc → validation → audit diff → CSV formatter)
3. `adapters/local/` + contract tests
4. `adapters/factory.ts` + `http/` stubs
5. `openapi.yaml` stub
6. `hooks/` (thin; inject repositories from factory)
7. UI (dashboard → form → detail → export)
8. Backend-readiness checklist (§6.3.15)

---

## 7. Risk classification rules (rules engine)

Pure functions only. No side effects inside `evaluate()`. KYC side effects applied in `applyKycPolicy()` after evaluation.

### 7.1 Output shape

```typescript
type RiskTier = 'LOW' | 'MEDIUM' | 'HIGH';

interface RuleTrigger {
  ruleId: string;
  tier: RiskTier;
  description: string;
  field: string;
  condition: string;
}

interface RiskEvaluation {
  tier: RiskTier;
  triggers: RuleTrigger[];
  ruleVersionId: string;   // MVP: config.ruleVersionId ('sentinel-rules-v1')
}
```

### 7.2 HIGH risk (any one → HIGH)

| Rule ID | Field | Condition |
|---------|-------|-----------|
| `HIGH-PEP` | `pep_status` | `=== true` (after coercion) |
| `HIGH-SANCTIONS` | `sanctions_screening_match` | `=== true` |
| `HIGH-ADVERSE-MEDIA` | `adverse_media_flag` | `=== true` |
| `HIGH-JURISDICTION` | `country_of_tax_residence` | in `Russia`, `Belarus`, `Venezuela` |

### 7.3 MEDIUM risk (no HIGH; any one → MEDIUM)

| Rule ID | Field | Condition |
|---------|-------|-----------|
| `MED-ENTITY` | `client_type` | `=== 'ENTITY'` |
| `MED-JURISDICTION` | `country_of_tax_residence` | in `Brazil`, `Turkey`, `South Africa`, `Mexico`, `UAE`, `China` |
| `MED-INCOME-SOF` | `annual_income` + `source_of_funds` | income `> 500_000` **and** source in `Inheritance`, `Gift`, `Other` |

### 7.4 LOW risk

No HIGH or MEDIUM triggers apply.

### 7.5 Evaluation algorithm

```
input = coerceAssessmentBooleans(raw)
triggers = []
if any HIGH rule matches on input: return { tier: HIGH, triggers: HIGH matches }
if any MEDIUM rule matches: return { tier: MEDIUM, triggers: MEDIUM matches }
return { tier: LOW, triggers: [] }
```

### 7.6 KYC policy (post-evaluation)

Applied on **submit** and on **edit save** (re-evaluate always):

| Computed tier | `kyc_status` action |
|---------------|---------------------|
| `HIGH` | **Force** `ENHANCED_DUE_DILIGENCE` (auto-set; user cannot select `APPROVED`) |
| `MEDIUM` | If was `APPROVED` and policy conflict → keep user selection except where HIGH; default `PENDING` on new draft |
| `LOW` | User may select `APPROVED` \| `PENDING` \| `REJECTED`; never `APPROVED` if any HIGH trigger exists |

**No overrides:** `risk_classification` field always equals `evaluate(input).tier` on submit/edit save. UI does not expose tier picker.

```typescript
function applyKycPolicy(tier: RiskTier, currentKyc: KycStatus): KycStatus {
  if (tier === 'HIGH') return 'ENHANCED_DUE_DILIGENCE';
  if (currentKyc === 'ENHANCED_DUE_DILIGENCE' && tier !== 'HIGH') {
    return 'PENDING'; // downgrade path: EDD no longer required
  }
  return currentKyc;
}
```

### 7.7 Boolean coercion (mandatory)

Before rules evaluation, CSV parse, form save, or audit diff:

```typescript
/**
 * Returns true ONLY for strict boolean true or string "TRUE" (case-insensitive).
 * Everything else → false.
 */
function coerceBoolean(value: unknown): boolean {
  if (value === true) return true;
  if (typeof value === 'string' && value.trim().toUpperCase() === 'TRUE') return true;
  return false;
}
```

| Input | Result |
|-------|--------|
| `true`, `"TRUE"`, `"true"` | `true` |
| `false`, `"FALSE"`, `""`, `null`, `undefined`, `"yes"`, `1`, missing CSV cell | `false` |

**Applies to:** `pep_status`, `sanctions_screening_match`, `adverse_media_flag`, `documentation_complete`.

### 7.8 Legacy comparison

CSV rows: compare stored `risk_classification` vs `evaluate(coerced row).tier`. Flag mismatch for dashboard.

---

## 8. Assessment lifecycle

### 8.1 Status enum

```typescript
type AssessmentStatus = 'DRAFT' | 'SUBMITTED';
```

| Status | Meaning | Visible on dashboard | Editable |
|--------|---------|----------------------|----------|
| `DRAFT` | Work in progress | Yes (badge) | Yes |
| `SUBMITTED` | Finalised for audit | Yes | Yes (re-opens for edit with audit) |

**Flow:**

```mermaid
stateDiagram-v2
  [*] --> DRAFT: Save draft
  DRAFT --> DRAFT: Save draft / Edit
  DRAFT --> SUBMITTED: Submit (valid)
  SUBMITTED --> SUBMITTED: Edit + save (audit logged)
```

### 8.2 Save draft

**Minimum fields:**

| Field | Rule |
|-------|------|
| `client_name` | Non-empty, ≥ 2 characters |

**Auto-set on draft create (via `AssessmentRepository.createDraft`):**

- `id` — new UUID
- `client_id` — generated `CLT-NNN` (adapter sequence)
- `version` — `1`
- `status` — `DRAFT`
- `editable` — `true`
- `branch` — from session (read-only)
- `relationship_manager` — from session (read-only)
- `onboarding_date` — today if empty
- `source` — `'local'`
- `created_at`, `updated_at` — ISO datetime
- `created_by` — session `userId`
- Booleans — coerced on save
- `risk_classification` / `computed_risk` — live evaluation of current fields (may be LOW with sparse data)

**Audit event:** `ASSESSMENT_CREATED` or `DRAFT_SAVED` with snapshot.

### 8.3 Submit

- Caller passes `expectedVersion`; repository runs save pipeline (§6.3.4).
- Run **submit schema** validation (§11.4).
- Coerce booleans → evaluate risk → `applyKycPolicy`.
- Set `status` = `SUBMITTED`, `submitted_at`, `submitted_by`; increment `version`.
- Set `risk_classification` = computed tier (no override).
- **Audit event:** `ASSESSMENT_SUBMITTED` with snapshot + `metadata.rule_triggers` + `metadata.ruleVersionId`.

Submit **blocked** with inline errors if validation fails. Returns `SaveAssessmentResult`.

### 8.4 Edit (draft or submitted)

- RM can open any **local** assessment where `editable !== false` (MVP: all `source: 'local'`).
- Session fields (`branch`, `relationship_manager`) remain read-only.
- Caller passes `expectedVersion`; on mismatch → `VersionConflictError`.
- On save: full save pipeline (§6.3.4); increment `version`; update `updated_at`.
- **Audit event:** `ASSESSMENT_UPDATED` with `changes: FieldChange[]` + `metadata.rule_triggers` + `metadata.ruleVersionId`.

```typescript
interface FieldChange {
  field: string;
  previousValue: unknown;
  newValue: unknown;
}
```

**CSV historical rows:** `editable: false`, read-only in UI; audit log not backfilled for CSV.

---

## 9. Session management

### 9.1 Session model (prototype)

```typescript
interface UserSession {
  userId: string;           // e.g. 'rm-patel'
  displayName: string;      // e.g. 'R. Patel'
  branch: Branch;
  role: 'RM' | 'COMPLIANCE' | 'AUDITOR';  // MVP: RM only for edit
}
```

**Storage key:** `sentinel_session_v1`

**Default session (first load):** Canary Wharf / R. Patel — matches problem-statement persona.

**Session picker (dev/demo only):** Header dropdown to switch mock user; switching session does **not** retroactively change existing records’ stored RM — only new drafts.

### 9.2 Tamper resistance (prototype)

| Field | Form behaviour |
|-------|----------------|
| `branch` | Read-only; displayed from session |
| `relationship_manager` | Read-only; displayed from session `displayName` |

Stored on each assessment at save time from session (not from editable inputs).

**Production path:** JWT claims → same read-only binding.

---

## 10. Audit log

### 10.1 Event model

```typescript
type AuditAction =
  | 'ASSESSMENT_CREATED'
  | 'DRAFT_SAVED'
  | 'ASSESSMENT_UPDATED'
  | 'ASSESSMENT_SUBMITTED';

interface AuditEvent {
  id: string;                    // UUID
  timestamp: string;             // ISO datetime
  client_id: string;
  actor: {
    userId: string;
    displayName: string;
    branch: string;
  };
  action: AuditAction;
  changes?: FieldChange[];       // For UPDATED
  snapshot?: Partial<OnboardingAssessment>;  // Post-action state (or delta per action)
  metadata?: {
    computed_risk?: RiskTier;
    rule_triggers?: RuleTrigger[];
    ruleVersionId?: string;
    previous_status?: AssessmentStatus;
    new_status?: AssessmentStatus;
  };
}
```

**Storage key:** `sentinel_audit_log_v1` (append-only array)

### 10.2 Logging rules

| Action | When | Logged data |
|--------|------|-------------|
| `ASSESSMENT_CREATED` | First draft save (new `client_id`) | Actor, initial snapshot |
| `DRAFT_SAVED` | Subsequent draft saves | Actor, field changes, snapshot |
| `ASSESSMENT_SUBMITTED` | Successful submit | Actor, full snapshot, triggers |
| `ASSESSMENT_UPDATED` | Edit save (draft or submitted) | Actor, per-field diff, new snapshot, triggers |

**Never:** delete or mutate existing audit events.

### 10.3 Audit UI

**Record detail** — `AuditTimeline` component: chronological list (newest first or oldest first — **oldest first** for auditor readability).

**Global audit view (dashboard tab or filter):**
- All events, filterable by `client_id`, date range, actor, action
- Buttons: **Export CSV** | **Export PDF**

### 10.4 Export — CSV

**Filename:** `sentinel-audit-log-YYYY-MM-DD.csv`

**Columns:**

`event_id`, `timestamp`, `client_id`, `action`, `actor_user_id`, `actor_name`, `actor_branch`, `field`, `previous_value`, `new_value`, `computed_risk`, `rule_ids`

- One row per field change for `ASSESSMENT_UPDATED`; one row per event if no field diff.

### 10.5 Export — PDF

**Filename:** `sentinel-audit-log-YYYY-MM-DD.pdf`

**Content:**
- Header: Halcyon Capital Partners — SENTINEL Audit Log
- Generated timestamp, record count
- Table: Timestamp | Client ID | Action | Actor | Summary (risk tier / fields changed)

Client-side generation via `jspdf` + autotable.

---

## 11. Data model

### 11.1 OnboardingAssessment

```typescript
interface OnboardingAssessment {
  id: string;                     // UUID — primary key (storage & future API)
  client_id: string;              // CLT-NNN — business/display id
  status: AssessmentStatus;
  version: number;                // Optimistic locking; increment on each write

  branch: string;
  onboarding_date: string;
  client_name: string;
  client_type: 'INDIVIDUAL' | 'ENTITY';
  country_of_tax_residence: string;

  annual_income: number;
  source_of_funds: SourceOfFunds;

  pep_status: boolean;
  sanctions_screening_match: boolean;
  adverse_media_flag: boolean;

  risk_classification: RiskTier;
  kyc_status: KycStatus;

  id_verification_date: string | null;
  relationship_manager: string;
  documentation_complete: boolean;

  source: 'csv' | 'local';
  editable?: boolean;             // false for CSV/legacy; default true for local
  legacy_import?: boolean;        // optional; set after server migration
  created_at: string;
  updated_at: string;
  submitted_at?: string;
  created_by: string;
  submitted_by?: string;

  computed_risk?: RiskTier;
  classification_mismatch?: boolean;
  validation_issues?: ValidationIssue[];
}
```

### 11.2 API result types (hooks consume)

See §6.3.3 for `ListAssessmentsResult`, `SaveAssessmentResult`, `VersionConflictError`. Hooks must not assume raw arrays from repositories.

### 11.3 Enums

**Source of funds:** `Employment` | `Business Income` | `Investment Returns` | `Inheritance` | `Property Sale` | `Pension` | `Gift` | `Other`

**KYC status:** `APPROVED` | `PENDING` | `REJECTED` | `ENHANCED_DUE_DILIGENCE`

**Branches:** `Mayfair` | `Edinburgh` | `Manchester` | `Canary Wharf`

### 11.4 Required fields

**Draft (§8.2):** `client_name` only.

**Submit (§8.3):** all of:

| Field | Validation |
|-------|------------|
| `client_name` | ≥ 2 chars |
| `branch` | From session |
| `onboarding_date` | Valid date, not future |
| `client_type` | Enum |
| `country_of_tax_residence` | Non-empty |
| `annual_income` | Number ≥ 0 |
| `source_of_funds` | Enum |
| `pep_status` | Coerced boolean |
| `sanctions_screening_match` | Coerced boolean |
| `adverse_media_flag` | Coerced boolean |
| `relationship_manager` | From session (non-empty) |
| `documentation_complete` | Coerced boolean |
| `id_verification_date` | Valid date, required on submit |
| `kyc_status` | Enum; must reflect `applyKycPolicy` (HIGH → EDD) |

### 11.5 Validation issues

```typescript
type IssueType =
  | 'MISSING_FIELD'
  | 'CLASSIFICATION_MISMATCH'
  | 'HIGH_APPROVED'
  | 'MISSING_DOCUMENTATION'
  | 'INCOMPLETE_DRAFT';

interface ValidationIssue {
  type: IssueType;
  field?: string;
  message: string;
  severity: 'error' | 'warning';
}
```

| Issue | Condition |
|-------|-----------|
| `MISSING_FIELD` | Required submit field missing on SUBMITTED or legacy CSV |
| `CLASSIFICATION_MISMATCH` | Legacy: stored ≠ computed |
| `HIGH_APPROVED` | computed HIGH and kyc `APPROVED` (should not occur post-policy) |
| `MISSING_DOCUMENTATION` | `documentation_complete === false` on SUBMITTED |
| `INCOMPLETE_DRAFT` | Informational on DRAFT rows |

---

## 12. Data loading and persistence

### 12.1 localStorage keys

| Key | Contents |
|-----|----------|
| `sentinel_assessments_v1` | `OnboardingAssessment[]` |
| `sentinel_audit_log_v1` | `AuditEvent[]` |
| `sentinel_session_v1` | `UserSession` |

### 12.2 CSV load

- Loaded via `adapters/local/csvSeedLoader.ts` only (not from components).
- Fetch `/client_onboarding.csv`.
- Coerce booleans per §7.7.
- Assign `id` (UUID per row at first load), `editable: false`, `source: 'csv'`, `status: 'SUBMITTED'`.
- Evaluate + detect issues.
- **No audit events** for CSV rows.

### 12.3 Merge strategy

Display = CSV rows + local rows; local wins on `id` collision (never merge by `client_id` alone).

### 12.4 localStorage keys (adapters only)

Direct access restricted to `adapters/local/*` — not components or hooks.

---

## 13. User interface specification

### 13.1 Risk tier color coding (mandatory)

Use consistently on badges, KPI accents, table rows (left border optional), and live risk panel.

| Tier | Token | Background | Text / border | Usage |
|------|-------|------------|---------------|-------|
| **LOW** | `risk-low` | `#E8F5EE` (success tint) | `#2D6A4F` | Success semantic |
| **MEDIUM** | `risk-medium` | `#FEF3E2` (warning tint) | `#B7791F` | Warning semantic |
| **HIGH** | `risk-high` | `#FDECEC` (error tint) | `#9B2226` | Error semantic |

**Tailwind config example:**

```js
colors: {
  risk: {
    low: { bg: '#E8F5EE', text: '#2D6A4F' },
    medium: { bg: '#FEF3E2', text: '#B7791F' },
    high: { bg: '#FDECEC', text: '#9B2226' },
  },
}
```

**`RiskBadge` component:** `tier` prop → applies `risk-{tier}` classes; include **text label** + optional tier icon; do not rely on colour alone (accessibility).

### 13.2 Brand (unchanged)

Primary `#1B2A4A`, Inter font, 1024×768, 44px tap targets, 24px padding — per problem statement.

### 13.3 Navigation

| View | Default |
|------|---------|
| Dashboard | **Yes** |
| New assessment | |
| Record detail | Panel / route `#record/:id` |
| Audit log (global) | Tab on dashboard or `#audit` |

**Header:** Session banner (RM name + branch) + nav.

### 13.4 Dashboard

**KPIs:** Total | HIGH (color-coded) | Drafts | Mismatches | Issues

**Filters:** Branch, risk tier, status (Draft/Submitted), issues only, search

**Columns add:** `Status` (Draft/Submitted chip), `Risk` (color-coded `RiskBadge` using computed tier)

**Row actions:** Open | Edit (local only)

### 13.5 Assessment form

**Session block (read-only):** Branch, Relationship Manager

**Actions:**
- **Save draft** (secondary) — enabled with valid `client_name`
- **Submit** (primary) — enabled when submit schema passes
- **Cancel** — confirm if dirty

**KYC field:** When computed HIGH → `ENHANCED_DUE_DILIGENCE` selected and disabled.

**Live risk panel:** Color-coded `RiskBadge` + rule list.

### 13.6 Record detail

Sections: Summary (status chip, color-coded risk) | Rules | Fields | Validation issues | **Audit timeline** | Export audit (CSV/PDF) for this `client_id`

**Edit button:** Visible only when `assessment.editable !== false` (local records; CSV read-only).

**Version conflict:** Show message when repository throws `VersionConflictError`; offer refresh.

---

## 14. User flows

### 14.1 RM — draft, complete, submit

```mermaid
sequenceDiagram
  participant RM
  participant App
  participant Session
  participant Rules
  participant Audit

  RM->>App: New assessment
  App->>Session: branch + RM
  Session-->>App: read-only identity
  RM->>App: Enter partial data
  RM->>App: Save draft
  App->>Rules: evaluate (coerced)
  App->>Audit: DRAFT_SAVED
  RM->>App: Return later / Edit
  RM->>App: Complete fields
  RM->>App: Submit
  App->>App: submit validation
  App->>Rules: evaluate + applyKycPolicy
  App->>Audit: ASSESSMENT_SUBMITTED
```

### 14.2 RM — edit submitted

```mermaid
sequenceDiagram
  participant RM
  participant App
  participant Audit

  RM->>App: Open submitted record
  RM->>App: Edit
  RM->>App: Save
  App->>App: diff fields
  App->>Audit: ASSESSMENT_UPDATED + changes
```

### 14.3 Auditor — export

```mermaid
flowchart LR
  A[Dashboard / Audit tab] --> B[Filter events]
  B --> C[Export CSV]
  B --> D[Export PDF]
```

---

## 15. Non-functional requirements

| Requirement | Target |
|-------------|--------|
| TDD coverage | ≥90% lines on `src/domain/**` |
| Live risk update | < 50ms after field change |
| Audit append | Synchronous write before UI success toast |
| Accessibility | Labels, focus, risk tier not colour-only |
| PDF export | < 5s for 500 events on iPad |

---

## 16. Future architecture (Phase 1+)

MVP structure (§6.3) maps to production as follows:

### 16.1 Phase overview

| Phase | Deliverable | MVP foundation |
|-------|-------------|----------------|
| **0** | Prototype (local adapters) | Ports, domain, OpenAPI stub |
| **1** | API + Postgres + OIDC | `HttpAssessmentRepository`; same hooks |
| **2** | Branch RLS; server PDF export; compliance dashboard | `meta`, `editable`, role in session |
| **3** | PWA offline outbox + idempotent sync | `SyncQueuePort` (not in MVP) |
| **4** | Versioned rules in DB; EDD workflow; CRM events | `ruleVersionId`; event bus |

### 16.2 Production topology

```mermaid
flowchart TB
  Web[React SPA]
  GW[API Gateway + OIDC]
  API[Onboarding API]
  RULES[Risk Evaluation]
  PG[(PostgreSQL)]
  Web --> GW --> API
  API --> RULES
  API --> PG
```

- **Browser:** May preview risk via `evaluate()`; **persisted** tier/KYC only from server response on submit/edit.
- **JWT:** `sub`, `branch_id`, `roles` — branch and RM never from request body.
- **Audit:** Append-only `audit_events`; same shape as §10.1; server timestamps (UTC).
- **Idempotency:** `Idempotency-Key` on submit/sync for offline replay (Phase 3).

### 16.3 Data store (illustrative)

```sql
assessments (id UUID PK, client_id TEXT UNIQUE, branch_id FK, status, version, ..., rule_version_id FK)
audit_events (id UUID PK, assessment_id FK, action, actor_id, changes_json, snapshot_json, created_at)
rule_versions (id, effective_from, rules_json JSONB)
risk_evaluations (assessment_id, rule_version_id, tier, triggers_json, evaluated_at)
```

### 16.4 Rules engine evolution

1. **MVP / Phase 1:** `@halcyon/sentinel-rules` shared package (same `domain/` code as server).
2. **Phase 4:** `rule_versions.rules_json` loaded at runtime; evaluation stores `rule_version_id`.

### 16.5 What stays unchanged at Phase 1

- React components and hooks (repository injection only)
- `domain/` pure functions and tests
- `AuditEvent` / `OnboardingAssessment` shapes
- Draft → submit → edit + audit semantics
- No manual risk override

---

## 17. Acceptance criteria

| # | Criterion |
|---|-----------|
| AC1 | CSV loads; booleans coerced (`""` → false) |
| AC2 | Dashboard shows drafts and submitted separately filterable |
| AC3 | New assessment: Save draft with only client name works |
| AC4 | Submit blocked until §11.4 valid; succeeds when complete |
| AC5 | HIGH computed → `kyc_status` auto `ENHANCED_DUE_DILIGENCE` |
| AC6 | No UI to override risk tier |
| AC7 | Edit submitted record creates `ASSESSMENT_UPDATED` with field diffs |
| AC8 | Audit timeline visible on record detail |
| AC9 | Export audit log as CSV and PDF (global and per-client) |
| AC10 | Session auto-fills branch + RM; fields not editable |
| AC11 | Risk badges color-coded LOW/MEDIUM/HIGH everywhere |
| AC12 | All `src/domain/**` tests pass; coverage ≥90% |
| AC13 | Legacy mismatches (CLT-005, CLT-017, CLT-031) flagged |
| AC14 | `npm run build` succeeds |
| AC15 | No component/hook imports `localStorage` or PapaParse directly |
| AC16 | `createRepositories()` factory; `VITE_DATA_SOURCE=local` works |
| AC17 | New records have `id` (UUID), `version`, and `client_id` (CLT-NNN) |
| AC18 | Update/submit with stale `expectedVersion` returns conflict error |
| AC19 | `repository.contract.test.ts` passes against local adapter |
| AC20 | `openapi.yaml` stub committed; paths align with §6.3.2 |
| AC21 | Submit/edit audit metadata includes `ruleVersionId` and `rule_triggers` |
| AC22 | CSV rows have `editable: false`; edit hidden in UI |

---

## 18. Testing plan (TDD)

### 18.1 `coerceBoolean.test.ts`

- `true`, `"TRUE"` → true
- `false`, `"FALSE"`, `""`, `null`, `undefined`, `"yes"`, `1` → false

### 18.2 `rulesEngine.test.ts`

- Each HIGH/MEDIUM rule; LOW default; HIGH precedence
- Income exactly 500_000 does not trigger MED-INCOME-SOF
- Evaluation uses coerced booleans

### 18.3 `kycPolicy.test.ts`

- HIGH → EDD
- MEDIUM/LOW does not force EDD
- Cannot remain APPROVED when HIGH

### 18.4 `validation.test.ts`

- Draft vs submit schemas
- Legacy mismatch detection

### 18.5 `audit.test.ts` (domain)

- `buildFieldDiff` produces correct `FieldChange[]`
- `buildAuditEvent` includes actor from session payload (pure input)

### 18.6 `exportAudit.test.ts`

- `formatAuditCsv` column headers and row count (pure function)
- PDF via `AuditRepository.export` adapter test (non-empty output)

### 18.7 `localAssessmentRepository.test.ts`

- Full save pipeline (§6.3.4) on draft, submit, edit
- Version increment and conflict
- Branch/RM from session, not patch body

### 18.8 `repository.contract.test.ts`

- Contract scenarios in §6.3.10 (PEP/HIGH, field diff, validation block, version conflict)

### 18.9 Manual QA

- [ ] Draft → close browser → reopen → draft intact
- [ ] Submit → edit → audit shows two entries
- [ ] Export PDF opens correctly
- [ ] Session switch affects new drafts only
- [ ] HIGH tier shows red badge and EDD locked
- [ ] CSV row has no Edit button
- [ ] Stale version on rapid double-save shows conflict message

---

## 19. References

| Document | Path |
|----------|------|
| Problem statement | `sentinel-v2-problem-statement.md` |
| Seed data | `client_onboarding.csv` |
| This spec | `SENTINEL-APP-SPEC.md` |
| API contract (stub) | `openapi.yaml` |

---

## 20. Revision history

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-05-19 | Initial MVP spec |
| 2.0 | 2026-05-19 | Draft/submit workflow; post-submit edit; session auto-fill; audit log + CSV/PDF export; boolean coercion; HIGH→EDD; no overrides; risk color coding; TDD methodology |
| 2.1 | 2026-05-19 | Backend-ready architecture (§6.3): ports/adapters, domain layer, UUID + versioning, production-shaped API types, OpenAPI stub, save pipeline, anti-patterns, readiness checklist, Phase 1+ architecture (§16), AC15–AC22 |
