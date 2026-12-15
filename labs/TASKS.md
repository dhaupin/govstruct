# labs/TASKS.md - govstruct work log

**2026-11-03 - the npm parity gate earned its teeth.** The family law is "a new law ships with a test", but this gate had stopped biting: it passed if any one of several surfaces carried the npm link, so a deleted footer link went unnoticed (measured: docs layout link removed, old gate 3 pass / 0 fail). Rewritten as a predicate over an explicit REQUIRED surface list, resolving the literal URL, {{ site.npm_url }} and {{ site.title }} against docs/_config.yml, with two mutation tests proving a stripped surface and a wrong-package link are both refused. Verified both ways: clean tree green, deleted link red (2 fail). govstruct's docs header renders `{{ site.npm_url }}`, so the gate resolves that var out of docs/_config.yml instead of matching a literal.

> Rolling log. Companion to [`labs/prd-govstruct.md`](./prd-govstruct.md) (the
> product contract). Newest session at top. Struck items are done.

Last updated: 2026-11-03.

## Session 2026-11-03 - v1.0.0 release notes + announcements

- The release-post tree lands for both lines: `docs/discussions/announcing-v0.9.0.md` (backfilled) and `docs/discussions/announcing-v1.0.0.md` (staged), with the index table updated to name both.
- Version truth reconciled after the bump: `package-lock.json` and `web/package-lock.json` re-derived (root version 0.9.0 -> 1.0.0, version-only diffs), the AGENTS release prose made era-free (it still called 0.9.0 "current"), and DEPLOY.md's bootstrap tense corrected (the manual 0.9.0 publish already ran, so it is not "must run first").
- The roll-up follows: `compliance/{poststruct,govstruct,monoforge,gistory}.json` move `version.repo` 0.9.0 -> 1.0.0 and `govstruct registry --write` re-emits `apps.json` (4 lines), so the canonical roll-up and the rendered registries stay in sync.
- Tarball re-verified at 1.0.0: 61 files, `/packs` present (28 entries, all under `/packs/public`, 14 `pack.json`).
- Gates: `npm test` (247), `npm run check`, and `npm run check:rig` all green.

## Session 2026-11-03 - v1.0.0 release prep (version bump + pack distribution)

