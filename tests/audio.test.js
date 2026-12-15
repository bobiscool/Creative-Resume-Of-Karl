import test from 'node:test'
import assert from 'node:assert/strict'
import { Journey, bikeStart } from '../src/route.js'
import { Actions } from '../src/actions.js'
import { renderSound, Foley } from '../src/foley.js'
import { Music } from '../src/music.js'
import { cue } from '../src/score.js'

function scene() {
  const game=new Journey(), hits=[]
  const actions=new Actions(name=>hits.push([name,game.time]))
  function step(dt=1/60,dx=0) {
    game.move(dx)
    game.tick(dt)
    actions.update(game)
  }
  return {game,hits,step}
}
test('Travel sounds match the route and isolated cues fire once',()=>{
  const {game:g,hits,step}=scene()
  const times=id=>hits.filter(([name])=>name===id).map(([,t])=>t)
  for(let i=0;i<3500;i++) step(1/60,980/60)
  assert.equal(times('bell').length,1)
  assert.equal(times('bark').length,1)
  assert.equal(times('splash').length,2)
  assert.equal(times('wok').length,2)
  assert.ok(g.age('flight')>0)
  for(const name of ['grass','deck','swim','chain','rung']) {
    const at=times(name)
    assert.ok(at.length>4)
    assert.ok(at.slice(1).every((time,i)=>time-at[i]>.1))
  }
  for(const name of new Set(['hatch','mail',...hits.map(([key])=>key)])) {
    const data=renderSound(name)
    assert.equal(Math.abs(data[0]),0)
    assert.equal(Math.abs(data.at(-1)),0)
    const peak=Math.max(...data.map(Math.abs))
    assert.ok(peak>.05 && peak<.77,name)
  }
})
test('A repeat tap only replays the wok, resting and reversing do not restart the chase',()=>{
  const {game:g,hits,step}=scene()
  for(let i=0;g.age('panda')<0 && i<1200;i++) step(1/60,40)
  for(let i=0;i<240;i++) step()
  const index=hits.length
  g.stamps.cook=g.time
  for(let i=0;i<300;i++) step()
  assert.deepEqual(hits.slice(index).map(([name])=>name),['wok','air','wok','spring'])
  for(let i=0;g.x<bikeStart+535 && i<3000;i++) step(1/60,25)
  for(let i=0;i<18;i++) step(1/60,-30)
  for(let i=0;i<28;i++) step(1/60,30)
  for(let i=0;i<60;i++) step()
  const n=hits.length
  for(let i=0;i<180;i++) step()
  assert.equal(hits.length,n)
  assert.equal(hits.filter(([key])=>key==='bark').length,1)
})
test('Late frames skip expired effects, including the start of the flight',()=>{
  const {game:g,hits,step}=scene()
  g.stamps.flight=0
  step(66)
  assert.deepEqual(hits,[])
  const m=Object.create(Music.prototype)
  m.age=66
  m.playing=true
  m.foley={play(name){hits.push(name)}}
  for(let i=0;i<1800;i++) m.follow(1/60)
  assert.deepEqual(hits,['hatch','mail'])
})
test('Sounds share the music output, cache samples, and do not queue while muted or blocked',()=>{
  const out={},voices=[]
  const ctx={
    createBuffer(ch,n,rate){return {samples:new Float32Array(n),getChannelData(){return this.samples}}},
    createBufferSource(){return {playbackRate:{},connect(node){assert.equal(node,out)},start(){voices.push(this)}}}
  }
  const m=Object.create(Music.prototype)
  m.foley=new Foley(ctx,out)
  m.playing=false
  m.effect('swim')
  m.playing=true
  m.effect('deck')
  m.muted=true
  m.effect('bell')
  m.muted=false
  m.effect('deck',.95)
  assert.equal(voices.length,2)
  assert.equal(voices[0].buffer,voices[1].buffer)
  assert.equal(voices[1].playbackRate.value,.95)
})

test('Flight sounds stay on the music clock across mute and frame drops',()=>{
  const m=Object.create(Music.prototype)
  const scheduled=[]
  m.context={currentTime:50,state:'running',createBufferSource:()=>({connect(){},start(){}})}
  m.bed={gain:{cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}}}
  m.foley={play(name,speed,t){scheduled.push([name,t])}}
  m.playing=true
  m.recording={}
  m.first=0
  m.age=0
  m.muted=true
  m.follow(0)
  m.context.currentTime=120
  m.muted=false
  m.follow(.05)
  assert.deepEqual(scheduled,[['hatch',m.zero+.77],['hatch',m.zero+cue.boosters],
    ['hatch',m.zero+cue.tank],['mail',m.zero+cue.email]])
})
