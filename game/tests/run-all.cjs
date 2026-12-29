// Keep the real-time touch test separate from the fixed-clock simulations.
const { spawnSync } = require('node:child_process')
const suites = [
  ['spec-test'],
  ['crash-test'],
  ['visibility-test'],
  ['controls-test'],
  ['shop-test'],
  ['menu-test'],
  ['polish-test'],
  ['music-test'],
  ['sound-test'],
  ['smoke', { GPU: '' }],
  ['smoke', { GPU: '1' }],
  ['capture', { CHECK: '1', SAMPLES: '' }],
  ['capture', { CHECK: '1', CRASHES: '1', SAMPLES: '' }],
  ['touch-test'],
]
let failures = 0
for (const [file, env] of suites) {
  const title = file + (env?.GPU ? ' (WebGL)' : '')
  console.log('Running ' + title)
  const run = spawnSync(process.execPath, [(file === 'capture' ? 'tools/' : 'tests/') + file + '.cjs'], {
    env: { ...process.env, ...env },
    stdio: 'inherit',
  })
  if (run.status !== 0) {
    console.error('FAILED ' + title, run.error || run.signal || run.status)
    failures++
  }
}
console.log(suites.length - failures + ' of ' + suites.length + ' suites passed')
process.exitCode = failures ? 1 : 0
