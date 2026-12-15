import test from 'node:test'
import assert from 'node:assert/strict'
import { Journey, cues, ladderX, roofX, launchAt, groupsAt } from '../src/route.js'
import { landing, separation } from '../scripts/motion.mjs'

function until(game, test, delta=50) {
  for (let n=0;n<12000;n++) {
    if(test(game)) return
    game.move(delta)
    game.tick(1/60)
  }
  assert.fail('Journey stuck at '+game.x)
}

test('Forward travel visits each scene, including when given bursts of scroll input',()=>{
  for(const distance of [5,50,1200]) {
    const g=new Journey()
    until(g, g=>g.age('flight')>=82,distance)
    assert.deepEqual(Object.keys(g.stamps),cues.map(c=>c[1]))
    assert.equal(g.x,launchAt)
    assert.ok(g.stamps.flight-g.stamps.tv>7)
    assert.equal(g.message.id,7)
  }
})
test('The two shoreline transitions are automatic and lock retreat to the new shore',()=>{
  const g=new Journey()
  for (const name of ['dive','climb']) {
    until(g,g=>g.age(name)>=0)
    const target=g.floor
    for(let i=0;i<150;i++) { g.move(-80); g.tick(1/60) }
    assert.equal(g.x,target)
  }
})
test('The ladder is reversible and releases the camera at roof level',()=>{
  const g=new Journey()
  until(g,g=>g.x>ladderX+520)
  until(g,g=>g.x<ladderX,-50)
  until(g,g=>g.x>roofX)
  assert.ok(groupsAt(g.x).includes('flight'))
  assert.ok(!groupsAt(g.x).includes('dock'))
})
test('p2 samples settle on the floor and carry spent stages below the camera',()=>{
  assert.ok(Math.abs(landing.at(-1)[1])<.05)
  assert.equal(separation[0][1],0)
  assert.ok(separation.at(-1)[1]<-10)
})
