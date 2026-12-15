import { bikeStart, bikeEnd, hopSpan, ladderX, roofX } from './route.js'
import { cookTime } from './kitchen.js'

// Offsets are measured on the scene's clock, in seconds. A suspended tab,
// a dialogue or a loading stop cannot run cues ahead of the animation.
const events = [
  ['intro',0,'fall'], ['intro',1.04,'air'], ['intro',1.283,'land'], ['intro',1.767,'grass'],
  ['panda',.45,'land',1.17],
  ['school',.36,'deck',1.4], ['school',1.94,'paper'], ['school',2.4,'spring',1.35],
  ['dive',0,'air'], ['dive',.43,'splash'], ['fish',.53,'bubbles'],
  ['fish2',.62,'bubbles',.85], ['jelly',.72,'bubbles',1.15],
  ['climb',0,'splash',1.35], ['climb',.89,'deck'],
  ['tipper',.86,'brake'], ['tipper',1.58,'land',.8],
  ['mount',0,'air'], ['mount',.69,'bell'],
  ['trailer',1.95,'paper'], ['trailer',2.23,'paper',.93], ['trailer',2.51,'paper',1.12],
  ['trailer',2.56,'brake',.81], ['dismount',0,'air'], ['dismount',.72,'deck'],
  ['tv',0,'tv'], ['tv',2.16,'tv',1.21],
  ['bird',.17,'bird'], ['bird',.79,'deck',1.7], ['bird',.98,'air',1.32], ['bird',1.12,'spring'],
  ['stomp',0,'air'], ['stomp',.54,'spring',.77], ['stomp',1.13,'land']
]
const cooking=[[.27,'air'],[1.14,'wok'],[1.24,'air'],[2.19,'wok'],[2.91,'spring']]
function stride(game) {
  const x=game.x
  if(game.time<game.lock) return
  if(x>=ladderX && x<roofX) return ['rung',44,.11]
  if(x>=bikeStart && x<=bikeEnd) return ['chain',(bikeEnd-bikeStart)/16,.126]
  if(x>bikeStart-hopSpan && x<bikeEnd+hopSpan) return
  if(game.age('dive')>=0 && game.age('climb')<.9) return ['swim',445,.4]
  return [game.age('climb')>=0?'deck':'grass',200,.157]
}

export class Actions {
  time=-1
  previousCook=-Infinity
  contact=-Infinity
  steps=0
  distance=0
  constructor(emit) { this.emit=emit }
  update(game) {
    if(game.age('flight')>=0) return
    const {time,x,stamps}=game
    // Consume cue crossings even while muted or waiting for autoplay permission.
    const from=Math.max(this.time,time-.22)
    for(const [id,offset,sound,speed] of events) {
      const at=(id==='intro'?0:stamps[id])+offset
      if(at>from && at<=time) this.emit(sound,speed)
    }
    const chef=cookTime(game)
    if(x<=6550 && chef>=0 && chef<3.3) {
      // A tap on the frame restarts just the cooking, after the entrance.
      const start=Math.max(chef-.28,chef<this.previousCook?-Infinity:this.previousCook)
      for(const [at,sound] of cooking) {
        if(at>start && at<=chef) this.emit(sound)
      }
    }
    this.previousCook=chef
    if(!this.chased && this.x<bikeStart+445 && x>=bikeStart+445) {
      this.chased=true
      this.emit('bark')
    }
    const movement=stride(game)
    if(this.surface!==movement?.[0]) {
      this.surface=movement?.[0]
      this.distance=0
    }
    if(movement && this.x!=null && x!==this.x) {
      const [sound,length,minGap]=movement
      this.distance+=Math.abs(x-this.x)
      if(this.distance>=length && time-this.contact>=minGap) {
        this.emit(sound, [1,.935,1.055,.973][this.steps++%4])
        this.contact=time
        this.distance%=length
      }
    }
    this.x=x
    this.time=time
  }
}
