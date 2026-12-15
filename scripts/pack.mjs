import { kitchen } from './panda.mjs'
import { messages, projects } from '../src/route.js'
import sharp from 'sharp'
import { facade, rung, parapet, bird, wing, robot } from './roof.mjs'
import { rider, hop, climber } from './poses.mjs'
import { title, label, mailBack, mailFront, mailPaper, mailWord, plane, sheet } from './lettering.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const F = 'dataDEMO/', S = F + 'shool/', C = F + 'construction/', T = C + 'TVshow/'
import { lines } from '../src/score.js'
const png = (names, dir = '') => names.split(' ').map(n => [n, dir + n + '.png'])
const strip = (name, w, h, n, pitch = h + 1) =>
  [name, name + '.png', Array.from({ length: n }, (_, i) => [0, i * pitch, w, h])]
const gif = (name, dir = '') => [name, dir + name + '.gif']

// Entries are [sprite name, source, optional list of source rectangles, optional maximum width].
const groups = {
  start: [
    ...png('tree-1 tree-2 tree-3 mountain mountain2 mountain3 far-forest grass ground cloud cloud-2 cloud-3 ballon Tinyplane'),
    ...messages.map((text,i) => ['msg'+i, label(text, 46)]),
    ['hint',label('Scroll down mouse OR press Space key', 36)],
    ['touch',label('向上滑动，开始旅程', 42)], ['logo', title], strip('walk', 130, 185, 4), strip('fall', 140, 186, 70)
  ],
  fields: [
    ['about', 'wood board.png'], ...['CODE','DESIGN','ANIMATION','EXERCISE','PROFICIENT','FAMILIAR','BEGINNER'].map(key => [key+'Label', label(key)]),
    ...png('windomill frame bamboo chengdu', F), ...Object.entries(kitchen)
  ],
  school: [
    ...png('A B C D E F H I J K L M Q R boom scholar helmet2', S),
    ...png('jiazi knife magnify notebook pencil ruler1 ruler2 timer upan yuangui', S + 'stationary/'),
    ['campus',await readFile('art/stone.png')], ['paperPlane',plane], ['book', 'book.jpg'], ...png('book2 sea-board')
  ],
  sea: [
    ['hey',label('别摸我！')], ...png('Coral Coral1 Coral2 Croal3 Coral4 sea-surface'),
    ...png('BEGAIN FAMI PRO PHO Illu webs phy HTML CSS JAVASCRIPT PYTHON GITHUB JQ AJAX SCRAPY', F + 'fish/'),
    ...['fish', 'fish2', 'jelly'].map(n => gif(n, F + 'fish/')),
    strip('jumpinthesea', 160, 180, 20), strip('swim2', 160, 153, 40)
  ],
  shore: Array.from({ length: 60 }, (_, i) => ['exit', 'swimTOwalk/swimTOwalk_' + i + '.png', null, 168]),
  dock: [
    ...png('steel floor WOOD-FLOOR birckwall'),
    ...projects.flatMap(([name,tech],i) => [['name'+i,label(name,36)],['tech'+i,label(tech,30)]]),
    ['work',label('云朵工坊')],['revision',sheet('最终版','#439794')],
    ['revision',sheet('最终版 2','#f5b43c')],['revision',sheet('真的最终版','#ed7247')], ['play',label('PLAY')], ...png('CarBody CarTanhuang fandou luntai', C),
    ...png('bigCarBody kanfang baiduCloud person langan', C + 'BigCar/'),
    ['wheel', C + 'BigCar/luntai.png'], gif('cat0'), gif('dog'),
    ...png('tvbody tvbutton tvbutton2', T)
  ],
  bike: [['parked',rider(0,true)], ...Array.from({length:17},(_,i)=>['hop',hop(i)]),
    ...Array.from({length:24}, (_,i)=>['cyclist',rider(i)])],
  ladder: [['bird',bird],['wing',wing],['bot',robot()],['bot',robot(true)],['swat',climber(10,true)],['facade',facade],['rung',rung],['parapet',parapet], ...Array.from({length:20}, (_,i)=>['climber',climber(i)])],
  tv: [[...gif('snowshakes',T),null,240],['portrait',await readFile('art/tv-still.png')],
    ['praise',label('这小伙子不错！')],['channel',label('简历台  ·  趣味配字',30)],['newJob',label('能上天吗？')],['hr',label('面试官的最后一问')]],
  flight: [
    ['email',mailWord], ['mailBack',mailBack],['mailPaper',mailPaper],['mailFront',mailFront],strip('walktorocket', 148, 174, 20, 184), ...png('air rocket1', 'rocket/'),
    ['booster', 'rocket/rocket2.png', [[0,0,185,910],[185,0,185,910]]],
    ['clounds', 'rocket/clounds.png', null, 1980],
    ...lines.map(([, ,text],i)=>['line'+i,label(text)]),
    ...Array.from(new Set('0123456789.约千米·对流层平中间热倒计时')).map(c=>['glyph'+c,label(c,48)])
  ]
}

