import { beat } from './score.js'

// Short mono sounds. Render each timbre once, then vary the speed of repeated
// contacts. No network requests, running oscillators or timers between actions.
const rate=24000
export function renderSound(name) {
  const layers=[]
  let seed=1949
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function layer(at,length,gain,attack,decay,wave) {
    layers.push({at,length,gain,attack,decay,wave})
  }
  function tone(at,length,hz,end,gain,attack=.003,decay=5) {
    let phase=0
    layer(at,length,gain,attack,decay,t=>{
      phase+=2*Math.PI/rate*(end+(hz-end)*(1-t)**3)
      return Math.sin(phase)
    })
  }
  // Band-limited noise for cloth, water, air and the initial strike of a bell.
  function noise(at,length,lo,hi,gain,attack=.003,decay=4) {
    const pole=f=>1-Math.exp(-2*Math.PI*f/rate)
    const low=pole(lo), high=pole(hi)
    let a=0,b=0
    layer(at,length,gain,attack,decay,()=>{
      const n=random()*2-1
      a+=low*(n-a)
      b+=high*(n-b)
      return b-a
    })
  }
  function strike(at,f,gain,length) {
    noise(at,.036,600,6800,gain)
    for(const [ratio,amp] of [[1,1],[1.008,.34],[2.71,.23],[4.08,.11]]) {
      tone(at,length/Math.sqrt(ratio),f*ratio,f*ratio,gain*amp)
    }
  }
  function drop(at,f,gain) {
    tone(at,.1,f,f*1.85,gain,.004,4)
    tone(at,.052,f*2,f*3.7,gain*.22)
  }
  switch(name) {
    case 'grass':
    case 'deck':
    case 'land': {
      const heavy=name==='land', wood=name==='deck'
      tone(0,heavy?.19:.092,wood?234:162,wood?108:67,heavy?.32:.16)
      noise(0,.078,110,wood?2680:1250,heavy?.61:.35)
      noise(.016,heavy?.19:.115,810,4700,wood?.08:.165,.017)
      if(wood) tone(.019,.067,510,381,.054)
      break
    }
    case 'fall':
      // A soft rush as the character enters, gathering speed before touchdown.
      noise(0,.43,170,1800,.22,.066,2.6)
      noise(.04,1.2,75,790,.38,.84,5)
      noise(.31,.88,510,3100,.115,.62,5)
      break
    case 'air':
      noise(0,.28,130,1700,.46,.115,1.5)
      noise(.042,.19,950,4600,.14,.078,2)
      break
    case 'wok':
      strike(0,595,.095,.26)
      noise(0,.52,2300,9400,.19,.018,2.6)
      for(let i=0;i<36;i++) noise(.34*random(),.016,770,8200,.09+random()*.14)
      break
    case 'spring':
      tone(0,.19,215,875,.19,.01,3)
      tone(.012,.23,431,1750,.063,.01,4)
      break
    case 'paper':
      for(let i=0;i<3;i++) noise(i*.054,.091,650,7200,.17,.014,3)
      break
    case 'splash':
      tone(0,.2,195,54,.28)
      noise(0,.43,60,1150,.86,.025)
      noise(.04,.63,500,6700,.39,.082,3.2)
      for(let i=0;i<42;i++) drop(.08+random()*.52,275+random()*1350,.022+random()*.042)
      break
    case 'swim':
      noise(0,.38,100,640,.65,.09,2.5)
      noise(.04,.22,400,2000,.19,.048)
      drop(.124,318,.092)
      drop(.17,510,.061)
      break
    case 'bubbles':
      for(let i=0;i<4;i++) drop(i*.081,342*1.3**i,.15-i*.017)
      break
    case 'brake':
      noise(0,.39,560,6100,.235,.035,2.8)
      tone(.06,.25,638,381,.051,.065,3)
      break
    case 'bell':
      strike(0,1397,.126,.78)
      strike(.117,1568,.102,.83)
      break
    case 'chain':
      for(const at of [0,.043,.082]) {
        noise(at,.022,1600,7200,.15)
        tone(at,.025,2100,1160,.055)
      }
      break
    case 'bark':
      for(const at of [0,.235]) {
        const f=at?310:380
        noise(at,.13,415,2740,.39,.024,3)
        for(let i=1;i<=7;i++) {
          tone(at,.15,f*i,f*.57*i,[0,.103,.14,.09,.046,.03,.023,.015][i],.023,3.5)
        }
      }
      break
    case 'tv':
      noise(0,.031,140,4100,.42)
      tone(.004,.073,315,134,.19)
      noise(.02,.185,890,8600,.094,.013,2)
      break
    case 'rung':
      tone(0,.1,235,132,.125)
      strike(0,765,.073,.134)
      break
    case 'bird':
      tone(0,.112,1530,2520,.088,.012,2)
      tone(.135,.155,2750,1570,.071,.016,2)
      break
    case 'hatch':
      noise(0,.25,200,3200,.29,.026)
      tone(.032,.175,166,60,.29)
      strike(.062,375,.096,.19)
      break
    case 'mail':
      for(const [i,f] of [698.46,830.61,1108.73].entries()) strike(i*beat/4,f,.109,1.26)
      break
    default: throw Error('Unknown effect '+name)
  }
  const length=Math.max(...layers.map(l=>l.at+l.length))
  const samples=new Float32Array(Math.ceil(length*rate))
  for(const {at,length,gain,attack,decay,wave} of layers) {
    const start=Math.floor(at*rate), size=Math.floor(length*rate)
    for(let i=0;i<size;i++) {
      const t=i/size
      const fade=Math.min(1,i/(attack*rate),(size-1-i)/(.008*rate))
      samples[start+i]+=wave(t)*gain*fade*Math.exp(-decay*Math.max(0,t-attack/length))
    }
  }
  return samples
}

export class Foley {
  constructor(context,output) {
    this.context=context
    this.output=output
    this.cache=new Map()
  }
  play(name,speed=1,when=0) {
    const c=this.context
    if(!this.cache.has(name)) {
      const samples=renderSound(name)
      const sound=c.createBuffer(1,samples.length,rate)
      sound.getChannelData(0).set(samples)
      this.cache.set(name,sound)
    }
    const source=c.createBufferSource()
    source.buffer=this.cache.get(name)
    source.playbackRate.value=speed
    source.connect(this.output)
    source.start(when)
  }
}
