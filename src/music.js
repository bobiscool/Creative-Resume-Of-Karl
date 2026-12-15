import { Foley } from './foley.js'
import { beat, cue } from './score.js'

// These effects use the same sample clock as the countdown. Waiting for the
// corresponding video frame before playing them would add output latency twice.
const flightSounds=[
  [.77,'hatch'], [cue.boosters,'hatch',.79], [cue.tank,'hatch',.91], [cue.email,'mail']
]

// One persistent instrumental bed. The countdown only plays once, over it.
// Keep the clock alive at zero gain when muted, so toggling cannot seek.
export class Music {
  constructor(button) {
    this.button=button
    this.age=0
    this.muted=false
    this.playing=false
    button.onclick=()=>{
      this.muted=this.playing && !this.muted
      this.unlock()
      if(!this.muted && this.failed && this.context) this.load()
      this.level()
      button.blur()
    }
    this.update()
  }
  update() {
    this.playing=this.context?.state==='running'
    const on=this.playing && !this.muted
    this.button.setAttribute('aria-pressed',String(on))
    this.button.title=this.button.ariaLabel=on?'静音音乐与音效':'开启音乐与音效'
    this.button.querySelector('span').textContent=this.failed?(this.muted?'重试音乐':'音乐加载失败'):
      !this.playing && !this.muted?'点击开启声音':''
  }
  level() {
    if(this.volume) this.volume.gain.setTargetAtTime(this.muted?0:.54,this.context.currentTime,.026)
    this.update()
  }
  effect(name,speed) {
    if(this.playing && !this.muted) this.foley.play(name,speed)
  }
  unlock() {
    if(document.hidden) return
    try {
      if(!this.context) {
        const c=this.context=new AudioContext({latencyHint:'interactive'})
        this.volume=c.createGain()
        this.volume.gain.value=this.muted?0:.54
        this.volume.connect(c.destination)
        this.foley=new Foley(c,this.volume)
        c.onstatechange=()=>this.update()
        this.load()
      }
      this.update()
      // Autoplay can leave resume() pending until a real user gesture.
      // Never await it here or block the first frame or subsequent attempts.
      if(!this.playing) this.context.resume().catch(()=>this.update())
    } catch { this.failed=true; this.update() }
  }
  async buffer(name) {
    const r=await fetch(name+'.mp3')
    if(!r.ok) throw Error('Music '+r.status)
    return this.context.decodeAudioData(await r.arrayBuffer())
  }
  async load() {
    this.failed=false
    const c=this.context
    try {
      if(!this.bed) {
        const source=c.createBufferSource()
        source.buffer=await this.buffer('instrumental')
        source.loop=true
        source.loopEnd=64*beat
        const gain=this.bed=c.createGain()
        gain.gain.value=0
        gain.gain.linearRampToValueAtTime(.48,c.currentTime+.55)
        source.connect(gain).connect(this.volume)
        this.first=c.currentTime
        source.start(this.first)
        this.update()
      }
      this.recording=await this.buffer('launch')
    } catch { this.failed=true; this.update() }
  }
  visibility() {
    if(document.hidden) this.context?.suspend().catch(()=>{})
    else this.unlock()
  }
  // getOutputTimestamp accounts for output latency, especially on headphones.
  audible() {
    const c=this.context
    const stamp=c.getOutputTimestamp?.()
    if(stamp?.contextTime>0) return Math.min(c.currentTime,
      stamp.contextTime+Math.max(0,performance.now()-stamp.performanceTime)/1000)
    return c.currentTime-(c.outputLatency||0)-(c.baseLatency||0)
  }
  start() {
    const c=this.context
    const musicBeat=this.first+.157-cue.high
    // Quantise the start to the bed. For a late permission grant, join at
    // the current picture instead of replaying the beginning.
    this.zero=this.age===0 ? musicBeat+Math.ceil((c.currentTime+.04-musicBeat)/beat)*beat :
      c.currentTime+.018-this.age
    const source=c.createBufferSource()
    source.buffer=this.recording
    source.connect(this.volume)
    source.start(this.zero+this.age,this.age)
    for(const [t,name,speed] of flightSounds) {
      if(t>this.age) this.foley.play(name,speed,this.zero+t)
    }
    const gain=this.bed.gain
    gain.cancelScheduledValues(c.currentTime)
    gain.setValueAtTime(gain.value,c.currentTime)
    for(const [t,v] of [[.8,.24],[26,.24],[33,0],[82,0],[87,.17],[90.4,.46]]) {
      if(t>this.age) gain.linearRampToValueAtTime(v,this.zero+t)
    }
  }
  follow(dt) {
    if(this.zero===undefined) {
      if(this.playing && this.recording && this.age<89) this.start()
      else {
        // If the recording has not loaded, the picture is still advancing.
        // Consume cues here, so a later unlock only schedules future sounds.
        const next=this.age+dt
        for(const [t,name,speed] of flightSounds) {
          if(t>this.age && t<=next) this.effect(name,speed)
        }
        this.age=next
        return next
      }
    }
    if(this.context.state==='running') this.age=Math.max(this.age,this.audible()-this.zero)
    return this.age
  }
}
