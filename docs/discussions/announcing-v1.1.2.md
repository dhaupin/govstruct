---
permalink: discussions/announcing-v1.1.2/
layout: default
title: Announcing govstruct v1.1.2
description: govstruct v1.1.2 - the suite launcher moves immediately left of the menu trigger on both the landing and the docs; no schema, verb, or roster change.
version: 1.1.2
---

# Announcing govstruct v1.1.2

govstruct is the governance layer of the struct family: it holds the roster, the roles, the floors, and the compliance blocks that keep the suite honest about itself. v1.1.2 is a patch on the 1.1.1 line - the CLI verbs, the registry schema, and the emitted surfaces are unchanged. This cut moves the suite launcher.

```bash
npm i -g govstruct
```

## What landed

**The launcher moves left.** On the docs header and the landing header, the nine-dot suite launcher now sits immediately left of the menu trigger (it was immediately right). One list, one position on both surfaces; the pane, the Escape close, and the token colors are unchanged.

**Nothing else moves.** The roster, the compliance blocks, the registry schema, and the verbs are unchanged.

## Verification

- `npm test` 332 pass.
- `npm run check` and `npm run lint:docs` are green; the landing build emits the launcher on the left.
