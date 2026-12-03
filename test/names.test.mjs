// test/names.test.mjs - the naming authority (section 6.2, G2).
//
// Offline checks are pure: kebab-case, the roster, and the reserved block.
// Network probes run only on request, so the default is CI-safe.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { githubProbeUrl, names } from '../src/names.mjs'
import { init } from '../src/init.mjs'
const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')
test('a free candidate passes offline', async () => {
  const r = await names(ROOT, 'coolforge')
  assert.equal(r.ok, true)
})
test('a live member id is taken', async () => {
  const r = await names(ROOT, 'vant')
  assert.equal(r.ok, false)
})
test('a reserved name is taken', async () => {
  const r = await names(ROOT, 'navstruct')
  assert.equal(r.ok, false)
})
test('a non-kebab id fails the format check', async () => {
  const r = await names(ROOT, 'Cool_Forge')
  assert.equal(r.ok, false)
})
test('network probes are skipped by default', async () => {
  const r = await names(ROOT, 'coolforge')
  const net = r.checks.find((c) => c.name === 'network')
  assert.match(net.detail, /offline/)
})

test('githubProbeUrl uses the family org, never a tool default', () => {
  assert.equal(githubProbeUrl({ family: { github: 'acme' } }, 'coolforge'), 'https://github.com/acme/coolforge')
  assert.equal(githubProbeUrl({}, 'coolforge'), null)
  assert.equal(githubProbeUrl({ family: { github: '' } }, 'coolforge'), null)
  assert.equal(githubProbeUrl({ family: { github: null } }, 'coolforge'), null)
})

test('network probes hit the configured org, and skip github when unset', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'govstruct-names-'))
  try {
    init(dir)
    const cfgPath = join(dir, 'govstruct.config.json')
    const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'))
    cfg.family.github = 'acme'
    writeFileSync(cfgPath, JSON.stringify(cfg))

    const calls = []
    const probeFn = async (url) => {
      calls.push(url)
      return 404
    }
    const r = await names(dir, 'coolforge', { network: true, probeFn })
    assert.equal(r.ok, true)
    assert.deepEqual(calls, ['https://registry.npmjs.org/coolforge', 'https://github.com/acme/coolforge'])

    cfg.family.github = null
    writeFileSync(cfgPath, JSON.stringify(cfg))
    calls.length = 0
    const r2 = await names(dir, 'coolforge', { network: true, probeFn })
    assert.deepEqual(calls, ['https://registry.npmjs.org/coolforge'])
    assert.match(r2.checks.find((c) => c.name === 'github').detail, /no family.github/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
