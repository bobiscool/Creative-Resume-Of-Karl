import { Foley } from './foley.js'
import { beat, cue, phrase } from './score.js'

// These effects use the same sample clock as the countdown. Waiting for the
// corresponding video frame before playing them would add output latency twice.
const flightSounds=[
  [.77,'hatch'], [cue.boosters,'hatch',.79], [cue.tank,'hatch',.91], [cue.email,'mail']
]

// The launch recording has the original countdown. Bring in the instrumental
// at liftoff, fade it under the recorded score, then return for the orbit.
const mix=[[cue.lift,0],[cue.lift+.65,.24],[26,.24],[33,0],[82,0],[87,.17],[90.4,.46]]

// Keep the clock alive at zero gain when muted, so toggling cannot seek.
export class Music {
  constructor(button) {
    this.button=button
    this.age=0
    this.muted=false
    this.focused=true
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
    // The control reflects the user's preference, even if audio is waiting
    // for the browser's first gesture permission.
    const waiting=!this.playing && !this.muted
    this.button.setAttribute('aria-pressed',String(!this.muted))
    this.button.title=this.button.ariaLabel=waiting?'点击播放声音':this.muted?'开启声音':'静音'
    this.button.querySelector('span').textContent=this.failed?(this.muted?'重试音乐':'音乐加载失败'):
      waiting?'轻触画面或按空格':''
  }
  // A second window can stay visible while another copy is being played.
  // Fade the outgoing window without changing the user's mute preference.
  focus(active) {
    this.focused=active
    this.level()
  }
  get outputLevel() {
    return this.focused && !this.muted ? .54 : 0
  }
  level() {
    if(this.volume) this.volume.gain.setTargetAtTime(this.outputLevel,this.context.currentTime,.026)
    this.update()
  }
  effect(name,speed) {
    if(this.playing && this.outputLevel>0) this.foley.play(name,speed)
  }
  unlock() {
    if(document.hidden) return
    try {
      if(!this.context) {
        const c=this.context=new AudioContext({latencyHint:'interactive'})
        this.volume=c.createGain()
        this.volume.gain.value=this.outputLevel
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
    // Decoding is silent. Ground scenes only use the action effects.
    await Promise.all([['launch','recording'],['instrumental','instrumental']].map(async ([file,key])=>{
      if(this[key]) return
      try {
        this[key]=await this.buffer(file)
        if(this.zero!==undefined) this.scheduleTracks()
      } catch { this.failed=true; this.update() }
    }))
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
    // The flight clock starts on boarding, independent of time spent on foot.
    this.zero=this.context.currentTime+(this.age===0 ? .04 : .018)-this.age
    for(const [t,name,speed] of flightSounds) {
      if(t>this.age) this.foley.play(name,speed,this.zero+t)
    }
    this.scheduleTracks()
  }
  scheduleTracks() {
    const c=this.context
    // On a late unlock or download, join the picture without replaying cues.
    const when=Math.max(this.zero,c.currentTime+.018)
    const elapsed=when-this.zero
    if(this.recording && !this.launch && elapsed<89) {
      const source=this.launch=c.createBufferSource()
      source.buffer=this.recording
      source.connect(this.volume)
      source.start(when,elapsed)
    }
    if(!this.instrumental || this.bed) return
    const source=this.bed=c.createBufferSource()
    source.buffer=this.instrumental
    source.loop=true
    source.loopEnd=64*beat
    const level=c.createGain()
    source.connect(level).connect(this.volume)
    const from=Math.max(cue.lift,elapsed)
    const gain=level.gain
    gain.value=0
    // Restore the correct point on the mix envelope even on a late join.
    let [prev,value]=mix[0]
    for(const [t,v] of mix.slice(1)) {
      if(t>from) {
        if(prev<=from) gain.setValueAtTime(value+(v-value)*(from-prev)/(t-prev),this.zero+from)
        gain.linearRampToValueAtTime(v,this.zero+t)
      }
      prev=t
      value=v
    }
    if(from>=prev) gain.setValueAtTime(value,this.zero+from)
    // Match the loop's first accent at 157 ms to the score's 16-beat phrases.
    const offset=(from+.157+2*phrase-cue.high)%source.loopEnd
    source.start(this.zero+from,offset)
  }
  follow(dt) {
    if(this.zero===undefined) {
      if(this.playing && this.context) this.start()
      else {
        // If autoplay is blocked, the picture is still advancing.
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