- `packs/` now rides the published tarball (`package.json` `files`, poststruct#79), so an adopter's `npm i govstruct` delivers the check-profile packs instead of a committed-but-invisible tree.
- 0.9.0 -> 1.0.0 across the version-truth surfaces (`package.json`, `web/package.json`, the README status line) plus the `## [1.0.0] - 2026-11-03` changelog section the release job extracts.
- The release-verify ladder permits `packs/` by name in the forbidden scan; a new `test/distribution.test.mjs` refuses a `files` list that would silently un-deliver the packs.
- Gates: `npm test` green (247), `npm run check` + `check:rig` green.

## Session 2026-10-30 - the first build

The controller layer's core landed, all verbs green. Build-order from the PRD gap list: G10 (refusal vocabulary) first, then G3 (the graph), then G1+G5 (write path + grants).

- [x] **G10 - the refusal vocabulary.** `spec/refusals.json`, 39 codes, namespaced by tool. Every refusal carries a registered code; an unregistered code is itself refused (`E_REFUSAL_UNREGISTERED`).
- [x] **The manifest grammar (lint).** id==filename, https + unique urls, order collisions (global rule), role/status/section enums, alias and `needs`/`home` edges, tombstone discipline. 18 two-way fixtures.
- [x] **G3 - the graph, both halves.** `needs[]` edges, topological sort, cycle refusal; the roll-up renders the graph, and `govstruct impact <id>` walks the reverse closure to every transitive dependent (the propagation path). Unknown id refuses `E_IMPACT_UNKNOWN_MEMBER`.
- [x] **The render surfaces.** react | partial | readme | registry, emitted statically; `registry.json` carries the manifest checksum.
- [x] **The doctor.** Offline by default (G11); `--suite` reports the suite-wide truth battery. `--network` is the online leg - its own mode, the only socket arm (url resolvability + npm existence), with an injectable probe so its tests stay offline.
- [x] **The check host + source-consistency packs** (PRD section 11): comment, env, floor, hygiene, naming, pin, style, test, version, and (G8) a11y.
- [x] **The registry roll-up.** Floors, env, pins, versions from the compliance blocks into one addressed, checksummed surface.
- [x] **G14 - the audit ledger.** Append-only, tamper-evident (`labs/audit-ledger.jsonl`); `audit record` appends, `audit verify` walks the chain offline.
- [x] **G9 / G2 / G6 - init, names, migrate.** `init` scaffolds a green one-member family; `names` checks the roster + the reserved block; `migrate --status/--dry-run` reports the ritual.
- [x] **The crashtest dogfood.** `packs/public/govstruct-manifest-shapes`, nine attacks over a hostile corpus through an in-process double. All REFUSED, zero exploited.
- [x] **The test spine.** `node --test` over the modules, two-way fixtures.
- [x] **Docs + CI.** AGENTS.md, CHANGELOG.md, DEPLOY.md, README refresh, `.github/workflows/{test,crashtest,publish}.yml`.

## Next

- [x] **G1 + G5 - the write path + grants.** `govstruct stamp <record.json>` registers a member as a governed write: it validates the block with the same grammar a hand-authored one passes, refuses to overwrite an existing file (append-mostly), and refuses a duplicate id. Every declared spend must be covered by the member's `grants[]` (`E_GRANT_UNLISTED`), and `grants[]` is itself governed - a kind outside `GRANT_KINDS`, an empty scope, or a duplicate is a refusal. The stamp writes the block and one ledger row; it never commits or pushes - the caller opens the PR, so CI is the serializer.
- [x] **G4 - the verdict bus.** The push side of the self-proof: `govstruct verdict emit <receipt.json>` appends a chained, tamper-evident receipt to `labs/receipts.jsonl`; `verdict verify` walks it offline; `verdict rollup` reads fresh receipts and polls the rest. Receipts are portable only through the shared vocabulary (G10).
- [x] **Deep tamper-evidence.** `entryAddress` canonicalizes recursively (a shallow key sort left nested fields - verdict rows, actor ids - outside the hash); the committed ledger is re-addressed over unchanged bodies.
- [x] **G7 - lifecycle + revocation.** `history[]` records the transitions and `status` must agree with the last one, on a forward-only ladder (`Live -> Beta -> In Development -> Backburner -> Archived -> Tombstoned`). `govstruct retire <id>` tombstones a member as a governed write: it keeps the row so an old id resolves (never a 404), records the transition, and logs one ledger row. A backward step, a status mismatch, a second retirement, and a tombstone with neither alias nor history all refuse by name.
- [x] **G8 - accessibility + i18n** (PRD section 10 S5). The emitted pane carries a named landmark, a real anchor per row, a visible focus ring, and keyed chrome strings with an explicit locale fallback. A tenth check pack, `packs/public/a11y-shapes`, verifies it; the deeper DOM/contrast leg stays poststruct's (the interop law). The dogfood caught a real bug on the way: the check host renamed any code carrying a digit to `E_SUITE_DRIFT`, so the `E_A11Y_*` family never surfaced.
- [x] **G13 - the fleet drift meter (the golden case, PRD 16.10).** The steady-state job the proving cases are not: coreforge *prevents*, the meter *detects*. `govstruct doctor --suite --fleet --fleet-root <dir>` reads each member's live surfaces (engines floor, lockfile presence, pin style, repo version, workflow count) against its compliance block, and reports every drift on one page as a typed refusal (`E_FLEET_FLOOR_DRIFT`, `E_FLEET_LOCK_MISSING`, `E_FLEET_PIN_STYLE_DRIFT`, `E_FLEET_CI_SHAPE_DRIFT`, `E_FLEET_VERSION_DRIFT`). Offline by default; a member with no checkout is UNCHECKED, never a silent pass. The meter warns where the doctor refuses - a lagging repo is a state, not a crime.
- [x] **G12 - the roll-up address + cache contract** (PRD 5.1). `apps.json` is the canonical composed source; `registry.json` is one rendering of it, so one artifact has many readers and no divergent copies. The roll-up also emits at a versioned path (`registry.v1.json`) with an `ETag` keyed on the manifest checksum and a `max-age`, so a consumer caches and revalidates cheaply. The doctor refuses a stale ETag (`E_ROLLUP_ETAG_STALE`), a divergent rendering (`E_ROLLUP_NOT_CANONICAL`), and an unrenderable payload schema (`E_ADDRESS_VERSION_UNKNOWN`).
- [x] **`compliance.yml`** - `govstruct doctor --adopters` over every declared adopter at a pinned rev, refusing pin drift (`E_ADOPTER_MISSING`, `E_ADOPTER_PIN_STYLE_DRIFT`, `E_ADOPTER_VERSION_DRIFT`) and then emitting the roll-up and refusing a drifted rendering. The gate is `doctor --adopters`: it reads each declared adopter's `govstruct` pin against the version the suite serves, in an offline checkout (`--fleet-root`). A declared adopter with no checkout is UNCHECKED - a named state, never a silent pass. The **rule of three** is the claim, not the gate: the gate refuses drift from the first adopter, but withholds the *suite claim* until ≥2 verified adopters, reporting a pilot state instead of assuming the claim. govstruct declares zero adopters today (M2 has not happened), so its own run is an honest pilot, not a fabricated green.
- [x] **G15 - the ISO evidence orientation (PRD section 10).** An evidence map, not a certificate: `spec/iso-profile.json` holds 36 clauses (15 ISO 9001, 21 ISO 27001 Annex A) and 90 resolutions, each clause naming the govstruct surface that evidences it and the gate that proves it. `govstruct iso` prints the orientation; `iso --resolve <code>` turns a refusal into an ISO statement; `iso --statement` maps a whole run; `iso --coverage` refuses when a refusal has no resolution. The `iso-shapes` check pack keeps the map honest (a clause with no surface, a refusal with no resolution, or a member clause annotation outside the catalog refuses by name). Drop-in and on by default; a host may point `iso.profile` at its own file. The family's canonical rider is `labs/prd-govstruct-compliance.md`. Out-of-scope clauses (27001 themes 6 and 7) are named, never dropped.
- [x] **The surface stability contract (issue #23, ask #1, PRD section 5.2).** A consumer of the roll-up binds to field names and types, so the promise is data: `spec/surface-contract.json` marks every field of each surface (`registry`, `registry-member`, `member`, `apps`) promised, optional, or free-form. `govstruct surface` prints it; `surface --verify` refuses a dropped promised field (`E_SURFACE_FIELD_MISSING`) or a retyped one (`E_SURFACE_TYPE_DRIFT`) by name. The `surface-shapes` check pack runs the same checks under `govstruct check`; the doctor folds it in as the `surface-contract` check. An integrator pins a `schemaVersion` and upgrades consciously.
- [ ] **`web/` + `docs/`** - the coreforge landing shell and the Jekyll rig, adopted from a checkout per the house rule.

## Laws this repo carries

- Manifest frozen, refusal instant and nameable.
- Every refusal carries a registered code (G10).
- `labs/` is a receipt, not config: the rename doctor skips it.
- The doctor is offline by default: the default run never opens a socket.

## 2026-11-03 - the pin guard goes family-wide (packstruct#69 back-port)

- `scripts/check-action-pins.cjs` (the "pins, never floats" guard) was a packstruct-only artifact (it landed on packstruct's `fix/sha-pin-actions`). It is now copied byte-identical into every sibling: `crashtest`, `eyestruct`, `freestruct`, `gistory`, `govstruct`, `monoforge`, `poststruct`, `prestruct` (packstruct already had it).
- Wired as `npm run lint:pins` inside each repo's publish gate (`check` / `gate` / `prepublishOnly`) and CI, and the guard's own battery (`check-action-pins.test.*`) rides `npm test`.
- Each repo's workflows were already SHA-pinned, so the guard is now mechanical here too. Receipt: `ACTION PINS: PASS (18 ref(s), all SHA-pinned)`, pin battery 8/8, full battery green.

## 2026-11-03 - the rename lands (flowforge -> coreforge, PRD 16.5)

The first proving case, executed end to end: the member `flowforge` is now `coreforge`, and the roster records it as one governed change.

- **`members/coreforge.json`** - the one member edit. `id`/`name`/`url`/`repo`/`npm` are coreforge, `aliases: ["flowforge"]` keeps the old id resolving (a consumer that still knows `flowforge` reads "renamed", never a 404). The `pending` block narrows from `repo | npm | url` to **`npm` alone**: the repo (`dhaupin/coreforge`) and the domain (`coreforge.creadev.org`, live 200) have landed; the npm name is declared but not yet published, so the doctor still skips it as a named state instead of refusing a 404.
- **`names.reserved`** - `flowforge` stays reserved (a retired name is never free to re-claim), and `coreforge` was already reserved.
- **Surfaces regenerated** from the manifest: `apps.json`, `registry.json`, `registry.v1.json` (`node bin/cli.mjs registry --write`). The roll-up member row now reads repo + npm coreforge with the narrowed pending annotation.
- **Frozen receipts untouched:** `labs/prd-govstruct.md` sections 16.5/16.6 keep saying `flowforge` - the PRD is the design record of the rename, not config. The rename doctor skips `labs/` for exactly this reason.
- **Receipts:** `govstruct lint` 23 members clean; `govstruct doctor` offline all checks ok (surfaces in sync, contract honored); `npm test` 255 pass / 0 fail.
- **No version bump** (1.0.0 = 1.0.0); a roster edit, not a released surface.

---

### 2026-11-04 - session: the docs-lane consolidation (this repo now calls THE one lane)

The family carried four docs topologies - freestruct's `docs-lane.yml`, coreforge's forked `docs-build.yml`, govstruct's copy of that fork, and five inline hand-copies - and the two reusable lanes had already drifted (ruby 3.2 vs 3.4, pagefind `latest` scrape vs npm pin). Owner call: consolidate to ONE lane, `dhaupin/freestruct`'s `docs-lane.yml`, no drift.

- `.github/workflows/docs.yml` - now a THIN caller of `dhaupin/freestruct/.github/workflows/docs-lane.yml@22bb7e9b2634d6cdd966963d9e25c7f892577276`. The runbook (Jekyll, the hardened pagefind scrape, the pinned freestruct post-build layer, the optional crashtest dogfood campaign, the Pages upload, the main-gated deploy) lives once in the lane; this file keeps only the trigger, permissions, concurrency, and this repo's input pins.
- `.github/workflows/docs-build.yml` (the local copy of the fork) and `.github/workflows/docs-deploy.yml` are DELETED - this repo called its own copy of the fork; it now calls the one lane directly via `docs.yml`. No `package-lock.json` here, so the lane's lock-aware install takes the `npm install` path.
- **Receipts:** the caller parses; `uses:` resolves to the lane at the pinned SHA; no local `docs-build.yml` remains.
- **No version bump**; a workflow consolidation, not a released surface.

- **The pin guard now scans `action.yml` (2026-11-04 sweep).** The family pin guard (`scripts/check-action-pins.cjs`) scanned only `.github/workflows/`, so a floating `uses:` in a repo-root composite Action manifest went unseen. crashtest's `action.yml` (the gate other repos add) carried `actions/setup-node@v6` and `actions/upload-artifact@v6` plus a duplicated `default:` key; both are now pinned and the key is gone. The guard scans the manifest alongside the workflows, and its battery proves the new leg bites. Sweep finding; no version bump.

- **The docs lane went red on `main` - the config shape, not the links (2026-11-04 sweep).** govstruct and coreforge were the ONLY two repos whose generated `docs/freestruct.config.yml` baked the deploy path into `site.url` and omitted `basePath`; every other repo is origin-only + `basePath`. freestruct joins `site.url + basePath + slug` (engine/urls.js), so with no `basePath` the strict link checker resolved root-absolute `/govstruct/...` hrefs against the tree root and reported them missing: 75 false-positive broken links, build failed. Fix is one-source: `scripts/sync.mjs` emits `site.url = docs.host`, `basePath = docs.baseurl`, `linkCheck: true`; the generated file follows. Receipts: `npm test` 266/266, `npm run check` green. No version bump.

- **The adopter sweep reaches govstruct: #48 / #49 / #35 (2026-11-10 session).** Propagates the coreforge adopter-sweep fixes (dhaupin/coreforge#52) to this repo.

  - **#48** - `.gitignore`'s docs block carried `docs/.jekyll-cache/` + `docs/.jekyll-metadata` but not the pagefind outputs; it now carries `docs/pagefind/` and `docs/pagefind*`, so a local Jekyll + pagefind build leaves no untracked noise.
  - **#49** - `docs.yml`'s path filter named only `docs/**`, but the docs identity (`docs/_config.yml`, `docs/freestruct.config.yml`) is GENERATED from `site.config.js` by `scripts/sync.mjs` - an identity-only edit was a real docs change the filter never saw. The filter now names `site.config.js`.
  - **#35** - `test.yml` gains the arm-gated eyestruct row (pinned `eyestruct@1.1.0`, gated on `labs/.eyes/manifest.yml` existing) running the browserless `eyestruct gate`. Canon stays CI-cut; the battery only refuses drift.
  - **Receipts:** `npm test` 280/280, `npm run check` green, edited YAML parses. No version bump; v1.1.0 still held.

---

### 2026-11-03 - session: breadcrumbs on (engine + this site)

Google Search Console showed the family's properties under a breadcrumbs enhancement with 0 results. Recon split the fleet: the docs sites run freestruct (auto BreadcrumbList since 1.1.0); the product sites run prestruct, whose `buildJsonLd()` is site-wide by contract and could never emit a per-route trail. prestruct gained engine-level `breadcrumb: true` (injectMeta already owns the route path); this repo turned the discovery surface on.

- `scripts/sync.mjs` renders `breadcrumb: true` into `docs/freestruct.config.yml` (regenerated, sync:check PASS); `web/ssr.config.js` - `breadcrumb: true`.
- Receipts: docs config validates against the pinned engine; docs sync:check PASS where generated; prestruct's own `example/` build proves emission (BreadcrumbList on a sub-route, none on `/`).
- No version bump; a discovery-surface opt-in.

---

### 2026-11-10 - light mode by default (web + docs)

Owner directive: the family defaults to light. The product sites and docs sites shipped dark-first (a persisted `light` was the opt-in); now light is the first paint and a persisted `dark` theme is the opt-in. Shape: `<html>` pins `data-theme="light"`, the pre-paint bootstrap applies only a persisted `dark`, and the `theme-color` meta flips to the light paper. The CSS token blocks are untouched (the light block is already the second half of one set), so no palette, toggle handler, or gate changed.

- `web/index.html` - `<html data-theme="light">`; two-axis bootstrap applies a persisted `dark`; `theme-color` light (`#f5f6fa`); `site.config.js` `defaultMode` dark -> light.
- `docs/_layouts/default.html` - `<html data-theme="light">`; bootstrap inverted; `color-scheme` `light dark`.
- `scripts/sync.mjs` - the PWA manifest `background_color`/`theme_color` go light (`#f5f6fa`); regenerated (`sync:check` PASS).
- Receipts: `npm test` 280/280; `npm run check` green (theme-parity, brand census, docs-lint).

---

### 2026-11-11 - the mobile nav fits the viewport

Owner report (mobile-first): the header overflowed the phone screen and the burger - the only menu control below 640px - sat off-screen. Measured at 390px (headless probe): `document.scrollWidth` 431 vs `clientWidth` 375; the burger at x=397..431. The right cluster (GitHub icon + paint-scheme select + theme switch + burger) needs ~200px against ~144px free after the wordmark.

- **Fix (`web/src/styles.css`, the 640px block).** The decorative badge hides, the gaps tighten (`.nav-inner` 22->8px, `.nav-right` 8->4px), and the wordmark may shrink (`.brand { min-width: 0; overflow: hidden; white-space: nowrap }`). Every control is kept; the row can always fit, so the burger is always reachable.
- **Receipts.** Rebuilt dist probed at 320/360/375/390/414px - no overflow at any width, burger on-screen, all controls present. `npm run check` green.
- **Fleet.** The same defect + fix landed in all 9 sites carrying the family shell (coreforge, crashtest, govstruct, monoforge, poststruct, eyestruct, packstruct, memstruct, gamestruct); coreforge's `templates/site/` carries the same block, so a stamped repo inherits it.

---

### 2026-11-12 - session: the staging fast-forward sync (family plumbing)

Owner directive: "make sure all the fam has a ff-sync workflow, including the coreforge template."

- **The gap (measured).** `staging` is a permanent integration branch and a mirror of `main`, but a merge-commit promotion puts a commit on `main` that `staging` lacks, so the two drift by one on every promotion even when the flow is followed exactly. This repo carried no sync job, so the drift was closed by hand each time.
- **The fix (`.github/workflows/staging-ff-sync.yml`).** On every push to `main` (and on `workflow_dispatch`), the job runs `git push origin origin/main:refs/heads/staging` - a fast-forward-only refspec. `git push` refuses a non-fast-forward update, so a divergence fails the job loudly instead of rewriting history; never a merge, never a force-push.
- **The canon.** Byte-identical to coreforge's copy (`staging-ff-sync.yml`, the monoforge#20 shape), so the family's plumbing is one file. The coreforge site template already ships it (`templates/site/.github/workflows/staging-ff-sync.yml`), so a stamped repo inherits it from birth.
- **No version bump** - CI plumbing, no product surface.

### 2026-11-12 - session: the island sees the whole family (interop)

The family release-readiness pass (owner-driven) swept all eight island sites. One interop defect: the `/status` island hand-types its sibling set, and this site's set had drifted - this site listed five members, missing `gamestruct` and `memstruct`. Both members already serve the family-status@1 dialect, so this page simply could not render them.

- **The fix.** `web/src/components/FamilyStatusIsland.jsx` now lists every other family member, and `web/public/_headers` `connect-src` gains `https://gamestruct.creadev.org` and `https://memstruct.creadev.org` (the reader half - CSP governs `fetch()` before any CORS header). The reader-clause guard stays green.
- **The sibling census (receipts).** Eight sites carry the island: eyestruct, crashtest, poststruct, packstruct, govstruct, monoforge, gamestruct, memstruct. Only `memstruct` listed all eight; the rest were missing the two newest members. All eight are now aligned (self handled per each site's own convention - crashtest/govstruct/monoforge exclude self, the rest include it).
- **Battery.** `npm test` green after the change.
- **The parent receipt.** The full pass (CSP sweep = no live bug remains; `npm audit --omit=dev` = 0 vulnerabilities across all eleven packages; `npm pack --dry-run` clean; two railyard ledger drifts fixed) lives in `dhaupin/railyard` (`CHANGELOG.md` + `labs/TASKS.md`).
- **No version bump.**

### 2026-11-12 - session: the roster admits the two newest members

Owner ask: close the membership gap found in the interop pass - `memstruct` and `gamestruct` were missing from the roster the islands could not see.

- **Role ruling (receipts).** PRD section 3.1: `arm` is one of the five verification arms and "five arms is final" (section 3.2); `product` is "a shipped tool or site governed by the suite." memstruct (npm 0.9.0, memory interchange) and gamestruct (npm 1.2.1, the semantic tree / a11y lane) are shipped products, so both are `product`, `status` Live, `section` open-source.
- **Order (receipts).** The add-a-member precedent: "The reference roster is data, not code: member 24 is a block file plus a doctor run, never a PRD edit." Appended at the tail: `order` 24 (memstruct), 25 (gamestruct) - order is a display hint (PRD section 4), collisions refuse, ties fall to id sort.
- **Files.** `members/memstruct.json`, `members/gamestruct.json`; `compliance/memstruct.json`, `compliance/gamestruct.json` (floors from each `engines.node` - `>=22` / `>=18`; `version.repo` 0.9.0 / 1.2.1). Re-rendered the emitted surfaces; added both ids to `names.reserved`.
- **Test counts.** `test/registry.test.mjs` and `test/cli.test.mjs` pinned the old 23-member roster; both move to 25. `doctor` green at 25; `npm test` 280 pass / 0 fail.
- **Historical prose left as-is.** The `23 members` mentions in `labs/prd-govstruct.md` and `labs/TASKS.md` are dated receipts of the state at authoring; rewriting them would falsify the log.
- **No version bump.**

### 2026-11-12 - session: the Dependabot flow lands (railyard#31)

- **Change.** Added `.github/dependabot.yml` (weekly Monday, grouped minor/patch, majors alone, plus the `github-actions` ecosystem). npm directories `/`, `/web`.
- **Shape (receipt).** `dhaupin/creadev` PR #38 (`fca49c6`); the family-wide rollout is tracked on `dhaupin/railyard#31`.
- **Guard.** railyard's `scripts/check-dependabot.cjs` (the shape) + `scripts/check-dependabot.test.cjs` (it bites), wired into railyard CI.
- **No version bump.**

### 2026-11-12 - session: the v1.1.1 cut

The family release-readiness pass (owner-driven). This repo's cut:

- **Version.** `1.1.0 -> 1.1.1` (package.json + `web/package.json` riding the root + the README status line). A patch: the roster admits `memstruct`/`gamestruct`, the docs caller triggers on `site.config.js`, the battery carries the eyestruct arm, and the family floors move.
- **Changelog.** `## [Unreleased]` cut to `## [1.1.1] - 2026-11-12`; entries stay verbatim.
- **Announcement.** `docs/discussions/announcing-v1.1.1.md` + the index row.
- **Release.** Branch -> PR -> `staging` -> PR -> `main`, then the `v1.1.1` tag drives the OIDC ladder.

---

### 2026-11-13 - session: the /web family matrix (React 19 + Vite 8, prestruct ^1.5.0)

Unblocked by prestruct 1.5.0 (it widened its peer ceilings `react`/`react-dom` `>=18 <20`, `vite` `>=5 <9` after the example-lane bake proved React 19 + vite 8). This repo's own landing site moves onto the matrix.

- **web/package.json.** `react`/`react-dom` `-> ^19.3.1`, `vite` `-> ^8.3.7`, `@vitejs/plugin-react` `-> ^6.3.0`, `prestruct` `-> ^1.5.0`; `engines.node >=20.19` (vite 8's floor).
- **web/vite.config.js.** `manualChunks` is a FUNCTION (the object form vite <=7 accepted is rejected by rolldown); `minify: 'esbuild'` dropped (esbuild unbundled, oxc default).
- **Proof.** The site bakes 8/8 pages, audit 0 failures, on the new matrix; the repo's own battery + `check` stay green.
- **No version bump** (the repo's own landing site, not the shipped surface; the crashtest `deps: web toolchain` precedent).

---

### 2026-11-13 (cont.) - the release posts were invisible to the sitemap (permalink shape)

Every `docs/discussions/announcing-vX.Y.Z.md` carried a dotted, slashless permalink; Jekyll emits the page extensionless (Ruby reads the `.0` as a file extension) and freestruct's `.html`/`.htm` scanner never sees it - no sitemap `<loc>`, no og/canonical, though the pages serve 200. The live sitemap listed none of them. Fix: trailing-slash every permalink; rebuild the index (rows link the slash form, newest first, stale "staged for the tag" markers corrected against the registry). Two biting tests in the post-permalinks test. Ported from eyestruct.

---

### 2026-11-14 - session: the npm link parity pass

Every family project publishes to npm; the project's own surfaces did not always say so. This session closes that gap and holds it with a test.

- **Surfaces.** The docs footer, the docs nav, and the landing nav each link the npm package where they did not before.
- **Proof.** A new npm-parity test proves each shipped surface links the published `package.json` name, so a rename or a dropped surface reds instead of shipping a package nobody can find.
- **Battery + lint:docs green.**
- **No version bump.**

### 2026-12-02 - session: the arm-gated eyestruct row moves to 1.4.0

- **What moved.** `test.yml` installs `eyestruct@1.4.0` (was `1.1.0`).
- **Why it is safe.** 1.4.0 is additive; `gate` stays browserless and read-only, and the row is still arm-gated on `labs/.eyes/manifest.yml`.
- **Gates.** `npm test` and `npm run check` green.

### 2026-12-02 - session: Agent time adopted

- `AGENTS.md` carries the Agent time policy (railyard#125) near the top, before the mechanical conventions. Prose policy, not a battery check.
- Gates: `npm test`, `npm run check`, and `lint:docs` green.

## 2026-12-02 - the shell settles: launcher right, scheme in the drawer, roster in projects order

- The launcher is explicitly ordered to the right of the menu trigger on web and docs; the paint-scheme chooser moved into the menu drawer (web) and sidebar (docs) under "Appearance".
- The roster order now mirrors creadev.org/projects; every surface sorts by the member `order` field.
- Regression: `test/shell-layout.test.mjs` pins the launcher-after-trigger and scheme-in-drawer arrangement.

## 2026-12-05 - the roster grew to 29 and three remembered counts said 28

`railyard family sync --dir /workspace/family/govstruct --confirm` materialized the pack into this frame: sixteen compliance records moved to the versions their trees actually ship (railyard's `refresh-compliance.cjs` read them from `package.json`, and the fleet meter went from sixteen refusals to `ok no drift` across sixteen readable members), and the roster went from 28 members to 29.

The 29 reddened `test/cli.test.mjs` (twice) and `test/registry.test.mjs` once, because each asserted the literal 28. That is the hand-copied count the family's census law exists to remove, so the fix is not 29 in three places: each test counts `members/*.json` and asserts the CLI agrees with the records. The battery now reds when the CLI miscounts the manifest, and stays quiet when the family simply gains a member - which is the event that should not require a code change.

`npm test`: 331 pass, 0 fail.
