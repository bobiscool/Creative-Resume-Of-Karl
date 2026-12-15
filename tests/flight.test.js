import test from 'node:test'
import assert from 'node:assert/strict'
import { cue, altitude, layer, beat, beatStrength, lines, lineAt } from '../src/score.js'
import { camera, orbit } from '../src/orbit.js'
import { Music } from '../src/music.js'
import { Journey, bikeStart, bikeEnd, hopSpan, birdAt } from '../src/route.js'

test('The two long atmospheric passages follow the music and the shuttle sequence',()=>{
  let previous=0, lastLayer='对流层', start=cue.lift
  for(let i=0;i<=10100;i++) {
    const t=i/100, h=altitude(t)
    assert.ok(h>=previous)
    previous=h
    if(layer(h)!==lastLayer) {
      if(lastLayer!=='对流层') assert.ok(Math.abs(t-start-32*beat)<3)
      start=t
      lastLayer=layer(h)
    }
  }
  assert.equal(altitude(cue.boosters),45)
  assert.equal(altitude(cue.tank),113)
  assert.equal(altitude(cue.orbit),360)
  assert.ok(cue.cutoff<cue.tank && cue.tank<cue.orbit)
  for(const t of [cue.clouds,cue.boosters,cue.high,cue.horizon,cue.curve,cue.orbit,cue.email]) {
    assert.ok(beatStrength(t)>.999)
  }
  lines.forEach(([a,b],i)=>{
    assert.ok(a<b && b<=(lines[i+1]?.[0]??cue.email))
    assert.equal(lineAt(a),i)
    assert.equal(lineAt((a+b)/2),i)
  })
})
test('The horizon and the departing ship stay continuous at orbit insertion',()=>{
  for(const width of [340,393,850,1440,2400]) {
    let prev=camera(width,36)
    for(let t=36;t<92;t+=.05){
      const frame=camera(width,t)
      assert.ok(frame.radius<=prev.radius+1e-6)
      assert.ok(frame.radius+frame.y>=prev.radius+prev.y-1e-6)
      prev=frame
    }
    assert.ok(Math.abs(prev.y-480)<1e-6)
    let front=false, behind=false
    for(let t=cue.orbit;t<cue.orbit+48*beat+1;t+=.03) {
      const ship=orbit(width,t)
      assert.ok(ship.x-435*ship.scale>0 && ship.x+435*ship.scale<width)
      if(Math.hypot(ship.x-width/2,ship.y-480)<prev.radius) {
        if(ship.behind) behind=true
        else front=true
      }
    }
    assert.ok(front && behind)
  }
})
test('The audio clock catches up after a dropped frame, freezes on suspend, and never rewinds',()=>{
  const m=Object.create(Music.prototype)
  m.context={currentTime:25,state:'running',outputLatency:.02}
  m.zero=3
  m.age=1
  assert.equal(m.follow(.016),21.98)
  m.context.state='suspended'
  assert.equal(m.follow(.1),21.98)
  m.context.state='running'
  m.context.currentTime=24.98
  assert.equal(m.follow(.016),21.98)
  m.context.currentTime=110
  assert.equal(m.follow(.016),106.98)
})
test('A late audio unlock starts at the current flight position',()=>{
  const m=Object.create(Music.prototype)
  let started
  m.context={currentTime:10,state:'running',createBufferSource:()=>({
    connect(){}, start(t,offset){started=[t,offset]}
  })}
  const effects=[]
  m.foley={play(name,speed,time){effects.push([name,time])}}
  m.age=28
  m.bed={gain:{cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}}}
  m.playing=true
  m.recording={}
  assert.equal(m.follow(.016),28)
  assert.deepEqual(effects,[['hatch',m.zero+cue.boosters],['hatch',m.zero+cue.tank],['mail',m.zero+cue.email]])
  assert.equal(started[1],28)
  assert.ok(Math.abs(started[0]-10.018)<1e-6)
})
test('Cyclist mounts and dismounts a stationary bike and the bird pauses the climb once',()=>{
  const g=new Journey()
  const stops=[]
  for(let i=0;i<8000 && g.x<=birdAt;i++){
    g.move(800)
    g.tick(1/60)
    for(const [key,x] of [['mount',bikeStart-hopSpan],['dismount',bikeEnd],['bird',birdAt]]) {
      if(g.age(key)===0) {assert.equal(g.x,x);stops.push(key)}
    }
  }
  assert.deepEqual(stops,['mount','dismount','bird'])
  assert.ok(g.x>birdAt)
})
