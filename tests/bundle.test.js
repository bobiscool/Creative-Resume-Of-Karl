import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import sharp from 'sharp'

test('Only reviewed types enter the static site', async()=>{
  const files=await readdir('dist')
  const html=await readFile('dist/index.html','utf8')
  const script=files.filter(f=>/^app-\w+\.js$/.test(f))
  assert.equal(script.length,1)
  assert.ok(html.includes('./'+script[0]))
  const js=await readFile('dist/'+script[0],'utf8')
  for(const name of files) {
    assert.match(name,/^(?:[a-z]+\d+-[0-9a-f]+\.webp|index\.html|style\.css|credits\.txt|\.nojekyll|app-\w+\.js|(?:small-)?(?:milky-way|day|night|bump_roughness_clouds)\.jpg|(?:launch|instrumental)\.mp3)$/)
    if(name.endsWith('.webp')) assert.ok(js.includes(name))
    if(/\.(webp|jpg)$/.test(name)) {
      const image=await sharp('dist/'+name).metadata()
      assert.equal(image.exif,undefined)
      assert.equal(image.xmp,undefined)
    }
  }
  const text=html+js+await readFile('dist/style.css','utf8')
  assert.doesNotMatch(text,/\b1[3-9]\d{9}\b|[\w.-]+@[\w.-]+\.\w+|mailto:|tel:|https?:\/\/|\.gif\b|\.mp4\b|\.webm\b/i)
})
