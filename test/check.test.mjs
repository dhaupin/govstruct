// test/check.test.mjs - the check-profile host (section 11).
//
// The compliance rules are packstruct check-profile packs. loadCheckPacks
// reads them, and a malformed pack refuses E_PACK_INVALID.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { loadCheckPacks, runChecks } from '../src/check.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')

test('the repo ships fourteen check packs, all loadable', async () => {
  const { packs, bag } = await loadCheckPacks(ROOT)
  assert.equal(bag.ok, true, JSON.stringify(bag.items.map((x) => x.message)))
  assert.equal(packs.length, 14)
})

test('every check pack carries a non-empty checks array', async () => {
  const { packs } = await loadCheckPacks(ROOT)
  for (const p of packs) assert.ok(p.checks.length > 0, `${p.name} has checks`)
})

test('a tree with no check packs refuses E_NO_PACKS', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'govstruct-nopacks-'))
  try {
    writeFileSync(join(dir, 'govstruct.config.json'), JSON.stringify({ schemaVersion: 1 }))
    const r = await runChecks(dir)
    assert.equal(r.ok, false)
    assert.deepEqual(r.refusals.map((x) => x.code), ['E_NO_PACKS'])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
