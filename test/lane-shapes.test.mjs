// test/lane-shapes.test.mjs - S12: the gate declarations must match CI
// (issue #43).
//
// Both ways: a config whose gates and workflow agree passes, and each lie
// refuses by name - a true gate with no lane (E_GATE_UNLANED), and a lane
// running a tool the config marks false (E_GATE_LANE_UNDECLARED). The
// detector is conservative on purpose: installs, step names, and comments
// never count as a lane.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadCheckPacks } from '../src/check.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')

const GATES = { packstruct: false, crashtest: false, poststruct: false }

async function lanePack() {
  const { packs } = await loadCheckPacks(ROOT)
  return packs.find((p) => p.name === 'lane-shapes')
}

function tree({ gates, workflow, scripts, files }) {
  const dir = mkdtempSync(join(tmpdir(), 'govstruct-lane-'))
  writeFileSync(join(dir, 'govstruct.config.json'), JSON.stringify(gates ? { schemaVersion: 1, gates } : { schemaVersion: 1 }))
  if (scripts) writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'x', scripts }))
  if (workflow !== undefined) {
    mkdirSync(join(dir, '.github', 'workflows'), { recursive: true })
    writeFileSync(join(dir, '.github', 'workflows', 'test.yml'), workflow)
  }
  for (const [rel, body] of Object.entries(files ?? {})) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true })
    writeFileSync(join(dir, rel), body)
  }
  return dir
}

function walk(dir, rel, ext) {
  const out = []
  const visit = (base, prefix) => {
    for (const name of readdirSync(base).sort()) {
      const full = join(base, name)
      const r = prefix ? `${prefix}/${name}` : name
      if (statSync(full).isDirectory()) visit(full, r)
      else if (!ext || r.endsWith(ext)) out.push(r)
    }
  }
  visit(join(dir, rel), rel)
  return out
}

async function run(dir) {
  const pack = await lanePack()
  const rawConfig = JSON.parse(readFileSync(join(dir, 'govstruct.config.json'), 'utf8'))
  const ctx = {
    config: rawConfig,
    rawConfig,
    exists: (p) => existsSync(join(dir, p)),
    readFile: (p) => readFileSync(join(dir, p), 'utf8'),
    list: (p = '.', { ext } = {}) => walk(dir, p, ext),
  }
  const findings = []
  for (const c of pack.checks) findings.push(...(await c.run(ctx)))
  return findings
}

