// packs/public/lane-shapes/index.mjs - S12: the gate declarations must match
// the CI lanes (issue #43).
//
// govstruct.config.json declares which companion tools gate the tree
// (`gates.packstruct` / `gates.crashtest` / `gates.poststruct`). Until this
// pack, nothing read that claim, so a stale flag could sit in the config
// while the workflow ran a different set of lanes - vant declared all three
// false while its test.yml ran all three, and govstruct declared two true
// while its test.yml ran neither.
//
// A gate is a claim about CI, so this pack reads CI: the `run:` values in
// .github/workflows/, plus every npm script they reference (transitively,
// because a lane is often `npm run lint:packs` and the tool name lives in
// package.json). Only command text counts - never a step name or a comment -
// and an install is not a run, so `npm install --no-save packstruct@1.1.4`
// does not satisfy the packstruct lane.
//
// Only what the config FILE declares counts. The loader merges the suite
// defaults (`packstruct` and `crashtest` true), but a default is not a claim
// the tree made, so a config with no `gates` block is left alone. `govstruct
// init` writes all three false for a new project.

const TOOLS = ['packstruct', 'crashtest', 'poststruct']

// The command shapes that RUN a tool, never merely mention or install it.
function invoke(tool) {
  return new RegExp(
    `\\bnpx\\s+(?:-y\\s+)?${tool}(?:@\\S+)?\\b` +
      `|\\b${tool}\\s+(?:lint|audit-conformance|audit|run|gate|check)\\b` +
      `|\\bnode\\s+\\S*${tool}/(?:bin|dist|lib)\\S*`,
  )
}

const INVOKE = Object.fromEntries(TOOLS.map((tool) => [tool, invoke(tool)]))

const SCRIPT_REF = /\bnpm\s+(?:run|run-script)\s+([\w:.-]+)|\bnpm\s+test\b|\b(?:yarn|pnpm)\s+(?:run\s+)?([\w:.-]+)\b/g

/** The `run:` values of one workflow, including block scalars. */
export function runCommands(yaml) {
  const lines = yaml.split('\n')
  const out = []
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(\s*)(?:-\s+)?run:\s*(.*)$/)
    if (!m) continue
    const indent = m[1].length
    const rest = m[2].trim()
    if (/^[|>][+-]?$/.test(rest)) {
      const block = []
      for (let j = i + 1; j < lines.length; j++) {
        const line = lines[j]
        if (!line.trim()) {
          block.push('')
          continue
        }
        if (line.match(/^(\s*)/)[1].length <= indent) break
        block.push(line.trim())
      }
      out.push(block.join('\n'))
    } else if (rest) {
      out.push(rest)
    }
  }
  return out
}

function scriptsOf(ctx) {
  if (!ctx.exists('package.json')) return {}
  try {
    return JSON.parse(ctx.readFile('package.json')).scripts ?? {}
  } catch {
    return {}
  }
}

/** Every command plus the bodies of the npm scripts it references. */
function withScripts(commands, scripts) {
  const out = [...commands]
  const seen = new Set()
  const queue = []
  const refs = (text) => {
    for (const m of text.matchAll(SCRIPT_REF)) {
      const name = m[1] ?? (m[0].startsWith('npm test') ? 'test' : m[2])
      if (name && scripts[name]) queue.push(name)
    }
  }
  for (const c of commands) refs(c)
  while (queue.length) {
    const name = queue.shift()
    if (seen.has(name)) continue
    seen.add(name)
    out.push(scripts[name])
    refs(scripts[name])
  }
  return out
}

/** Every workflow command plus the scripts it resolves, as one lane text. */
export function laneText(ctx) {
  const commands = []
  if (ctx.exists('.github/workflows')) {
    for (const ext of ['.yml', '.yaml']) {
      for (const f of ctx.list('.github/workflows', { ext })) commands.push(...runCommands(ctx.readFile(f)))
    }
  }
  return withScripts(commands, scriptsOf(ctx)).join('\n')
}

/** The gates the config file declares (never the loader's defaults). */
function declaredGates(ctx) {
  const gates = ctx.rawConfig?.gates ?? (ctx.rawConfig ? {} : ctx.config?.gates)
  return gates && typeof gates === 'object' && !Array.isArray(gates) ? gates : {}
}

export default {
  checks: [
    {
      id: 'gate-has-lane',
      description: 'every gate the config declares true has a CI lane that invokes its tool',
      run: (ctx) => {
        const gates = declaredGates(ctx)
        const text = laneText(ctx)
        const findings = []
        for (const tool of TOOLS) {
          if (gates[tool] !== true) continue
          if (!INVOKE[tool].test(text)) {
            findings.push({
              code: 'E_GATE_UNLANED',
              message: `gates.${tool} is true but no CI lane invokes ${tool} (add the lane or set the gate false)`,
            })
          }
        }
        return findings
      },
    },
    {
      id: 'lane-is-declared',
      description: 'a CI lane that invokes a companion tool is declared in the config gates',
      run: (ctx) => {
        const gates = declaredGates(ctx)
        const text = laneText(ctx)
        const findings = []
        for (const tool of TOOLS) {
          if (gates[tool] !== false) continue
          if (INVOKE[tool].test(text)) {
            findings.push({
              code: 'E_GATE_LANE_UNDECLARED',
              message: `a CI lane invokes ${tool} but gates.${tool} is false`,
            })
          }
        }
        return findings
      },
    },
  ],
}
