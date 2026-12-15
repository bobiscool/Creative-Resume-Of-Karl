import { mix } from './route.js'

// Seconds in the recording. Countdown calls are not metronomic.
// Later the backing motif repeats every sixteen beats at 95 BPM.
export const beat = 60/95
export const phrase = 16*beat
const downbeat=30.012
export const countIn = [.16,.93,1.86,2.63,3.51,4.51,5.49,6.36,7.58,8.67]
export const cue = {
  ignition:7.58, lift:9.73, clouds:downbeat-phrase, high:downbeat,
  boosters:downbeat+phrase, horizon:downbeat+2*phrase, curve:downbeat+3*phrase,
  cutoff:69.39, tank:70.757, orbit:downbeat+5.5*phrase, email:downbeat+6*phrase
}

// Time-compressed ascent. The upper two intervals are two phrases each.
// The orbiter's external tank carries propellant, it has no separate engine.
const heights = [[cue.lift,0],[12.22,.3],[15.05,3],[18.3,9],[cue.clouds,12],
  [cue.high,27],[cue.boosters,45],[42.88,50],[cue.horizon,63],[cue.curve,85],
  [66.242,100],[cue.cutoff,112],[cue.tank,113],[74.51,163],[81.677,320],[cue.orbit,360]]
export function altitude(t) {
  if(t<=cue.lift) return 0
  for(let i=1;i<heights.length;i++) {
    const [a,lo]=heights[i-1], [b,hi]=heights[i]
    if(t<b) return mix(lo,hi,(t-a)/(b-a))
  }
  return heights.at(-1)[1]
}
export const layer = h => h<12?'对流层':h<50?'平流层':h<85?'中间层':'热层'

export const lines = [
  [cue.ignition,9.59,'主发动机点火'],
  [cue.lift,14.55,'一级飞行，双助推器点火。升空！'],
  [15.05,19.36,'楼顶的风，已经追不上我们了。'],
  [cue.clouds,25.25,'穿过云海，阳光落在机翼上。'],
  [cue.high,35.66,'窗外的蓝，又深了一层。'],
  [cue.boosters,42.82,'一级结束，双助推器分离。'],
  [42.88,48.13,'二级飞行，主发动机继续推进。'],
  [cue.horizon,55.85,'天边，慢慢弯成了一道弧。'],
  [cue.curve,64.52,'蓝色渐薄，星光渐亮。'],
  [66.242,69.08,'越过卡门线，回头看看。'],
  [cue.cutoff,70.71,'主发动机关机'],
  [cue.tank,75.08,'外储箱分离，航天飞机独自前行。'],
  [78.867,83.23,'刚才走过的路，都在这颗星球上。'],
  [cue.orbit,89.78,'进入轨道。下次见，成都。']
]
export const lineAt = t=>lines.findIndex(([a,b])=>t>=a && t<b)
export function heightText(t) {
  const h=altitude(t)
  const value=h<1?h.toFixed(1):String(Math.floor(h))
  return '约 '+value+' 千米   ·   '+layer(h)
}
export function beatStrength(t) {
  const phase=((t-downbeat)/beat%1+1)%1
  return Math.exp(-9*Math.min(phase,1-phase))
}