async function codes(opts) {
  const dir = tree(opts)
  try {
    return (await run(dir)).map((f) => f.code)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const WORKFLOW = `name: test
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: npm run lint:packs
      - run: npm run crashtest:run
`

const SCRIPTS = {
  'lint:packs': 'packstruct lint packs --deep',
  'crashtest:run': 'crashtest run',
}

test('a config whose gates and lanes agree passes both checks', async () => {
  assert.deepEqual(await codes({ gates: { ...GATES, packstruct: true, crashtest: true }, workflow: WORKFLOW, scripts: SCRIPTS }), [])
})

test('a true gate with no lane refuses E_GATE_UNLANED', async () => {
  const c = await codes({ gates: { ...GATES, packstruct: true }, workflow: 'jobs:\n  test:\n    steps:\n      - run: npm test\n', scripts: { test: 'node --test' } })
  assert.ok(c.includes('E_GATE_UNLANED'), JSON.stringify(c))
})

test('no workflows at all refuses every true gate', async () => {
  const c = await codes({ gates: { ...GATES, packstruct: true, crashtest: true } })
  assert.equal(c.filter((x) => x === 'E_GATE_UNLANED').length, 2)
})

test('a config with no gates block makes no claim', async () => {
  assert.deepEqual(await codes({ workflow: 'jobs:\n  test:\n    steps:\n      - run: packstruct lint packs\n' }), [])
})

test('a lane running a tool the config marks false refuses E_GATE_LANE_UNDECLARED', async () => {
  const c = await codes({ gates: GATES, workflow: 'jobs:\n  test:\n    steps:\n      - run: packstruct lint packs\n' })
  assert.ok(c.includes('E_GATE_LANE_UNDECLARED'), JSON.stringify(c))
})

test('an install is not a lane', async () => {
  const c = await codes({ gates: { ...GATES, packstruct: true }, workflow: 'jobs:\n  test:\n    steps:\n      - run: npm install --no-save packstruct@1.1.4\n' })
  assert.ok(c.includes('E_GATE_UNLANED'), JSON.stringify(c))
})

test('a step name or comment never counts as a lane', async () => {
  const wf = `jobs:
  test:
    steps:
      # packstruct lint packs --deep
      - name: packstruct lint
        run: npm test
`
  const c = await codes({ gates: { ...GATES, packstruct: true }, workflow: wf, scripts: { test: 'node --test' } })
  assert.ok(c.includes('E_GATE_UNLANED'), JSON.stringify(c))
})

test('a block scalar run counts as a lane', async () => {
  const wf = `on: [push]
jobs:
  test:
    steps:
      - run: |
          npx packstruct@1.1.4 lint packs --deep
`
  const c = await codes({ gates: { ...GATES, packstruct: true }, workflow: wf })
  assert.deepEqual(c, [])
})

test('a nested npm script chain resolves to the tool', async () => {
  const wf = 'on: [push]\njobs:\n  test:\n    steps:\n      - run: npm run ci\n'
  const scripts = { ci: 'npm run lint:packs', 'lint:packs': 'packstruct lint packs --deep' }
  assert.deepEqual(await codes({ gates: { ...GATES, packstruct: true }, workflow: wf, scripts }), [])
})

test('a lane that only runs by hand refuses E_GATE_LANE_INERT', async () => {
  const wf = `on: [workflow_dispatch]
jobs:
  test:
    steps:
      - run: npx packstruct lint packs
`
  const c = await codes({ gates: { ...GATES, packstruct: true }, workflow: wf })
  assert.ok(c.includes('E_GATE_LANE_INERT'), JSON.stringify(c))
  assert.ok(!c.includes('E_GATE_UNLANED'), JSON.stringify(c))
})

test('a tag-only push is not a gate', async () => {
  const wf = `on:
  push:
    tags: ['v*']
jobs:
  test:
    steps:
      - run: npx packstruct lint packs
`
  assert.ok((await codes({ gates: { ...GATES, packstruct: true }, workflow: wf })).includes('E_GATE_LANE_INERT'))
})

test('continue-on-error is not a gate', async () => {
  const wf = `on: [push]
jobs:
  test:
    steps:
      - run: npx packstruct lint packs
        continue-on-error: true
`
  assert.ok((await codes({ gates: { ...GATES, packstruct: true }, workflow: wf })).includes('E_GATE_LANE_INERT'))
})

test('a literal if: false is not a gate', async () => {
  const wf = `on: [push]
jobs:
  test:
    steps:
      - run: npx packstruct lint packs
        if: false
`
  assert.ok((await codes({ gates: { ...GATES, packstruct: true }, workflow: wf })).includes('E_GATE_LANE_INERT'))
})

test('one live lane is enough when another is inert', async () => {
  const wf = `on: [pull_request]
jobs:
  test:
    steps:
      - run: npx packstruct lint packs
        continue-on-error: true
      - run: npx packstruct lint packs --deep
`
  assert.deepEqual(await codes({ gates: { ...GATES, packstruct: true }, workflow: wf }), [])
})

test('a uses: action whose ref names the tool is a lane', async () => {
  const wf = `on: [push]
jobs:
  test:
    steps:
      - uses: dhaupin/packstruct-action@abc123
`
  assert.deepEqual(await codes({ gates: { ...GATES, packstruct: true }, workflow: wf }), [])
})

test('working-directory resolves that package.json scripts', async () => {
  const wf = `on: [push]
jobs:
  test:
    steps:
      - run: npm run gate
        working-directory: web
`
  const files = { 'web/package.json': JSON.stringify({ scripts: { gate: 'packstruct lint packs' } }) }
  assert.deepEqual(await codes({ gates: { ...GATES, packstruct: true }, workflow: wf, files }), [])
})

test('a run key under with: is not a step command', async () => {
  const wf = `on: [push]
jobs:
  test:
    steps:
      - uses: actions/checkout@abc123
        with:
          run: npx packstruct lint packs
`
  assert.ok((await codes({ gates: { ...GATES, packstruct: true }, workflow: wf })).includes('E_GATE_UNLANED'))
})

test('a commented-out command inside a run block is not a lane', async () => {
  const wf = `on: [push]
jobs:
  test:
    steps:
      - run: |
          # npx packstruct lint packs
          echo done
`
  assert.ok((await codes({ gates: { ...GATES, packstruct: true }, workflow: wf })).includes('E_GATE_UNLANED'))
})

test('a composite action lane is read from .github/actions', async () => {
  const dir = tree({
    gates: { ...GATES, packstruct: true },
    files: {
      '.github/actions/gate/action.yml': `name: gate
runs:
  using: composite
  steps:
    - run: npx packstruct lint packs
      shell: bash
`,
    },
  })
  try {
    assert.deepEqual((await run(dir)).map((f) => f.code), [])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('an expression working-directory falls back to the root scripts', async () => {
  const wf = 'on: [push]\njobs:\n  test:\n    steps:\n      - run: npm run gate\n        working-directory: ${{ matrix.dir }}\n'
  const scripts = { gate: 'packstruct lint packs' }
  assert.deepEqual(await codes({ gates: { ...GATES, packstruct: true }, workflow: wf, scripts }), [])
})
