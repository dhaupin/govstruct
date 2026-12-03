# Changelog

All notable changes to govstruct will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added: `lane-shapes` - the gate declarations must match the CI lanes (issue #43)

`govstruct.config.json` declares which companion tools gate the tree (`gates.packstruct` / `gates.crashtest` / `gates.poststruct`), and nothing read the claim. A stale flag could sit in the config while the workflow ran something else: vant declares all three false while its `test.yml` runs all three, and govstruct declared two true while its own `test.yml` ran neither (crashtest had a separate workflow, and packstruct had no lane at all).

The new `packs/public/lane-shapes` pack makes the claim checkable in three steps, because "a lane exists" and "a lane gates" are different claims. `gate-has-lane` refuses a declared-true gate with no lane (`E_GATE_UNLANED`); `lane-is-declared` refuses a lane running a tool the config marks false (`E_GATE_LANE_UNDECLARED`); `gate-lane-bites` refuses a declared-true gate whose only lanes cannot fail (`E_GATE_LANE_INERT`) - a workflow triggered only by hand or by tag, a `continue-on-error` step or job, or a literal `if: false` guard. One live lane is enough. Only what the file declares counts: a config with no `gates` block makes no claim, so the pack stays quiet.

The pack reads structure, not lines. A dependency-free YAML subset parses jobs, steps, flow filters, and block scalars, so a `run:` under `with:` is not a command, a commented-out command is not a lane, an install is not a run, and a step's `working-directory` resolves that package's scripts. A `uses:` action whose ref names the tool counts as a lane, composite actions under `.github/actions/` are read too, and a reusable workflow is caller-governed rather than assumed ungated. All three refusals map to the 9001-9.1 clause in the ISO profile.

govstruct's own tree is now honest by the pack's reading: `test.yml` runs `npm run lint:packs` against the exact `packstruct` devDependency, and the crashtest lane runs the exact `crashtest` devDependency (1.4.0, was 1.3.0, which had drifted from the pin the repo installs). Both ways in the battery: nineteen cases in `test/lane-shapes.test.mjs`, and the pack-count pin moves to fourteen.

### Added (2026-12-02)

- **The suite launcher is a header control, on web and docs.** The apps menu moved out of the landing page body and into the header, immediately beside the menu trigger, on both shells. The icon is the nine-dot grid (the app-switcher shape), not a glyph. `render partial` now emits a JS-free `<details>` launcher, and a new `docs` surface (`render docs`) writes the same fragment to `docs/_includes/apps-menu.html`, so the docs header is doctor-checked like every other emitted artifact. Both menus carry every member of the roster (26), and a test pins that parity.

### Changed (2026-12-02)

- **The shipped tool is agnostic by default (`family.github`, no pin default).** Two family-shaped defaults leaked into `src/`: `names --network` always probed `github.com/dhaupin/<id>`, and the fleet meter measured an unnamed companion pin against `packstruct`. The org is now a family fact (`family.github`, validated as a GitHub org name; unset means the GitHub leg is a named skip - the reference config carries `github: dhaupin`), and an unnamed companion pin is left unmeasured (`known: false`) rather than guessed. `govstruct init` writes `family.github: null`, so a stranger never probes a fake org. The manifest checksum projects only `family.name` / `family.title`, so a config-only fact does not invalidate every emitted surface.

- **A gate flag must be a boolean (`E_CONFIG_INVALID`).** `gates: { "packstruct": "true" }` used to load and then quietly disable both the gate and the lane check, because a string is neither `true` nor `false`. The loader now refuses a non-boolean gate (and a non-object `gates` block) by name, so a malformed flag cannot silently drop a control. Unknown boolean keys stay allowed, so a future tool's gate needs no loader change. An expression `working-directory` now falls back to the root `package.json` scripts rather than missing the lane.

- **`check` over zero packs is now a refusal (`E_NO_PACKS`), and `init` scaffolds the shape packs.** A freshly scaffolded family used to print `0 pack(s)` and exit 0 - the green stub the family law names. `runChecks` refuses when no check-profile pack loads, and `govstruct init` copies `floor-shapes`, `env-shapes`, `pin-shapes`, and `version-shapes` into `packs/public/`, so a stranger's first `check` runs four packs and five checks. A tree that relied on `check` with no packs must scaffold them; the refusal is the point.

- **js-yaml 5, the devDependency only.** `scripts/sync.mjs` imports the named `load` instead of the default export v5 removed; the `require` in `scripts/check-birth-gate.cjs` is unchanged because v5 still ships a CommonJS entry. Both lanes parse every committed workflow and derived surface in the battery, so the stricter v5 parser is exercised rather than assumed. Supersedes #67.

- **The arm-gated eyestruct row moves to 1.4.0.** `test.yml` installs `eyestruct@1.4.0` (was `1.1.0`). 1.4.0 is additive, so the browserless `gate` reads the committed ledger unchanged, and the row stays arm-gated on `labs/.eyes/manifest.yml`.

- **Agent time is a house rule.** `AGENTS.md` carries the maintainer policy near the top: stop when done, stop when stuck, spend budget on understanding, leave the trail. It is prose policy, not a battery check (railyard#125).

### Fixed: the npm parity gate had no teeth (it passed with the link deleted)

The gate claimed to prove every surface advertises the package on npm, but it
asked only whether *any* of several surfaces carried a link
(`hits.length > 0`). A footer rewrite or a rebrand sweep that drops the link
from the docs layout left the test green, because a nav file still had one.
Measured, not assumed: deleting the npm link from `docs/_layouts/default.html`
and rerunning the old gate gave 3 pass, 0 fail.

The gate is now one predicate over an explicit `REQUIRED` list, so each named
surface is checked on its own, and it resolves all three lawful link shapes to
their real source of truth: the literal URL, `{ site.npm_url }` against
`docs/_config.yml`, and `{ site.title }` against the docs title. A templated
link is only accepted while the value it interpolates names the package.
Two mutation tests prove it bites: a stripped surface is refused, and a link
naming another package is refused.

Measured after the change: clean tree 6 pass / 0 fail, and the same deleted-link
fixture now gives 2 fail. govstruct's docs header renders `{{ site.npm_url }}`, so the gate resolves that var out of docs/_config.yml instead of matching a literal.

### 2026-11-14 - the npm package link joins every surface (parity pass)

The package was on npm but the shell's own docs never said so. The npm URL is now authored ONCE in `site.config.js` (`npm`), fanned into the generated docs config (`docs/_config.yml` `npm_url`) by `npm run sync`, and rendered by the docs footer; the landing nav carries the entry from the same identity file. A new `test/npm-parity.test.mjs` proves the chain end to end against `package.json`, so a rename or a dropped surface reds instead of shipping a package nobody can find. No version bump.

### 2026-11-13 - the release posts were invisible to the SEO pipeline (permalink shape)

Every `docs/discussions/announcing-vX.Y.Z.md` carried a dotted, slashless permalink (`permalink: discussions/announcing-vX.Y.Z`). Jekyll reads the `.0` as a file extension and emits the page EXTENSIONLESS on disk; freestruct's page scanner matches only `.html`/`.htm`, so the posts were invisible to the post-build layer - no sitemap `<loc>`, no og/canonical - though they served 200. The live sitemap listed none of them. The trailing-slash form (`discussions/announcing-vX.Y.Z/`) emits `<slug>/index.html` and is seen. The index is rebuilt: every row links the slash form, ordered newest first, and the stale "staged for the tag" markers are corrected against the registry. Two biting tests in `test/docs-post-permalinks.test.mjs`. Ported from eyestruct (the same bug, fixed there first).


### 2026-11-13 - the /web family matrix (React 19 + Vite 8, prestruct ^1.5.0)

The landing site moves onto the matrix prestruct 1.5.0 published: `react`/`react-dom` `^18.3.1 -> ^19.3.1`, `vite` `^5.4.0 -> ^8.3.7`, `@vitejs/plugin-react` `^4.3.1 -> ^6.3.0`, `prestruct` `^1.3.0 -> ^1.5.0`. The site bakes 8/8 pages with a clean audit on the new matrix.

- **vite 8 is rolldown-based.** `web/vite.config.js` carries `manualChunks` as a FUNCTION (the object form vite <=7 accepted is rejected) and drops `minify: 'esbuild'` (esbuild is unbundled; oxc is the default).
- **The web lane declares a Node floor** (`web/package.json` `engines.node >=20.19`, vite 8's floor). The repo's own battery still runs on Node 18/20; only the site build needs the newer floor.

No version bump; the repo's own landing site, not the shipped surface.

## [1.1.1] - 2026-11-12

### 2026-11-12 - the Dependabot flow lands (railyard#31)

`.github/dependabot.yml` now carries the family flow: a weekly (Monday) pass, grouped minor/patch updates in one pull request, majors alone, and the `github-actions` ecosystem so the SHA-pinned refs move without a hand-edit. npm directories `/`, `/web`. The config header names the family caveat - a tool whose output is committed as canon can have a "minor" release that changes the canon (the eyestruct 1.1.0 overlay case), so a bump arrives as a pull request that runs CI. The shape is proved and guarded on the parent (`dhaupin/creadev` PR #38; `dhaupin/railyard#31`). No version bump.

### 2026-11-12 - the roster admits the two newest members (memstruct, gamestruct)

The roster was 23 members; `memstruct` (the memory interchange, npm 0.9.0) and `gamestruct` (the semantic tree, npm 1.2.1) were absent - the same two the status islands could not see. Both are shipped tools governed by the suite, so the PRD role table puts them at `product` (section 3.1: "a shipped tool or site governed by the suite"); the five arms stay closed. Added `members/{memstruct,gamestruct}.json` at the tail of the roster (`order` 24, 25 - the add-a-member precedent: "member 24 is a block file plus a doctor run"), plus their `compliance/*.json` blocks (floors `>=22`/`>=18` from each `engines.node`, `version.repo` 0.9.0/1.2.1). The emitted surfaces re-rendered (`apps.json`, `registry.json`, `registry.v1.json`, `AppsMenu.jsx`, `apps-menu.html`, `labs/readme-members.md`); `names.reserved` gains both ids so the roster and the reservation mirror. Two test counts pinned the old roster (23) and move to 25 (`test/registry.test.mjs`, `test/cli.test.mjs`). `doctor` green at 25 members; `npm test` 280 pass / 0 fail.

### 2026-11-12 - the island sees the whole family (interop)

The `/status` family island hand-types its sibling set (`web/src/components/FamilyStatusIsland.jsx`), and the set had drifted: this site listed five members, missing `gamestruct` and `memstruct` - both of which already serve `/status.json` on the family-status@1 dialect. So this page could not render them at all. The island now lists every other family member, and `web/public/_headers` `connect-src` gains the two origins (the reader half: CSP governs `fetch()` before CORS, so an origin the island fetches but the CSP omits is a dark row). The reader-clause guard stays green - it pins the island's `origin:` rows to the served CSP so the two cannot drift silently again.

Found in the family release-readiness pass; the full session (the CSP sweep, the vuln/pack pass, and the railyard ledger drifts) is receipted in the parent (`dhaupin/railyard`, `CHANGELOG.md` + `labs/TASKS.md`). No version bump.


### 2026-11-12 - the staging fast-forward sync (family plumbing)

`staging` is a permanent mirror of `main`, so a merge-commit promotion drifts the two by one every time. This repo carried no sync job, so each promotion needed a manual fast-forward. `.github/workflows/staging-ff-sync.yml` now closes that gap: on every push to `main` it runs `git push origin origin/main:refs/heads/staging` - a fast-forward-only refspec, never a merge, never a force-push, and it fails loudly if `staging` ever moves ahead of `main`. The same canon ships in every family repo (and the coreforge site template). No version bump.

### 2026-11-11 - the mobile nav fits the viewport

Owner report (mobile-first): the header overflowed the phone screen and the burger - the only menu control below 640px - sat off-screen. Measured at 390px (headless probe): `document.scrollWidth` 431 vs `clientWidth` 375, the burger at x=397..431. The right cluster (GitHub icon + paint-scheme select + theme switch + burger) needs ~200px against ~144px free after the wordmark, so the row could not shrink.

- `web/src/styles.css` (the 640px block) - the badge (decorative) hides first, the gaps tighten (`.nav-inner` 22->8px, `.nav-right` 8->4px), and the wordmark may shrink (`.brand { min-width: 0; overflow: hidden; white-space: nowrap }`) so the row always fits; the burger can never land off-screen. Every control is kept.
- Receipts: rebuilt web dist probed at 320/360/375/390/414px - no horizontal overflow at any width, burger on-screen, all controls present; `npm run check` green.

### 2026-11-10 - light mode by default (web + docs)

Owner directive: the family defaults to light. The product sites and docs sites shipped dark-first (a persisted `light` was the opt-in); now light is the first paint and a persisted `dark` theme is the opt-in. Shape: `<html>` pins `data-theme="light"`, the pre-paint bootstrap applies only a persisted `dark`, and the `theme-color` meta flips to the light paper. The CSS token blocks are untouched (the light block is already the second half of one set), so no palette, toggle handler, or gate changed.

- `web/index.html` - `<html data-theme="light">`; two-axis bootstrap applies a persisted `dark`; `theme-color` light (`#f5f6fa`); `site.config.js` `defaultMode` dark -> light.
- `docs/_layouts/default.html` - `<html data-theme="light">`; bootstrap inverted; `color-scheme` `light dark`.
- `scripts/sync.mjs` - the PWA manifest `background_color`/`theme_color` go light (`#f5f6fa`); regenerated (`sync:check` PASS).
- Receipts: `npm test` 280/280; `npm run check` green (theme-parity, brand census, docs-lint).


### 2026-11-03 - breadcrumbs on (engine + this site)

Google Search Console showed the family's properties under a breadcrumbs enhancement with 0 results. Recon split the fleet: the docs sites run freestruct (auto BreadcrumbList since 1.1.0); the product sites run prestruct, whose `buildJsonLd()` is site-wide by contract and could never emit a per-route trail. prestruct gained engine-level `breadcrumb: true` (injectMeta owns the route path), and this repo turned the discovery surface on in its configs.

- `scripts/sync.mjs` renders `breadcrumb: true` into `docs/freestruct.config.yml`; regenerated, sync:check PASS.
- `web/ssr.config.js` - `breadcrumb: true` (active once the prestruct engine feature ships).
- Receipts: docs config validates against the pinned engine; docs sync:check PASS where generated.
- No version bump; a discovery-surface opt-in.


### Changed

- **The docs caller triggers on `site.config.js` (issue #49).** `docs.yml`'s path filter named only `docs/**`, but the docs identity (`docs/_config.yml`, `docs/freestruct.config.yml`) is GENERATED from `site.config.js` by `scripts/sync.mjs` - so an identity-only edit (name/description/url) was a real docs change the filter never saw unless the regenerated files rode the same push. The filter now names `site.config.js`.
- **The battery carries the eyestruct arm (issue #35).** `test.yml` gains an ARM-GATED row (pinned `eyestruct@1.1.0`, gated on `labs/.eyes/manifest.yml` existing) that runs the browserless, read-only `eyestruct gate` (exit 1 on unexplained visual drift). Canon stays CI-cut (eyestruct's own ratify lane); this battery only refuses drift, and an unseeded repo stays parked instead of fake-red.

### Fixed

- **The `.gitignore` docs block missed the in-tree Jekyll + pagefind products (issue #48).** It ignored `docs/.jekyll-cache/` + `docs/.jekyll-metadata` but not the pagefind outputs; the block now carries `docs/pagefind/` and `docs/pagefind*`, so a local `npm run docs` build (Jekyll + pagefind) shows no untracked noise.
- **The family prestruct floor moves to `^1.3.0`.** `scripts/check-prestruct-pins.cjs` now refuses any declaration below 1.3.0 (the SSRF-guard security round), so every `prestruct` declaration and web lockfile moved with it; the guard's own battery gains the inverse case - the old `^1.2.0` floor now fails.
- **Family devDependency pins advance to the current cuts.** `crashtest` moves `1.1.0 -> 1.3.0` and `packstruct` `1.0.0 -> 1.1.0` (both exact, no float), and the `crashtest.yml` install pin moves with the devDependency. Lockfile re-resolved to match.

## [1.1.0] - 2026-11-05

### Added (2026-11-05, the scan-speed round)

- **`doctor --network --concurrency N` (the crashtest#83 lever, ported).** The online leg probed each member serially - url resolvability plus npm existence, two round-trips per member - so a 23-member roster paid 46 serial round-trips end to end. The probes are independent, so the leg now races them through ONE bounded pool (`src/pool.mjs`, the family shape poststruct's external probe pool already carries): `--concurrency N` runs up to N members at once, default `1` (the old serial loop byte-for-byte). Results land at the member's ORIGINAL index, so the refusals and the check roll-up stay in roster order whatever order the probes complete in - a raced run is order-identical to the serial one. The offline doctor is untouched: it stays socket-free and byte-deterministic (G11).
- **`doctor --network --per-member`.** An opt-in per-member accounting table (id | durationMs | urls | npm | pending) plus a run-level wall roll-up (total probe wall + slowest member), the same shape crashtest's `--per-row` reads. Opt-in because wall timing is non-deterministic and must never ride a default run.
- **Flags ride the online leg.** `--concurrency` and `--per-member` are refused without `--network` (exit 2), and a non-integer or sub-1 concurrency is a usage error; both are screened by name (`rejectUnknownFlags`), so a typo never silently changes mode. Mirrors: `bin/cli.mjs` (usage + comment header + the doctor case), `docs/index.md`, `docs/what.md`, `AGENTS.md`. Battery: `test/pool.test.mjs` (original-index order, the limit honored, the default-1 serial law, the bad-limit throw), `test/doctor.test.mjs` (raced-vs-serial order identity, the wall actually shrinks, the accounting table present/opt-in), `test/cli.test.mjs` (the three flag-lid refusals).

### The docs-lane canon: origin-only site.url + basePath (2026-11-04)

The consolidation put the family on one reusable docs lane whose strict link check runs by default. That exposed a latent config bug: **govstruct and coreforge were the only two repos whose `docs/freestruct.config.yml` baked the deploy path into `site.url` and omitted `basePath`** - the non-canon shape every other repo (eyestruct, monoforge, gistory, crashtest, packstruct, poststruct, prestruct) had already moved off. freestruct joins `site.url + basePath + slug` (`engine/urls.js`), so with no `basePath` to strip, the link checker resolved every root-absolute `/govstruct/...` href against the output tree and reported it missing: 75 false-positive broken links, build failed.

- **`scripts/sync.mjs`** - the `docs/freestruct.config.yml` generator now emits the canon: `site.url` is the ORIGIN (`docs.host`), a new `basePath` key carries the deploy path (`docs.baseurl`), and `linkCheck: true` is explicit.
- **`docs/freestruct.config.yml`** - regenerated from `site.config.js` (the derived surface).
- **Receipts:** `npm test` 266 pass / 0 fail; `npm run check` green.
- **No version bump**; a config-shape fix, not a released surface.

### The docs-lane consolidation (2026-11-04)

The family built docs from four topologies; the two reusable lanes had drifted (ruby 3.2 vs 3.4, pagefind `latest` scrape vs npm pin). The docs lane is now ONE canonical reusable workflow in `dhaupin/freestruct`, and this repo is a thin caller of it.

- `.github/workflows/docs.yml` calls `dhaupin/freestruct/.github/workflows/docs-lane.yml@22bb7e9b2634d6cdd966963d9e25c7f892577276`, keeping only the trigger, permissions, concurrency, and this repo pins.
- The local reusable `docs-build.yml` fork and its `docs-deploy.yml` caller are DELETED; `docs.yml` calls the one lane directly. No `package-lock.json` here, so the lane's lock-aware install takes the `npm install` path.
- No version bump; a workflow consolidation, not a released surface.

### Changed

- **The rename lands (PRD 16.5).** The member `flowforge` is now `coreforge`: `members/coreforge.json` carries the new id/name/url/repo/npm with `aliases: ["flowforge"]`, so a consumer that still knows the old id reads "renamed", never a 404. The `pending` annotation narrows to `npm` alone - the repo (`dhaupin/coreforge`) and domain (`coreforge.creadev.org`) are live, the npm name is declared but unpublished. `apps.json`, `registry.json`, and `registry.v1.json` regenerated from the manifest; `flowforge` stays in `names.reserved`.

### Security

- **Pins, never floats (packstruct#69).** Every GitHub Action `uses:` in `.github/workflows/` names a 40-hex commit SHA (tag kept in the trailing comment), never a floating `@v4`/`@v1`. A new guard, `scripts/check-action-pins.cjs`, refuses any floating ref, a branch, or a `docker://` image; it runs as `npm run lint:pins` inside `npm run check` (the `prepublishOnly` gate) and CI, and its own battery (`test/check-action-pins.test.mjs`) proves it bites both ways.

### Fixed

- **The expected-set probe no longer parses `npm pack --dry-run --json`.** The phone's npm answers that probe with empty stdout even under `--loglevel=error`, so the ladder's `JSON.parse` failed and read as a capability failure on a clean tree (the `always-auth` warning was a red herring on stderr). The ladder now derives the expected set from a REAL `npm pack` of the checkout, listed by the same `tarList` the served tarball already goes through - the code path the forbidden scan proved works on the phone.

- **The staged publish `.npmrc` no longer writes the deprecated `always-auth` line.** npm >=9 warns `Unknown project config "always-auth"` on it, and that warning reaches the child processes the `prepublishOnly` gate spawns. The staged file is now exactly one line (the `${NPM_TOKEN}` expansion).

### Added

- **The phone publish lane (`scripts/ship-from-download.cjs`) plus its offline test.** The Termux/Android recipe is now a vendored family script (copied byte-identical from the family copy source): it stages a zip-extracted repo tree into the Termux home, runs the repo's own `prepublishOnly` gate, and publishes - staging a one-line `.npmrc` that holds only the `${NPM_TOKEN}` expansion (the raw token never lands in a file, in argv, or in the log) and unlinking it in a `finally`. Named refusals cover a wrong or truncated zip (`NOT_A_PACKAGE_TREE`, `BAD_PACKAGE_NAME`), a shared-storage root (`SHARED_STORAGE_ROOT`), an occupied root (`ROOT_OCCUPIED`), and a malformed token (`BAD_TOKEN`); `--clean` removes only the root it staged this run, never the source tree. `test/ship-from-download.test.mjs` proves the whole contract offline (temp dirs + an injected runner, no network).

### Changed

- **Changelog + release-notes standardized to the family shape.** `CHANGELOG.md` is now Keep-a-Changelog end to end (a `## [Unreleased]` block over `## [version] - date` sections) and `scripts/release-notes.cjs` is the family's single superset extractor: it reads the KAC heading, still reads the older bare (`## 1.2.0`) and v-prefixed (`## v1.2.0`) forms, closes the version token so `## [1.2.0]` never matches a `## [1.2.0-rc.1]`, and refuses a version with no section by name. One extractor across the family means one release-body shape everywhere.

### Fixed

- **The release ladder no longer races registry propagation, nor false-flags a branch-name `target_commitish`** - both surfaced by the crashtest 1.2.0 live cut. `scripts/verify-release.cjs` polls `dist-tags.latest` **and** the version entry through npm's post-publish propagation window instead of reading once (the first read saw the old `latest`), and the `release` job retries `npm pack <pkg>@<ver>` the same way (it read `ETARGET: no matching version` seconds after publish). The release check now accepts GitHub's `target_commitish` default-branch name and treats only a 40-hex SHA as a commit claim (a branch name is not drift; the tag is the identity). Two pins in the release-verify leg hold both fixes.

### Added
- **The publish lane adopts the family release ladder (eyestruct@4e2b552).** The old `publish` + `github-release` pair becomes three jobs: `publish` (0.x refused, tag==version gate, `npm publish --provenance` over OIDC) → `release` (the GH release body extracted from the changelog via `scripts/release-notes.cjs`, refused if empty, plus the served tarball attached as the release asset) → `verify` (`scripts/verify-release.cjs` re-asserts the served tarball's sha512 against the registry integrity, provenance presence, the full pack ladder, the release object's target commit, and the asset's sha512). The bin answers `--version` (reads `package.json`), so the ladder's installed-bin probe passes. The pack ladder also runs offline every push (`test/release-verify.test.mjs`).

### Changed
- **`prepublishOnly` gate (the family release convention).** The publish ladder now runs `npm test && npm run lint:docs && npm run check:rig` before a tarball can be minted, matching packstruct's `prepublishOnly` (packstruct#33): the registry cut cannot happen without the test suite and every rig gate green. This is the last prep item before the manual 0.9.0 bootstrap publish.
- **Re-pull the Jekyll-filters gate from the rig.** govstruct's vendored `scripts/check-jekyll-filters.cjs` predated the unknown-Liquid-tag rule (`{% seo %}` in prose kills the docs build) that coreforge's gate just gained. The vendored copy now carries the same rule (raw-region aware, line-count preserving), so the adopter and the rig agree. The rig-side detector is `coreforge lib/gate-drift.mjs --adopter <dir>` - run against govstruct it now reports all 11 gates current.

### Added
- **The surface stability contract (issue #23, PRD section 5.1).** A consumer of the roll-up (creadev.org's forge lane, vant's connector, railyard) needs to know which fields are safe to bind to, at what type, so it can pin a `schemaVersion` and upgrade consciously rather than guessing and breaking generically. `spec/surface-contract.json` is the promise in data: for each emitted surface (`registry`, `registry-member`, `member`, `apps`), every field is marked promised (stable, retyping it needs a `schemaVersion` bump), optional (may be absent, but carries the stated type when present), or free-form (may change without notice). `govstruct surface` prints the contract; `govstruct surface --verify` refuses a dropped promised field (`E_SURFACE_FIELD_MISSING`) or a retyped one (`E_SURFACE_TYPE_DRIFT`) by name. The `surface-shapes` check pack runs the same honesty checks under `govstruct check`, and the doctor folds it in as the `surface-contract` check.
- **Starter pin floors (issue #23, ask #2, PRD section 10 S3).** An integrator that cuts a repo from a starter template needs to know the dependency floors it may rely on, instead of guessing. A member's compliance block now carries them as data (`templates: { file, floors: [{ name, floor }] }`), and the `template-shapes` check pack verifies each pinned spec honors its floor, refusing `E_TEMPLATE_FLOOR_DRIFT` by name when a pin has drifted below the declared floor or names a dependency the template does not pin. The comparison is honest about what it cannot prove: an unparseable spec or floor is a state, not a refusal.
- **The pending annotation (issue #23, ask #3).** A member may declare a resource (repo, npm, url) that is promised but not yet live - the flowforge → coreforge rename being the first case. `members/<id>.json` now accepts a governed `pending` block (`{ resources, interim?, note? }`) that records the state honestly and names the interim home, so a consumer reads a named state instead of a phantom. The annotation rides the roll-up (`registry.v1.json` member rows) and the `doctor --network` leg honors it: a declared-pending url or npm is skipped as a named state rather than refused. A pending flag on a resource the member does not declare, or a resource outside the governed list, refuses `E_PENDING_UNKNOWN`; a malformed annotation refuses `E_PENDING_INVALID`.
- **The live surface, declared pending (issue #23, ask #4).** govstruct's own member record now declares the landing `url` (PRD section 9: `govstruct.creadev.org`) and the `npm` name as **pending** resources rather than leaving them `null`. The record states the truth a consumer needs - the surface is promised, the interim transport is `raw.githubusercontent` at a pinned commit - so a reader sees a named state, not a phantom. `doctor --network` skips a declared-pending resource by name instead of failing it.
- **Adopter enrollment, the interim commit pin (issue #23, ask #5).** While govstruct is not npm-published, an adopter cannot pin an exact version. The adopter gate now accepts a governed `mode`: `npm` (an exact devDependency, the default) or `commit` (a full 40-hex git sha in a `pinFile`, default `govstruct.lock`). An unknown mode refuses `E_ADOPTER_MODE_UNKNOWN`; an absent or short sha refuses `E_ADOPTER_SHA_INVALID`; a commit-mode adopter is verified when its pin is a full sha. creadev-site is declared as the first adopter (mode `commit`); with no reachable checkout the gate reports it UNCHECKED - a named state, never a silent pass. `compliance.yml` checks out each declared adopter at its pinned `rev` and tolerates an unreachable repo (private, renamed, or not yet pushed): it stays UNCHECKED and the gate names it, the same posture as an adopter with no checkout at all.
- **Refusals, not warnings (issue #23, ask #6).** The adopter gate and the pending annotation both refuse drift by name rather than warn and pass: a drifted pin, an unknown mode, an invalid sha, or a pending flag on an undeclared resource is a `refusals[]` entry with a registered code, not a line a consumer may ignore. The doctor treats a declared-pending resource as a named state (skipped, counted), never a silent success.
- **The ISO evidence orientation (PRD section 10, G15).** govstruct now ships an ISO 9001:2015 / ISO 27001:2022 evidence map, drop-in and on by default. `spec/iso-profile.json` is the data: a clause catalog where every clause names the govstruct surface that can evidence it and the gate that proves it, plus a resolution for every registered refusal code (the clause it bears on and the action that clears it). `govstruct iso` prints the orientation; `govstruct iso --resolve <code>` turns a refusal into an ISO statement; `govstruct iso --statement` maps a whole run; `govstruct iso --coverage` refuses when a refusal has no resolution. The `iso-shapes` check pack runs the same honesty checks under `govstruct check`. The law is stated in the data and printed on every run: **an evidence map, not a certificate** - govstruct certifies nothing, and a clause with no surface is named out of scope, never faked. A host may point `iso.profile` at its own file; unset uses the shipped profile.

- **The `/api/health` canary (the fleet CF contract).** `web/functions/api/health.js` ships the house Pages Function - `GET /api/health` returns honest JSON (`{ ok, name, service, ts }`), the same schema poststruct / monoforge / packstruct serve. The landing already deploys from the `web/` root directory, so `functions/` resolves there and the canary serves at the site origin; a root-level `functions/` would fall outside the Pages project and 404. This closes the gap between govstruct's PRD section 9 (which names the canary as the fleet shape) and the tree.

- **The why / what / about pages, both surfaces.** The landing gains three routes (`/why`, `/what`, `/about`) in the nav vocabulary, each a real page in the family voice: the crosslink-mesh problem and the refusal thesis; the CLI verbs and the owns-versus-defers boundary; who builds it and the MIT provenance. The docs tree grows the matching `docs/why.md`, `docs/what.md`, `docs/about.md`, reachable from the docs nav. This closes the family-wide gap where no member carried a supporting trio.
- **The landing's docs link + filled legal pages.** The nav vocabulary gains a `Docs` entry (`site.config.js`), so the landing header/footer reach the docs rig like every sibling's does. `Terms.jsx` and `Privacy.jsx` were the blank adopter placeholders; both now carry govstruct's own copy in the family voice, matching the surface facts (offline doctor, no telemetry, MIT).
- **Release prep for the 0.9.0 manual ship.** The tree was already at 0.9.0 in both `package.json` files (the 0.x manual ladder). This adds the two gates a manual `npm publish` needs: `prepublishOnly` (`npm test && npm run check`) so a red battery cannot mint a tarball, and `test/version-truth.test.mjs`, the census leg that pins the README status line and `web/package.json` to the root version. The README status line now names `0.9.0` and the DEPLOY ladder.
- **The `/packs` surface.** The landing now carries a `/packs` route (nav + `site.config.js` route + sitemap) that reads the family's extension surface the way eyestruct's does: a hero, the shipped pack table, the four-bucket verdict taxonomy, and the run-the-lane block. It names the ten check-profile packs under `packs/public/` and the `govstruct-manifest-shapes` crashtest lane, and crosslinks the family SPEC ([packstruct](https://github.com/dhaupin/packstruct)). The docs tree grows the matching `docs/packs.md` (grammar, taxonomy, authoring), reachable from the docs nav.
- **The family status page (family-status@1).** govstruct now serves the family's shared status contract: `web/scripts/build-status.mjs` generates `web/public/status.json` from the committed `labs/crashledger.json` (63 refusal verdicts, PASS) and the 11 pack banks under `packs/public/` (31 declared members) on every web build, and a new `/status` route renders the family table live - each sibling's served `/status.json` fetched in the browser, absence shown as absent, never guessed. Same fixed path (`/status.json`), same schema, same dialect as packstruct / poststruct / eyestruct / crashtest. The `_headers` CSP `connect-src` now allows the family origins so the island's fetches pass.
- **The coreforge rig, adopted (PRD section 9).** govstruct's landing and docs now ship the family shell verbatim, with the identity swapped: one `site.config.js` is the single identity file, and `npm run sync` fans it out to every surface that cannot import it (`web/ssr.config.js`, `docs/_config.yml`, `docs/freestruct.config.yml`, `web/public/robots.txt`, `web/public/site.webmanifest`). The gates come with it: the birth gate (workflows YAML-parse, every `uses:` SHA-pinned, reusable-workflow contract), the brand census (no identity literal outside `site.config.js`), the docs gates (frontmatter, links, style, fiction signatures, Jekyll filters), and paint-scheme parity. `docs-build.yml` (reusable) + `docs-deploy.yml` (thin caller, deploy gated to main) build the Jekyll + pagefind + freestruct docs lane and publish it to Pages. The product is its own first adopter: the landing renders govstruct's own `render react` surface over its own roster, so the served HTML carries a plain anchor per member.
- **The adopter gate + `compliance.yml` (PRD M2.5).** `govstruct doctor --adopters` reads each declared adopter's `govstruct` pin against the version the suite serves and refuses pin drift by name (`E_ADOPTER_MISSING`, `E_ADOPTER_PIN_STYLE_DRIFT`, `E_ADOPTER_VERSION_DRIFT`). A declared adopter with no checkout is UNCHECKED - a named state, never a silent pass. The **rule of three** is the claim, not the gate: the gate refuses drift from the first adopter, but withholds the *suite claim* until ≥2 verified adopters, reporting a pilot state instead of assuming the claim. `compliance.yml` checks out each adopter at its pinned rev and gates it, then emits the roll-up and refuses a drifted rendering.
- **The controller layer, first build.** One manifest of members (`members/<id>.json`), one render surface per deployment shape, one doctor verb that verifies every adopter serves the same truth. Zero runtime dependencies, Node ESM, exit codes 0/1/2.
- **The refusal vocabulary (G10).** `spec/refusals.json` holds 39 codes, namespaced by tool. Every refusal govstruct emits carries a registered code; an unregistered code is itself refused (`E_REFUSAL_UNREGISTERED`).
- **The manifest grammar (lint).** id==filename, https + unique urls, order collisions, role/status/section enums, alias and `needs`/`home` edges, tombstone discipline. Two-way fixtures: a clean family plus one broken family per refusal code.
- **The dependency graph (G3).** `needs[]` edges, a topological sort, and a cycle refusal - how a floor bump propagates.
- **The render surfaces.** `react | partial | readme | registry`, emitted statically from the manifest (no runtime fetch). `registry.json` carries the manifest checksum.
- **The doctor.** Offline by default (G11): the default run is byte-deterministic and never opens a socket; `--suite` reports the suite-wide truth battery.
- **The check host + the source-consistency packs.** Nine packstruct SPEC v1 check-profile packs under `packs/public/*-shapes/` (comment, env, floor, hygiene, naming, pin, style, test, version) - PRD section 11, the ruling that source-level consistency is a pack, not a fifth app.
- **The registry roll-up.** Floors, env keys, pins, and versions gathered from the compliance blocks into one address with a checksum.
- **The audit ledger (G14).** `labs/audit-ledger.jsonl`, append-only and tamper-evident: every entry carries `seq`, `prev`, and an `addr` over its own body. `govstruct audit record` appends; `govstruct audit verify` walks the chain offline.
- **init / names / migrate (G9, G2, G6).** `init` scaffolds a one-member family that lints green; `names` checks a candidate id against the roster and the reserved block; `migrate --status/--dry-run` reports the migration ritual.
- **The crashtest dogfood.** `crashtest.config.js` + `packs/public/govstruct-manifest-shapes`: nine attacks over a hostile member-block corpus, the verdict chain, the retirement wire, and the a11y/i18n pane through an in-process double. All REFUSED, zero exploited.
- **The verdict bus (G4).** The self-proof the arms provide is a pull; this adds the push. `govstruct verdict emit <receipt.json>` appends a member's status receipt to `labs/receipts.jsonl` - append-only, content-addressed, and chained, so it is tamper-evident and verifiable offline (`verdict verify`). A receipt is portable only if its refusal codes are in the shared vocabulary, so an unregistered code refuses (`E_RECEIPT_INVALID`). `verdict rollup` reads receipts when fresh and polls the manifest's declared state when not: "the suite is green right now" is a fact, not a cache age.
- **Tamper-evidence made deep.** The audit address was computed with a shallow key sort, so a rewritten nested field (a verdict row, an actor id) did not move the hash - tamper-evidence was a lie for exactly the fields that matter. `entryAddress` now canonicalizes recursively; the committed ledger is re-addressed over unchanged bodies.
- **Four new refusal codes** (49 total): `E_RECEIPT_INVALID`, `E_RECEIPT_UNKNOWN_MEMBER`, `E_RECEIPT_TAMPER`, `E_RECEIPT_CHAIN`.
- **The write path (G1) + credential grants (G5).** `govstruct stamp <record.json>` registers a machine-minted member as a reviewable, refusable claim: it validates with the same grammar a hand-authored block does, never overwrites an existing member file (`E_STAMP_TARGET_EXISTS`), and refuses a duplicate id (`E_STAMP_DUPLICATE`). A stamp that spends a credential must declare it in `spends[]`, and every spend must be covered by the member's `grants[]` - a stamp cannot widen a wall (`E_GRANT_UNLISTED`). `grants[]` is itself governed: a kind outside the vocabulary (`E_GRANT_UNKNOWN_KIND`), an empty scope (`E_GRANT_SCOPE_EMPTY`), or a duplicate (`E_GRANT_DUPLICATE`) is a refusal. The mint is a ledger row (G14), so it is auditable offline.
- **Six new refusal codes** (45 total): `E_STAMP_INVALID`, `E_STAMP_DUPLICATE`, `E_STAMP_TARGET_EXISTS`, `E_GRANT_SCOPE_EMPTY`, `E_GRANT_DUPLICATE`, `E_GRANT_UNKNOWN_KIND`.
- **The lifecycle + revocation (G7).** A member is born, changed, and retired. `history[]` records the transitions and `status` must agree with the last one, on a forward-only ladder (`Live -> Beta -> In Development -> Backburner -> Archived -> Tombstoned`). A backward step refuses (`E_HISTORY_BACKWARD`), a malformed history refuses (`E_HISTORY_INVALID`), and a status that disagrees with its last transition refuses (`E_HISTORY_MISMATCH`). `govstruct retire <id>` tombstones a member as a governed write: it keeps the member's row so an old id still resolves (never a 404), appends the Tombstoned transition to `history[]`, and logs one ledger row (G14). Retirement is terminal - a second retire refuses (`E_RETIRE_ALREADY_TOMBSTONED`), and an unknown member refuses (`E_RETIRE_UNKNOWN_MEMBER`). A tombstone with neither an alias nor the history that retired it is a lie about a member that never existed (`E_TOMBSTONE_EMPTY`).
- **Six new refusal codes** (55 total): `E_HISTORY_INVALID`, `E_HISTORY_BACKWARD`, `E_HISTORY_MISMATCH`, `E_RETIRE_UNKNOWN_MEMBER`, `E_RETIRE_ALREADY_TOMBSTONED`, `E_RETIRE_ALIAS_REQUIRED`.
- **The online leg (G11, PRD 6.1).** `doctor --network` is now its own mode - the ONLY arm that opens a socket, so the offline default stays byte-deterministic and CI-safe. It checks each member's url resolvability (refusing `E_URL_UNRESOLVABLE`, or `E_URL_INSECURE` when only the http twin answers) and each declared npm name's existence (`E_NPM_MISSING`). The probe is injectable, so its tests never touch the network; combining `--network` with `--suite`/`--fleet` refuses rather than silently dropping a flag.
- **The roll-up address + cache contract (G12, PRD 5.1).** `registry.json` is a build artifact many consumers read, so it gets a stable address and a cache policy. `apps.json` is now the canonical composed source (members + compliance + meta); `registry.json` is ONE rendering of it. The roll-up serves at a versioned path (`registry.v1.json`) with an `ETag` keyed on the manifest checksum and a `max-age`, so a consumer caches cheaply and revalidates cheaply. The doctor refuses a versioned copy whose ETag disagrees with a fresh render (`E_ROLLUP_ETAG_STALE`) and a rendering that diverged from the manifest (`E_ROLLUP_NOT_CANONICAL`); an unrenderable payload schema refuses `E_ADDRESS_VERSION_UNKNOWN`.
- **The fleet drift meter (G13, the golden case).** The four proving cases are events; this is the steady state. `govstruct doctor --suite --fleet --fleet-root <dir>` reads each member's live surfaces (engines floor, lockfile presence, pin style, repo version, workflow count) against the truth its compliance block declares, and reports every drift on one page as a typed refusal. Offline by default: a member with no local checkout is reported UNCHECKED, never a silent pass. Codes: `E_FLEET_FLOOR_DRIFT`, `E_FLEET_LOCK_MISSING`, `E_FLEET_PIN_STYLE_DRIFT`, `E_FLEET_CI_SHAPE_DRIFT`, `E_FLEET_VERSION_DRIFT`.
- **The dependency graph, both halves (G3).** `needs[]` edges were already topo-sorted and cycle-refused; now the PRD's other two promises land. The roll-up (`registry.json`) renders the graph (`{ id, needs, neededBy }` per member), and `govstruct impact <id>` answers the maintainer's real question - "who does a bump here touch?" - by walking the reverse closure to every direct and transitive dependent. An unknown id refuses by name (`E_IMPACT_UNKNOWN_MEMBER`).
- **Accessibility and i18n (G8, S5).** The menu renders on every member site, so govstruct's own surface now states its floor: the emitted pane carries a named landmark, a real anchor per row (never a click-handler `div`), a visible focus ring, and keyed chrome strings with an explicit locale fallback. A tenth check pack, `packs/public/a11y-shapes`, verifies it - and the deeper DOM/contrast leg stays poststruct's, invoked by CLI (the interop law). A pane with no landmark (`E_A11Y_NO_LANDMARK`), a row that is not a link (`E_A11Y_FAKE_ANCHOR`), no focus ring (`E_A11Y_NO_FOCUS`), an unkeyed string (`E_I18N_UNKEYED`), or no locale fallback (`E_I18N_NO_FALLBACK`) each refuses by name.
- **A real bug the dogfood caught.** The check host coerced a finding code to `E_SUITE_DRIFT` unless it matched `/^[A-Z_]+$/` - so any code carrying a digit (the whole `E_A11Y_*` family) was silently renamed. The shape is now `/^[A-Z][A-Z0-9_]*$/`, so a digit-bearing code survives to the report.
- **Five new refusal codes** (60 total): `E_A11Y_NO_LANDMARK`, `E_A11Y_FAKE_ANCHOR`, `E_A11Y_NO_FOCUS`, `E_I18N_UNKEYED`, `E_I18N_NO_FALLBACK`.
- **One more refusal code** (61 total): `E_IMPACT_UNKNOWN_MEMBER`.
- **Five fleet-meter refusal codes** (66 total): `E_FLEET_FLOOR_DRIFT`, `E_FLEET_LOCK_MISSING`, `E_FLEET_PIN_STYLE_DRIFT`, `E_FLEET_CI_SHAPE_DRIFT`, `E_FLEET_VERSION_DRIFT`.
- **Three roll-up-address refusal codes** (69 total): `E_ADDRESS_VERSION_UNKNOWN`, `E_ROLLUP_ETAG_STALE`, `E_ROLLUP_NOT_CANONICAL`.
- **Three online-leg refusal codes** (72 total): `E_URL_UNRESOLVABLE`, `E_URL_INSECURE`, `E_NPM_MISSING`.

### Fixed
- **The apps-menu pane shipped unstyled.** `renderReact` and `renderPartial` emitted the `apps-menu__*` markup while carrying only a `:focus-visible` rule, so the pane rendered as a raw list on every adopter that dropped it in (the live govstruct landing was the visible case). The generated bytes now carry the full pane stylesheet, so both surfaces are self-contained: the react component injects it and the Jekyll include inlines it. Every rule rides the host theme tokens (`--surface`/`--line`/`--ink`/`--ink-soft`/ `--accent`/`--raised`), so the pane re-themes with light/dark and the paint scheme and no rule hardcodes a hex. Four regression tests (both surfaces plus the token/no-hex rule) hold the line.

### Notes
- The reference roster (23 members) is data, not code: member 24 is a block file plus a doctor run, never a PRD edit.

### Fixed

- **The release ladder's `verify` job no longer races `release`.** `verify` now declares `needs: [publish, release]`, so it waits for the GH release object and its attached tarball before judging them. A bare `needs: publish` ran `verify` CONCURRENTLY with `release`: on a fresh cut the registry read replicas had not settled and the asset was not yet attached, so a publish that in fact succeeded failed red and needed a manual re-run (the packstruct 1.1.0 first cut). `verify` still stands alone in verify-only mode (`publish` and `release` both skipped). The propagation poll budgets also widened: the release-attach poll 120s -> 300s, and the registry poll in `scripts/verify-release.cjs` 120s -> 360s. `test/release-verify.test.mjs` pins the dependency so a regression fails by name.
