import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const read = (p) => readFileSync(p, 'utf8')
const bundle = await build({ entryPoints: ['main.ts'], bundle: true, loader: {'.mp3':'dataurl'}, minify: true, write: false })
const page = read('game.template')
  .replace('<link rel="stylesheet" href="./style.css">', () => '<style>' + read('style.css') + '</style>')
  .replace(
    '<script type="module" src="./main.ts"></script>',
    () => '<script>' + bundle.outputFiles[0].text + '</script>',
  )
mkdirSync('dist', { recursive: true })
const offline = page + '\n<!-- Three.js\n' + read('node_modules/three/LICENSE') + '-->'
for (const file of ['index.html', 'dist/index.html']) writeFileSync(file, offline)
