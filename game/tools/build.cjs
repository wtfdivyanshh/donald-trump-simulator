const fs = require('fs'),
  esbuild = require('esbuild')
const read = (f) => fs.readFileSync(f, 'utf8')
const embed = (f, type) => 'data:' + type + ';base64,' + fs.readFileSync(f).toString('base64')
const js = esbuild.buildSync({
  bundle: true,
  entryPoints: ['src/main.js'],
  write: false,
  minify: true,
  legalComments: 'inline',
  target: 'es2020',
}).outputFiles[0].text
function samples(file) {
  const line = fs.readFileSync(file)
  const chunk = line.indexOf('data')
  if (
    chunk < 0 ||
    line.readUInt16LE(22) !== 1 ||
    line.readUInt32LE(24) !== 24000 ||
    line.readUInt16LE(34) !== 16
  )
    throw Error('Expected mono PCM16 at 24 kHz')
  return line.subarray(chunk + 8, chunk + 8 + line.readUInt32LE(chunk + 4)).toString('base64')
}
const html = read('src/index.html')
  .replace('RASTER_BINARY', fs.readFileSync('src/raster/raster.wasm').toString('base64'))
  .replace('/*CSS*/', () => read('src/style.css'))
  .replace('VOICE_PCM', () => samples('assets/audio/four-no.wav'))
  .replace('THEME_PCM', () => samples('assets/audio/theme.wav'))
  .replace('END_PCM', () => samples('assets/audio/ending.wav'))
  .replace('MENU_PCM', () => samples('assets/audio/menu.wav'))
  .replace('CHASE_PCM', () => samples('assets/audio/danger.wav'))
  .replace('SKYLINE', () => embed('assets/images/sky.webp', 'image/webp'))
  .replace('BRICK_IMG', () => embed('assets/images/brick.webp', 'image/webp'))
  .replace('SUN_IMG', () => embed('assets/images/sun.webp', 'image/webp'))
  .replace('FACE_IMG', () => embed('assets/images/portrait.webp', 'image/webp'))
  .replace('OBAMA_IMG', () => embed('assets/images/obama.webp', 'image/webp'))
  .replace('ANTON', embed('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', 'font/woff2'))
  .replace(
    'BARLOW',
    embed('node_modules/@fontsource/barlow/files/barlow-latin-800-normal.woff2', 'font/woff2'),
  )
  .replace('/*GAME*/', () => js.replace(/<\/script/gi, '<\\/script'))
  .replace('<!--LICENSES-->', () =>
    ['three', '@fontsource/barlow', '@fontsource/anton']
      .map((mod) => '<!--' + read('node_modules/' + mod + '/LICENSE').replaceAll('--', '- -') + '-->')
      .join('\n'),
  )
fs.writeFileSync('../Trump-Simulator.html', html)
fs.mkdirSync('../site', { recursive: true })
fs.writeFileSync('../site/index.html', html)