const detail = new Map([
  ['walk',2],['air',1.5],['booster',1.5],['rocket1',1.5],['portrait',2],['tvbody',1.4],
  ['tree-1',1.5],['tree-2',1.5],['tree-3',1.5],['mountain',2],['mountain2',2],['mountain3',2],
  ['campus',1.45],['helmet2',2],['scholar',2],['walktorocket',1.45]
])
async function unpack([name, file, rects, limit], sprites) {
  const image = sharp(Buffer.isBuffer(file) ? file : file.startsWith('<svg') ? Buffer.from(file) : 'img/' + file, { animated: true })
  const { width, height, pages, pageHeight, delay } = await image.metadata()
  const rgba = await image.ensureAlpha().raw().toBuffer()
  const sprite = sprites[name] ??= { frames: [] }
  if (pages > 1) {
    rects = delay.map((_, i) => [0, i * pageHeight, width, pageHeight])
    sprite.delay = delay
  }
  const inputs = rects ?? [[0, 0, width, height]]
  return Promise.all(inputs.map(async ([left, top, w, h]) => {
    const frame = []
    sprite.frames.push(frame)
    const src = sharp(rgba, { raw: { width, height, channels: 4 } })
      .extract({ left, top, width: w, height: h })
    if (limit && w > limit) src.resize(limit)
    // Enhance low-resolution source art once, before atlas packing. Use
    // bounded contrast on high-contrast edges. Leave soft clouds alone.
    const scale=detail.get(name)
    if(scale) src.resize(Math.round(w*scale),Math.round(h*scale),{kernel:'lanczos3'})
      .sharpen({sigma:.72, m1:.35, m2:.83, x1:2, y2:5, y3:6})
    const { data, info } = await src.raw().toBuffer({ resolveWithObject: true })
    return { frame, input: data, raw: { width: info.width, height: info.height, channels: 4 } }
  }))
}

export async function pack(dir) {
  const sprites = {}, pages = {}, files = {}
  for (const [group, entries] of Object.entries(groups)) {
    const frames = []
    for (const entry of entries) frames.push(...await unpack(entry, sprites))
    frames.sort((a, b) => b.raw.height - a.raw.height)
    // Small gutters prevent bleeding when an individual sprite is minified.
    const size = 2048, pad = 4
    let page = 0, x = pad, y = pad, bottom = pad, images = []
    async function save() {
      const id = group + page
      const data = await sharp({ create: {
        width: Math.max(...images.map(i => i.left + i.raw.width)) + pad,
        height: bottom, channels: 4, background: '#00000000'
      } }).composite(images).webp({ quality: 96, alphaQuality: 100, effort: 4,
        nearLossless: ['ladder','flight','start','bike','tv'].includes(group) }).toBuffer()
      const hash = createHash('sha256').update(data).digest('hex').slice(0, 10)
      files[id] = id + '-' + hash + '.webp'
      await writeFile(dir + '/' + files[id], data)
      pages[group] ??= []
      pages[group].push(id)
      page++
      images = []
      x = y = bottom = pad
    }
    for (const { frame, raw, input } of frames) {
      if (x + raw.width + pad > size) { x = pad; y = bottom }
      if (y + raw.height + pad > size) await save()
      images.push({ input, raw, left: x, top: y })
      frame.push(group + page, x, y, raw.width, raw.height)
      bottom = Math.max(bottom, y + raw.height + pad)
      x += raw.width + 2 * pad
    }
    if (images.length) await save()
  }
  return { sprites, pages, files }
}
