import { Sphere, Texture, Program } from 'ogl'
import { decode } from './stage.js'

// Perspective projection with an off-axis centre. 'radius' is the projected
// silhouette, so the flight camera can pull away without changing aspect.
const vertex = `
attribute vec3 position;
attribute vec2 uv;
uniform vec2 centre, scale;
uniform float yaw, tilt, shell;
varying vec3 normal, eye;
varying vec2 st;
void main() {
  vec3 p = position;
  p.xz = mat2(cos(yaw), -sin(yaw), sin(yaw), cos(yaw)) * p.xz;
  p.yz = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * p.yz;
  p.xy = mat2(.927, -.375, .375, .927) * p.xy;
  normal = p;
  st = uv;
  p *= shell;
  eye = vec3(0.,0.,4.) - p;
  gl_Position = vec4(centre * eye.z + scale * sqrt(15.) * p.xy, 0., eye.z);
}`
const surface = `
precision highp float;
varying vec3 normal, eye;
varying vec2 st;
uniform sampler2D dayMap, nightMap, relief;
uniform float drift, distanceMix;
const vec3 sun = vec3(-.865,.38,.33);
void main() {
  vec3 n = normalize(normal), v = normalize(eye);
  float rim = 1.-clamp(dot(n,v),0.,1.);
  vec3 map = texture2D(relief,st).rgb;
  float sea = 1.-smoothstep(.18,.65,map.g);
  // Local gradients perturb the surface normal, without tilting the terminator.
  vec2 slope = vec2(texture2D(relief,st+vec2(.0005,0.)).r,texture2D(relief,st+vec2(0.,.001)).r)-map.rr;
  vec3 tangent=normalize(cross(vec3(.375,.927,.001),n));
  vec3 bump = -tangent*slope.x - cross(n,tangent)*slope.y;
  vec3 terrain = normalize(n + bump * (1.-sea) * .72);
  float cosSun = dot(n,sun);
  float daylight = smoothstep(-.19,.16,cosSun);
  vec2 cloudsUV = st + vec2(drift,0.);
  float clouds = smoothstep(.13,.91,texture2D(relief,cloudsUV).b);
  float shadow = texture2D(relief,cloudsUV - vec2(.0017,.0008)).b;
  vec3 land = texture2D(dayMap,st).rgb;
  land = mix(land, land * vec3(.56,1.07,1.48) + vec3(.0,.036,.085),sea);
  vec3 light = land * (1.-.38*shadow) * (.44+.99*sqrt(max(.0,dot(terrain,sun))));
  float glint = max(0.,dot(n,normalize(v+sun)));
  light += vec3(1.,.91,.68) * sea * (.38*pow(glint,55.)+.55*pow(glint,340.));
  light = mix(light, vec3(.91,.959,1.)*(.6+.58*max(0.,cosSun)),clouds*.97);
  vec3 cities = texture2D(nightMap,st).rgb;
  vec3 night = vec3(.005,.018,.054)+cities * vec3(1.8,1.38,.84) * (1.-.65*clouds);
  night += (land*.1+clouds*.045)*vec3(.23,.46,.95);
  vec3 color = mix(night, light, daylight);
  color += vec3(.05,.32,.95)*pow(rim,2.1)*(.13+.85*daylight);
  color = mix(color,vec3(.66,.91,1.),pow(rim,5.5)*(.14+.83*daylight));
  float vapor = (1.-distanceMix)*pow(rim,1.8);
  color = mix(color, vec3(.36,.68,.99),vapor*.64*daylight);
  gl_FragColor = vec4(color,1.);
}`
const halo = `
precision highp float;
varying vec3 normal, eye;
void main() {
  vec3 n=normalize(normal);
  float mu=max(dot(n,normalize(eye)),0.);
  float lit=smoothstep(-.35,.42,dot(n,vec3(-.865,.38,.33)));
  float density=pow(clamp(mu/.31,0.,1.),6.) * (.11+.85*lit);
  vec3 blue=mix(vec3(.05,.24,1.), vec3(.36,.83,1.),density);
  gl_FragColor=vec4(blue*density,density);
}`

export async function createEarth(stage) {
  const { gl } = stage
  const small = innerWidth < 800 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096
  const names = ['day','night','bump_roughness_clouds','milky-way']
  const textures = await Promise.all(names.map(async name => {
    const path = (small && name !== 'milky-way' ? 'small-' : '') + name + '.jpg'
    const image = await decode(path)
    return new Texture(gl, { image, wrapS: gl.REPEAT, minFilter: gl.LINEAR_MIPMAP_LINEAR })
  }))
  const [day,night,map,stars] = textures
  const sphere = new Sphere(gl, { radius: 1, widthSegments: 144, heightSegments: 96 })
  const uniforms = {
    centre: { value: [0,0] }, scale: { value: [1,1] }, yaw: { value: 0 },
    tilt: { value: 0 }, shell: { value: 1 }, distanceMix:{ value:0 }, drift: { value: 0 },
    dayMap: { value: day }, nightMap: { value: night }, relief: { value: map }
  }
  const make = fragment => new Program(gl, {
    vertex, fragment, uniforms, depthTest: false, depthWrite: false, transparent: true
  })
  const land = make(surface), air = make(halo)
  return {
    sky(t, opacity) {
      const width = Math.max(stage.w * 1.3, stage.h * 2.3)
      stage.quad(stars,stage.cx + Math.sin(t*.012)*width*.05,stage.h/2,
        width,width/2,0,opacity,0xffffff,0xffffff,0,1,1,-1)
    },
    globe(x, y, radius, t, drag, pull) {
      uniforms.distanceMix.value=pull
      stage.flush()
      uniforms.centre.value = [x*2/stage.w-1, y*2/stage.h-1]
      uniforms.scale.value = [2*radius/stage.w, 2*radius/stage.h]
      uniforms.yaw.value = -3.19+t*.008+Math.max(0,t-33)*.028+drag.x
      uniforms.tilt.value = -.32+drag.y
      uniforms.drift.value = t*.00155
      for (const program of [air,land]) {
        uniforms.shell.value = program === air ? 1.052 : 1
        program.use()
        sphere.draw({ program })
      }
    },
    dispose() {
      textures.forEach(texture => gl.deleteTexture(texture.texture))
      sphere.remove()
      land.remove()
      air.remove()
    }
  }
}
