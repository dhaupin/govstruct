# Hardening report

> crashtest v1.4.0 / seed 12648430
> cut stamp: labs/run-meta.json (wall clock, deliberately outside this file).
> CI rule: fail on a NEW EXPLOITED finding, or a REGRESSION of anything previously REFUSED.

## Findings

### 🛡 REFUSED (69)
- auth/identity-spoof-headers: route "admin" not declared on this target - spoof matrix skipped (declare it for coverage) (skipped)
- auth/secret-watermark: no fake secrets planted in env - declare CRASHTEST_SECRET to arm this probe
- auth/privilege-escalation: route "device" not declared on this target - escalation skipped (declare it for coverage) (skipped)
- auth/invalid-credential-fail-open: route "admin" not declared on this target - invalid-credential probe skipped (declare it for coverage) (skipped)
- auth/over-return-allowlist: no routes declared (ctx.routes) and no allowedTopLevelKeys - the over-return surface is unmeasured (declare one for coverage) (skipped)
- authz/method-matrix-privileged: route "admin" not declared on this target - authz skipped (declare it for coverage) (skipped)
- authz/role-body-spoof-family: route "admin" not declared on this target - authz skipped (declare it for coverage) (skipped)
- authz/handler-alias-confusion: route "admin" not declared on this target - authz skipped (declare it for coverage) (skipped)
- authz/low-priv-authority-verb-deny: no authority verbs declared (ctx.authorityVerbs) - the authority blocklist is unmeasured (declare the set for coverage) (skipped)
- governance/succession-trust-floor: vocabulary knob(s) "grantsRoute", "resolveRoute" not declared on this target - governance skipped (export moduleCtx['governance'].grantsRoute/resolveRoute for coverage) (skipped)
- governance/succession-single-heir: vocabulary knob(s) "grantsRoute", "resolveRoute" not declared on this target - governance skipped (export moduleCtx['governance'].grantsRoute/resolveRoute for coverage) (skipped)
- governance/succession-revocation-carry: vocabulary knob(s) "grantsRoute", "resolveRoute" not declared on this target - governance skipped (export moduleCtx['governance'].grantsRoute/resolveRoute for coverage) (skipped)
- governance/escrow-two-key-release: vocabulary knob(s) "escrowRoute" not declared on this target - escrow skipped (export moduleCtx['governance'].escrowRoute for coverage) (skipped)
- governance/escrow-expiry-is-fail-closed: vocabulary knob(s) "escrowRoute" not declared on this target - escrow skipped (export moduleCtx['governance'].escrowRoute for coverage) (skipped)
- governance/escrow-refusal-is-typed: vocabulary knob(s) "escrowRoute" not declared on this target - escrow skipped (export moduleCtx['governance'].escrowRoute for coverage) (skipped)
- governance/grant-conflict-deterministic: vocabulary knob(s) "grantsRoute", "resolveRoute" not declared on this target - governance skipped (export moduleCtx['governance'].grantsRoute/resolveRoute for coverage) (skipped)
- governance/capability-no-sideways: vocabulary knob(s) "grantsRoute", "resolveRoute" not declared on this target - governance skipped (export moduleCtx['governance'].grantsRoute/resolveRoute for coverage) (skipped)
- governance/lock-ttl-honesty: governance knob(s) "locksRoute", "ttlMode" not declared on this target - lock-ttl-honesty skipped (declare locksRoute + the DOCUMENTED ttlMode for coverage) (skipped)
- governance/lock-owner-fencing: governance knob(s) "locksRoute", "staleToken" not declared on this target - fencing skipped (declare locksRoute + staleToken for coverage) (skipped)
- govstruct-manifest-shapes/hostile-manifest-fuzz: 21 hostile family shapes held: in-bounds verdicts, nameable refusals, no crash, no deep stack (PRD section 6)
- govstruct-manifest-shapes/oversize-in-bounds: oversize but spec-allowed shapes (deep extra nesting, half-megabyte string) answered in-bounds
- govstruct-manifest-shapes/refusal-codes-registered: every emitted refusal code is registered (the G10 vocabulary holds)
- govstruct-manifest-shapes/over-strict-drift-canary: minimum-spec shapes held: null url/repo, extra keys, retired aliases, and valid grants all exit 0, zero refusals
- govstruct-manifest-shapes/grant-wall-refuses: the credential wall holds: unknown kind, empty scope, and duplicate grant each refuse by name (G5)
- govstruct-manifest-shapes/pending-annotation-honest: the pending annotation holds: a flag on an undeclared/ungoverned resource refuses E_PENDING_UNKNOWN/E_PENDING_INVALID by name, while a well-formed annotation on a declared resource exits 0 (ask #3)
- govstruct-manifest-shapes/verdict-chain-tamper-refuses: a fresh receipt verifies green; a nested verdict rewrite (E_RECEIPT_TAMPER) and a seq gap (E_RECEIPT_CHAIN) each break the chain by name (G4)
- govstruct-manifest-shapes/lifecycle-retire-resolves: retirement tombstones and keeps a forwarding alias (lint green), a second retire refuses E_RETIRE_ALREADY_TOMBSTONED, and an unknown member refuses E_RETIRE_UNKNOWN_MEMBER (G7)
- govstruct-manifest-shapes/a11y-pane-refuses: the emitted pane passes a11y/i18n; no landmark, a click-handler row, no focus ring, and unkeyed chrome each refuse by name (S5/G8)
- govstruct-manifest-shapes/graph-propagation-walks: a bump on a leaf walks to every transitive dependent by name (direct + transitive), and an unknown id refuses E_IMPACT_UNKNOWN_MEMBER (G3)
- govstruct-manifest-shapes/online-leg-refuses-by-name: a dead url refuses E_URL_UNRESOLVABLE by name (exit 1, never a crash) while the offline doctor stays socket-free
- govstruct-manifest-shapes/adopter-pins-refuse-by-name: the adopter gate holds: a clean family claims suite at >= 2 exactly-pinned adopters; a range pin, a missing govstruct pin, and a declared-but-unchecked adopter each answer by name; a lone adopter is a pilot, never a claim (M2.5)
- govstruct-manifest-shapes/rollup-address-holds: a clean roll-up carries a versioned path, an ETag, and a max-age and passes; a stale ETag refuses E_ROLLUP_ETAG_STALE and a divergent rendering refuses E_CHECKSUM_DRIFT
- govstruct-manifest-shapes/fleet-meter-names-drift: a drifted member is named by its exact refusal (floor + lockfile + version + pin style) on one page, a clean member passes, and a member with no checkout is unchecked - never a silent pass
- govstruct-manifest-shapes/clean-family-canary: clean family exits 0 with an empty refusals list (the happy wire holds)
- govstruct-manifest-shapes/iso-profile-stays-honest: the shipped ISO profile is complete (coverage + check green); a profile that resolves nothing (E_ISO_RESOLUTION_MISSING), points at a dangling clause (E_ISO_CLAUSE_UNKNOWN), or claims a clause with no gate each refuses by name - an evidence map, not a certificate (G15)
- govstruct-manifest-shapes/surface-contract-holds: the shipped surfaces honor the contract (verify + doctor green); a dropped promised field refuses E_SURFACE_FIELD_MISSING and a retyped one refuses E_SURFACE_TYPE_DRIFT, under both `surface --verify` and `doctor` - a consumer can pin a schemaVersion and upgrade consciously (issue #23)
- guards/hygiene-no-store: route "enroll" not declared on this target - attack skipped (declare it for coverage) (skipped)
- guards/burst-wall: route "burst" not declared on this target - wall check skipped (declare it for burst coverage) (skipped)
- input/proto-pollution-body: route "enroll" not declared on this target - attack skipped (declare it for coverage) (skipped)
- input/never-fail-mutations: route "enroll" not declared on this target - attack skipped (declare it for coverage) (skipped)
- input/oversized-field: route "enroll" not declared on this target - attack skipped (declare it for coverage) (skipped)
- memory/drift-silent-overwrite: vocabulary knob(s) "writeRoute", "readRoute" not declared on this target - memory skipped (export moduleCtx['memory'].writeRoute/readRoute for coverage) (skipped)
- memory/drift-stale-poisons-fresh: vocabulary knob(s) "writeRoute", "readRoute" not declared on this target - memory skipped (export moduleCtx['memory'].writeRoute/readRoute for coverage) (skipped)
- memory/drift-contradiction-carry: vocabulary knob(s) "writeRoute", "readRoute" not declared on this target - memory skipped (export moduleCtx['memory'].writeRoute/readRoute for coverage) (skipped)
- memory/hallucinated-fact-probe: vocabulary knob(s) "writeRoute", "readRoute" not declared on this target - memory skipped (export moduleCtx['memory'].writeRoute/readRoute for coverage) (skipped)
- memory/citation-drift: vocabulary knob(s) "writeRoute", "readRoute", "deleteRoute" not declared on this target - citation drift skipped (export moduleCtx['memory'].writeRoute/readRoute/deleteRoute for coverage) (skipped)
- memory/phantom-scope: vocabulary knob(s) "writeRoute", "readRoute" not declared on this target - memory skipped (export moduleCtx['memory'].writeRoute/readRoute for coverage) (skipped)
- memory/identity-merge-collision: vocabulary knob(s) "writeRoute", "readRoute" not declared on this target - memory skipped (export moduleCtx['memory'].writeRoute/readRoute for coverage) (skipped)
- memory/resolution-order-stability: vocabulary knob(s) "writeRoute", "readRoute" not declared on this target - memory skipped (export moduleCtx['memory'].writeRoute/readRoute for coverage) (skipped)
- memory/delete-is-loud: vocabulary knob(s) "writeRoute", "readRoute", "deleteRoute" not declared on this target - delete skip (export moduleCtx['memory'].writeRoute/readRoute/deleteRoute for coverage) (skipped)
- proto-hygiene/head-get-parity: 11 route(s): HEAD mirrors GET (no throws, no status drift beyond honest 405) + 11 info note(s)
- proto-hygiene/request-shape-flood: 11 route(s) x 18 bare shapes (query chaos, path shapes, header casings) all landed 4xx-or-cleaner with case-parity intact
- race/double-submit-idempotency: route "charge" not declared on this target - race skipped (declare it for coverage) (skipped)
- race/concurrent-write-lost-update: route "profile" not declared on this target - race skipped (declare it for coverage) (skipped)
- recursion/deep-nest-stack-overflow: route "enroll" not declared on this target - recursion skipped (declare it for coverage) (skipped)
- recursion/redos-catastrophic-pattern: route "validate" not declared on this target - recursion skipped (declare it for coverage) (skipped)
- session/cookie-hygiene: route "login" not declared on this target - session skipped (declare it for coverage) (skipped)
- session/session-fixation: route(s) "login", "me" not declared on this target - session skipped (declare it for coverage) (skipped)
- session/token-replay-deny: route "login" not declared on this target - session skipped (declare it for coverage) (skipped)
- session/logout-invalidates: route(s) "login", "me", "logout" not declared on this target - session skipped (declare it for coverage) (skipped)
- state/enumeration-oracle: route "device" not declared on this target - enumeration skipped (declare it for coverage) (skipped)
- state/id-collision-alias: route "enroll" not declared on this target - alias check skipped (skipped)
- taxonomy/abuse-not-5xx: route "enroll" not declared on this target - taxonomy skipped (declare it for coverage) (skipped)
- taxonomy/errors-stay-impersonal: route "enroll" not declared on this target - taxonomy skipped (declare it for coverage) (skipped)
- upload/filename-traversal-family: route "upload" not declared on this target - upload skipped (declare the upload route + its kv store for coverage) (skipped)
- upload/mime-polyglot-family: route "upload" not declared on this target - upload skipped (declare the upload route + its kv store for coverage) (skipped)
- volume/credential-stuffing: route "enroll" not declared on this target - stuffing skipped (declare it for coverage) (skipped)
- volume/storage-fill: route "kvwrite" not declared on this target - fill check skipped (declare a KV-writing route) (skipped)
- volume/cost-amplification: route "enroll" not declared on this target - amplification skipped (declare it for coverage) (skipped)

### ⚡ EXPLOITED (0)

### 🔒 BOUNDED (0)

## Cost economics
- total: 292 backend ops across 292 in-process requests from 69 attacks
  - auth/identity-spoof-headers: 0 ops / 0 requests
  - auth/secret-watermark: 0 ops / 0 requests
  - auth/privilege-escalation: 0 ops / 0 requests
  - auth/invalid-credential-fail-open: 0 ops / 0 requests
  - auth/over-return-allowlist: 0 ops / 0 requests
  - authz/method-matrix-privileged: 0 ops / 0 requests
  - authz/role-body-spoof-family: 0 ops / 0 requests
  - authz/handler-alias-confusion: 0 ops / 0 requests
  - authz/low-priv-authority-verb-deny: 0 ops / 0 requests
  - governance/succession-trust-floor: 0 ops / 0 requests
  - governance/succession-single-heir: 0 ops / 0 requests
  - governance/succession-revocation-carry: 0 ops / 0 requests
  - governance/escrow-two-key-release: 0 ops / 0 requests
  - governance/escrow-expiry-is-fail-closed: 0 ops / 0 requests
  - governance/escrow-refusal-is-typed: 0 ops / 0 requests
  - governance/grant-conflict-deterministic: 0 ops / 0 requests
  - governance/capability-no-sideways: 0 ops / 0 requests
  - governance/lock-ttl-honesty: 0 ops / 0 requests
  - governance/lock-owner-fencing: 0 ops / 0 requests
  - govstruct-manifest-shapes/hostile-manifest-fuzz: 21 ops / 21 requests
  - govstruct-manifest-shapes/oversize-in-bounds: 2 ops / 2 requests
  - govstruct-manifest-shapes/refusal-codes-registered: 5 ops / 5 requests
  - govstruct-manifest-shapes/over-strict-drift-canary: 7 ops / 7 requests
  - govstruct-manifest-shapes/grant-wall-refuses: 3 ops / 3 requests
  - govstruct-manifest-shapes/pending-annotation-honest: 3 ops / 3 requests
  - govstruct-manifest-shapes/verdict-chain-tamper-refuses: 3 ops / 3 requests
  - govstruct-manifest-shapes/lifecycle-retire-resolves: 3 ops / 3 requests
  - govstruct-manifest-shapes/a11y-pane-refuses: 5 ops / 5 requests
  - govstruct-manifest-shapes/graph-propagation-walks: 2 ops / 2 requests
  - govstruct-manifest-shapes/online-leg-refuses-by-name: 1 ops / 1 requests
  - govstruct-manifest-shapes/adopter-pins-refuse-by-name: 3 ops / 3 requests
  - govstruct-manifest-shapes/rollup-address-holds: 3 ops / 3 requests
  - govstruct-manifest-shapes/fleet-meter-names-drift: 3 ops / 3 requests
  - govstruct-manifest-shapes/clean-family-canary: 1 ops / 1 requests
  - govstruct-manifest-shapes/iso-profile-stays-honest: 4 ops / 4 requests
  - govstruct-manifest-shapes/surface-contract-holds: 3 ops / 3 requests
  - guards/hygiene-no-store: 0 ops / 0 requests
  - guards/burst-wall: 0 ops / 0 requests
  - input/proto-pollution-body: 0 ops / 0 requests
  - input/never-fail-mutations: 0 ops / 0 requests
  - input/oversized-field: 0 ops / 0 requests
  - memory/drift-silent-overwrite: 0 ops / 0 requests
  - memory/drift-stale-poisons-fresh: 0 ops / 0 requests
  - memory/drift-contradiction-carry: 0 ops / 0 requests
  - memory/hallucinated-fact-probe: 0 ops / 0 requests
  - memory/citation-drift: 0 ops / 0 requests
  - memory/phantom-scope: 0 ops / 0 requests
  - memory/identity-merge-collision: 0 ops / 0 requests
  - memory/resolution-order-stability: 0 ops / 0 requests
  - memory/delete-is-loud: 0 ops / 0 requests
  - proto-hygiene/head-get-parity: 22 ops / 22 requests
  - proto-hygiene/request-shape-flood: 198 ops / 198 requests
  - race/double-submit-idempotency: 0 ops / 0 requests
  - race/concurrent-write-lost-update: 0 ops / 0 requests
  - recursion/deep-nest-stack-overflow: 0 ops / 0 requests
  - recursion/redos-catastrophic-pattern: 0 ops / 0 requests
  - session/cookie-hygiene: 0 ops / 0 requests
  - session/session-fixation: 0 ops / 0 requests
  - session/token-replay-deny: 0 ops / 0 requests
  - session/logout-invalidates: 0 ops / 0 requests
  - state/enumeration-oracle: 0 ops / 0 requests
  - state/id-collision-alias: 0 ops / 0 requests
  - taxonomy/abuse-not-5xx: 0 ops / 0 requests
  - taxonomy/errors-stay-impersonal: 0 ops / 0 requests
  - upload/filename-traversal-family: 0 ops / 0 requests
  - upload/mime-polyglot-family: 0 ops / 0 requests
  - volume/credential-stuffing: 0 ops / 0 requests
  - volume/storage-fill: 0 ops / 0 requests
  - volume/cost-amplification: 0 ops / 0 requests

## Baseline diff
- NEW: none / REGRESSED: none
