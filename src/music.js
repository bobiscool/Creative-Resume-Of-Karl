import { beat, cue } from './score.js'

// One persistent instrumental bed. The countdown only plays once, over it.
// Keep the clock alive at zero gain when muted, so toggling cannot seek.
export class Music {
  constructor(button) {
    this.button=button
    this.age=0
    this.muted=false
    this.playing=false
    button.onclick=()=>{
      if(this.failed) {
        this.failed=false
        if(this.context) this.load()
      } else if(this.playing) this.muted=!this.muted
      this.unlock()
      this.level()
      button.blur()
    }
    this.update()
  }
  update() {
    const on=this.playing && !this.muted
    this.button.setAttribute('aria-pressed',String(on))
    this.button.title=this.button.ariaLabel=this.failed?'重新加载音乐':on?'静音':'开启音乐'
    this.button.querySelector('span').textContent=this.failed?'重试音乐':this.playing?'':'开启音乐'
  }
  level() {
    if(this.volume) this.volume.gain.setTargetAtTime(this.muted?0:.54,this.context.currentTime,.026)
    this.update()
  }
  unlock() {
    if(this.failed || document.hidden) return
    try {
      if(!this.context) {
        const c=this.context=new AudioContext({latencyHint:'interactive'})
        this.volume=c.createGain()
        this.volume.connect(c.destination)
        this.level()
        c.onstatechange=()=>{
          this.playing=c.state==='running' && !!this.bed
          this.update()
        }
        this.load()
      }
      if(this.context.state!=='running') this.context.resume().catch(()=>this.update())
    } catch { this.failed=true; this.update() }
  }
  async buffer(name) {
    const r=await fetch(name+'.mp3')
    if(!r.ok) throw Error('Music '+r.status)
    return this.context.decodeAudioData(await r.arrayBuffer())
  }
  async load() {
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
        this.playing=c.state==='running'
        this.update()
      }
      this.recording=await this.buffer('launch')
    } catch { this.failed=true; this.update() }
  }
  visibility() {
    if(!this.context) return
    if(document.hidden) this.context.suspend().catch(()=>{})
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
        this.age+=dt
        return this.age
      }
    }
    if(this.context.state==='running') this.age=Math.max(this.age,this.audible()-this.zero)
    return this.age
  }
}
