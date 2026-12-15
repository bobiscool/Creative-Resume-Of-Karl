import { mkdir, readFile, writeFile, copyFile, readdir, unlink } from 'node:fs/promises'
import { build } from 'esbuild'
import sharp from 'sharp'
import { pack } from './pack.mjs'
import { landing, separation } from './motion.mjs'

const dir = 'dist'
await mkdir(dir, { recursive: true })
const atlas = await pack(dir)
const result = await build({
  entryPoints: ['src/main.js'], bundle: true, format: 'esm', target: 'es2022',
  minify: true, legalComments: 'none', outdir: dir, entryNames: 'app-[hash]', metafile: true,
  plugins: [{
    name: 'atlas',
    setup(b) {
      b.onResolve({ filter: /^atlas$/ }, () => ({ path: 'data', namespace: 'atlas' }))
      b.onLoad({ filter: /.*/, namespace: 'atlas' }, () => ({
        contents: JSON.stringify({ ...atlas, landing, separation }), loader: 'json'
      }))
    }
  }]
})
const js = Object.keys(result.metafile.outputs)[0].split('/').pop()
const html = (await readFile('index.html', 'utf8')).replace('src/main.js', js)
await writeFile(dir + '/index.html', html)
const allowed = new Set(['index.html', js, ...Object.values(atlas.files)])
for (const name of ['day', 'night', 'bump_roughness_clouds', 'milky-way']) {
  const file = name + '.jpg'
  await sharp('art/' + file).resize(name === 'milky-way' ? 2048 : 4096).jpeg({ quality: 89, mozjpeg:true }).toFile(dir + '/' + file)
  allowed.add(file)
  if (name === 'milky-way') continue
  await sharp('art/' + file).resize(2048).jpeg({ quality: 86, mozjpeg:true }).toFile(dir + '/small-' + file)
  allowed.add('small-' + file)
}
for (const file of ['.nojekyll', 'style.css', 'credits.txt', 'art/launch.mp3', 'art/instrumental.mp3']) {
  const target = file.split('/').pop()
  await copyFile(file, dir + '/' + target)
  allowed.add(target)
}
for (const file of await readdir(dir)) {
  if (allowed.has(file)) continue
  if (/^(flight\.mp3|app-\w+\.js|[a-z]+\d+-[a-f0-9]+\.webp)$/.test(file)) await unlink(dir + '/' + file)
  else throw Error('Unexpected file in deploy directory: ' + file)
}
console.log('Built', allowed.size, 'files,', Object.keys(atlas.sprites).length, 'sprites')
