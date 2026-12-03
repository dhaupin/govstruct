import test from 'node:test'
import assert from 'node:assert'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { check, workspaceChecksum } = require('../scripts/check-family-generated.cjs')

const ALPHA = { id: 'alpha', name: 'Alpha', url: 'https://alpha.example', repo: 'acme/alpha', order: 1 }

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'govstruct-family-'))
  fs.mkdirSync(path.join(root, 'members'), { recursive: true })
  fs.mkdirSync(path.join(root, 'compliance'), { recursive: true })
  fs.writeFileSync(path.join(root, 'govstruct.config.json'), JSON.stringify({ schemaVersion: 1, family: { name: 'acme', title: 'The acme family' }, members: { dir: 'members' }, compliance: { dir: 'compliance' } }, null, 2))
  fs.writeFileSync(path.join(root, 'members', 'alpha.json'), JSON.stringify(ALPHA, null, 2))
  fs.writeFileSync(path.join(root, 'compliance', 'alpha.json'), JSON.stringify({ id: 'alpha' }, null, 2))
  fs.writeFileSync(path.join(root, 'family.generated.json'), JSON.stringify({ schemaVersion: 1, checksum: workspaceChecksum(root), members: 1, compliance: 1 }, null, 2))
  return root
}

test('the live tree matches the railyard sync receipt', () => {
  assert.deepStrictEqual(check(), [])
})

test('a missing receipt is refused', () => {
  const root = fixture()
  fs.rmSync(path.join(root, 'family.generated.json'))
  assert.ok(check(root).some((p) => /missing/.test(p)))
})

test('a hand edit after sync is refused', () => {
  const root = fixture()
  fs.writeFileSync(path.join(root, 'members', 'alpha.json'), JSON.stringify({ ...ALPHA, name: 'Hand Edited' }, null, 2))
  assert.ok(check(root).some((p) => /checksum drift/.test(p)))
})

test('a count that disagrees with the receipt is refused', () => {
  const root = fixture()
  fs.writeFileSync(path.join(root, 'members', 'beta.json'), JSON.stringify({ ...ALPHA, id: 'beta' }, null, 2))
  fs.writeFileSync(path.join(root, 'compliance', 'beta.json'), JSON.stringify({ id: 'beta' }, null, 2))
  const problems = check(root)
  assert.ok(problems.some((p) => /checksum drift/.test(p)))
  assert.ok(problems.some((p) => /records 1 member/.test(p)))
})
