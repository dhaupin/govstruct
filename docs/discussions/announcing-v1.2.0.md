---
permalink: discussions/announcing-v1.2.0/
layout: default
title: Announcing govstruct v1.2.0
description: govstruct v1.2.0 - the synmergia roster. The family roster moves to 27 members, the pack to 1.0.3, and the registry and family receipt follow.
version: 1.2.0
---

# Announcing govstruct v1.2.0

govstruct is the governance layer of the struct family: it holds the roster, the roles, the floors, and the compliance blocks that keep the suite honest about itself. v1.2.0 admits Synmergia.

```bash
npm i -g govstruct
```

## What landed

**Synmergia is in the roster.** The 27th member carries its repo, URL, role, order, and compliance block; the railyard family pack moves to 1.0.3 with the same member and compliance block.

**The generated surfaces follow.** `apps.json`, `registry.json`, `registry.v1.json`, and `family.generated.json` are regenerated; `check:family` passes against the railyard sync receipt.

**Nothing else moves.** The verbs, the registry schema, and the compliance contract are unchanged.

## Verification

- `npm test` 332 pass.
- `npm run check` and `npm run lint:docs` are green; `check:family` PASS.
