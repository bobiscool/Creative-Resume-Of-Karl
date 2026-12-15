import { Geometry, Program, Renderer, Texture } from 'ogl'
import { sprites, pages, files } from 'atlas'

import { exhaust } from './plume.js'

const vertex = `
attribute vec4 xyuv, tint;
uniform vec2 screen;
varying vec2 uv;
varying vec4 color;
void main() {
  gl_Position = vec4(2.0 * xyuv.xy / screen - 1.0, 0.0, 1.0);
  uv = xyuv.zw;
  color = tint;
}`

// Negative U coordinates address three analytic primitives instead of an atlas.
const fragment = `
precision highp float;
uniform sampler2D sheet;
varying vec2 uv;
varying vec4 color;
${exhaust}
void main() {
  if(uv.x < -7.) {
    gl_FragColor=plume(vec2(uv.x+9.,uv.y),color.x,color.y,color.z,color.w);
    return;
  }
  vec4 texel = vec4(1.);
  if (uv.x >= 0.) texel = texture2D(sheet, uv, -.62);
  else if(uv.x < -6.25) {
    float opacity = smoothstep(.0,.85,uv.y);
    gl_FragColor=vec4(color.rgb,1.)*(color.a*opacity);
    return;
  }
  else if (uv.x < -1.) {
    bool soft = uv.x < -4.;
    float r = length(vec2(uv.x + (soft ? 5.5 : 2.5), uv.y - .5)) * 2.;
    texel = vec4(soft ? pow(max(0.,1.-r*r), 3.) : 1. - smoothstep(.94, 1., r));
  }
  gl_FragColor = texel * vec4(color.rgb * color.a, color.a);
}`

export async function decode(url) {
  const image = new Image()
  image.src = url
  await image.decode()
  return image
}

export function gifFrame(name, seconds) {
  const { delay } = sprites[name]
  let t = seconds * 1000 % delay.reduce((sum, d) => sum + d, 0)
  for (let i = 0; i < delay.length; i++) if ((t -= delay[i]) < 0) return i
  return 0
}

// All coordinates are in logical units, with the origin at the lower left.
// Each batch uploads one buffer per attribute and draws in painter's order.
export class Stage {
  constructor(canvas) {
    this.renderer = new Renderer({ canvas, premultipliedAlpha: true, depth: false, antialias: true })
    const gl = this.gl = this.renderer.gl
    this.upcoming = new Map()
    this.sheets = new Map()
    this.pending = new Map()
    this.wanted = new Set()
    this.white = new Texture(gl, { image: new Uint8Array([255,255,255,255]), width: 1, height: 1 })
    this.program = new Program(gl, {
      vertex, fragment, transparent: true, depthTest: false, depthWrite: false, cullFace: null,
      uniforms: { screen: { value: [1,1] }, sheet: { value: this.white } }
    })
    this.xyuv = new Float32Array(6 * 4 * 1024)
    this.tint = new Float32Array(this.xyuv.length)
    this.geometry = new Geometry(gl, {
      xyuv: { size: 4, data: this.xyuv, usage: gl.DYNAMIC_DRAW },
      tint: { size: 4, data: this.tint, usage: gl.DYNAMIC_DRAW }
    })
    this.count = 0
    this.ranges = []
    this.resize()
  }

  resize() {
    const { innerWidth: width, innerHeight: height } = window
    const r = this.renderer
    r.dpr = Math.min(Math.max(devicePixelRatio,1.35), 2.5, Math.sqrt(6_000_000 / (width * height)))
    r.setSize(width, height)
    r.setViewport(this.gl.drawingBufferWidth, this.gl.drawingBufferHeight)
    this.h = 850
    this.w = this.h * width / height
    this.cx = this.w / 2
    this.program.uniforms.screen.value = [this.w, this.h]
  }

  // Request the next sheets while the current scene plays. They only occupy
  // GPU memory once prepare() admits the corresponding group.
  warm(group) {
    for (const id of pages[group]) {
      if (this.upcoming.has(id) || this.sheets.has(id) || this.pending.has(id)) continue
      const image = new Image()
      image.fetchPriority = 'low'
      image.onerror = () => this.upcoming.delete(id)
      this.upcoming.set(id, image)
      image.src = files[id]
    }
  }

  async load(id) {
    if (this.sheets.has(id)) return
    if (this.pending.has(id)) return this.pending.get(id)
    const early = this.upcoming.get(id)
    this.upcoming.delete(id)
    const decoded = early ? early.decode().then(() => early).catch(() => decode(files[id])) : decode(files[id])
    const task = decoded.then(image => {
      if (!this.wanted.has(id)) return
      const texture = new Texture(this.gl, { image, flipY: false, premultiplyAlpha: true,
        generateMipmaps: this.renderer.isWebgl2, minFilter: this.renderer.isWebgl2 ? this.gl.LINEAR_MIPMAP_LINEAR : this.gl.LINEAR })
      this.sheets.set(id, texture)
    }).finally(() => this.pending.delete(id))
    this.pending.set(id, task)
    return task
  }

  // Bound GPU usage when walking back and forth, including during quick chapter jumps.
  async prepare(groups) {
    this.wanted = new Set(groups.flatMap(group => pages[group]))
    for (const [id, sheet] of this.sheets) {
      if (this.wanted.has(id)) continue
      this.gl.deleteTexture(sheet.texture)
      this.sheets.delete(id)
    }
    await Promise.all(Array.from(this.wanted, id => this.load(id)))
  }

  flush() {
    if (!this.count) return
    const { geometry, program, count } = this
    for (const [key, array] of [['xyuv', this.xyuv], ['tint', this.tint]]) {
      geometry.attributes[key].data = array.subarray(0, count * 4)
      geometry.attributes[key].needsUpdate = true
    }
    for (const { texture, start, size } of this.ranges) {
      program.uniforms.sheet.value = texture
      program.use()
      geometry.setDrawRange(start, size)
      geometry.draw({ program })
    }
    this.count = 0
    this.ranges.length = 0
  }

  // x,y center of a quad. Signed width mirrors the artwork.
  quad(texture, x, y, w, h, angle, alpha, bottom, top, u, v, du, dv) {
    if (alpha <= 0 || !w || !h) return
    const bound = (Math.abs(w) + Math.abs(h)) / 2
    if (x < -bound || x > this.w + bound || y < -bound || y > this.h + bound) return
    if (this.count * 4 >= this.xyuv.length) this.flush()
    let range = this.ranges.at(-1)
    if (!range || (texture && range.texture !== texture)) {
      range = { texture: texture || this.white, start: this.count, size: 0 }
      this.ranges.push(range)
    }
    const cos = Math.cos(angle), sin = Math.sin(angle)
    const xy = this.xyuv, colors = this.tint
    for (const k of corners) {
      const i = this.count++ * 4
      const right = k & 1, high = k >> 1
      const a = (right - .5) * w, b = (high - .5) * h
      xy[i] = x + a * cos - b * sin
      xy[i+1] = y + a * sin + b * cos
      xy[i+2] = u + right * du
      xy[i+3] = v + (1 - high) * dv
      const c = high ? top : bottom
      colors[i] = (c >> 16) / 255
      colors[i+1] = ((c >> 8) & 255) / 255
      colors[i+2] = (c & 255) / 255
      colors[i+3] = alpha
    }
    range.size += 6
  }

  shade(height,alpha,y=0,color=0x061b32) {
    this.quad(null,this.cx,y+Math.abs(height)/2,this.w,height,0,alpha,color,color,-6.5,0,0,1)
  }

  plume(x,y,nozzle,length,time,thin,solid,gain) {
    if(gain<=0) return
    if (this.count * 4 >= this.xyuv.length) this.flush()
    const first=this.count
    this.quad(null,x,y-length/2,nozzle*(solid?4.9:6.8),length,0,gain,0,0,-9,0,1,1)
    for(let i=first;i<this.count;i++) {
      this.tint[4*i]=time
      this.tint[4*i+1]=thin
      this.tint[4*i+2]=Number(solid)
    }
  }

  rect(x, y, w, h, color, alpha = 1, top = color, angle = 0) {
    this.quad(null, x, y, w, h, angle, alpha, color, top, -.5, 0, 0, 0)
  }

  oval(x, y, w, h, color, alpha = 1, soft = false) {
    this.quad(null, x, y, w, h, 0, alpha, color, color, soft ? -6 : -3, 0, 1, 1)
  }

  image(name, x, y, w, h, angle = 0, frame = 0, alpha = 1, color = 0xffffff, reveal = 1) {
    const [id, left, top, width, height] = sprites[name].frames[frame]
    const texture = this.sheets.get(id)
    if (!texture) return
    const tw = texture.image.width, th = texture.image.height
    h ??= Math.abs(w) * height / width
    this.quad(texture, x - (1 - reveal) * w / 2, y, w * reveal, h, angle, alpha, color, color,
      (left + .5) / tw, (top + .5) / th, (width - 1) * reveal / tw, (height - 1) / th)
  }
}
const corners = [0,1,2,2,1,3]
