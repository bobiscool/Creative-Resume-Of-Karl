import { bicycle, tower, envelope, encounter } from './detour.js'
import { landing } from 'atlas'
import { grass, landscape, fields, campus, extras } from './land.js'
import { dock, ocean } from './coast.js'
import { clamp, ease, bounce, messages, bikeStart, bikeEnd, hopSpan, ladderX, ladderHeight, roofX } from './route.js'
import { rocket, sky, elevation, atmosphere, mist, subtitles } from './flight.js'
import { cue } from './score.js'

function player(s,game,k) {
  const t=game.time, cx=s.cx
  const flight=game.age('flight'), dive=game.age('dive'), climb=game.age('climb')
  const size=Math.min(1,.54+s.w/1700)
  const above=game.x-ladderX
  if(above>0 && above<ladderHeight) {
    const phase=(above/44)%2
    const height=170+Math.sin(above/ladderHeight*Math.PI)*183
    const bird=game.age('bird')
    if(bird<.89 || bird>=1.54) s.image('climber',cx,height+76,130,260,0,Math.floor(phase*10))
    encounter(s,cx,height+76,bird)
    return
  }
  if(game.x>bikeStart-hopSpan && game.x<bikeEnd+hopSpan) return
  const hit=game.age('stomp')
  const jump=hit<0?0:hit<.55?104*ease(0,.55,hit)+Math.sin(hit/.55*Math.PI)*105:
      104*(1-ease(.55,1.14,hit))+Math.sin(clamp((hit-.55)/.59)*Math.PI)*102
  const foot=161+jump
  if(flight>=0) {
    const jump=clamp(flight/.8)
    if (jump<1) s.image('walktorocket',cx+372*k*jump,foot+95+Math.sin(jump*Math.PI)*118+jump*248,
      148*size,174*size,0,Math.floor(jump*20),1-ease(.81,1,jump))
    return
  }
  if(t<2) {
    const drop=landing[Math.min(116,Math.floor(t*60))][1]*76
    s.oval(cx,foot+7,90*size,12,0x22361a,.2*clamp(1-drop/720))
    s.image('fall',cx,foot+93*size+drop,140*size,186*size,0,Math.min(69,Math.floor(t*35)))
    return
  }
  if (dive>=0 && climb<.9) {
    const diveFrame=Math.min(19,Math.floor(dive*33))
    if (climb>=0) {
      s.image('exit',cx,foot+96*size+Math.sin(climb*3.49)*104,166*size,185*size,0,Math.floor(climb*66))
    } else if(dive<.6) {
      s.image('jumpinthesea',cx,foot+92*size+Math.sin(dive*5.23)*93,160*size,180*size,0,diveFrame)
    } else {
      const yy=foot+86*size+88*game.float+11*Math.sin(t*3)
      s.image('swim2',cx,yy,160*size,153*size,0,Math.floor(t*20)%40)
      for(let i=0;i<7;i++) {
        const p=(t*.51+i/7)%1, r=5+i*2
        const x=cx+54*size+Math.sin(t*3+i)*9
        s.oval(x,yy+43+220*p,r,r,0xcbf9ff,1-p)
        s.oval(x,yy+43+220*p,r*.77,r*.77,0x47bbdf,1-p)
      }
    }
    if(dive<.65) s.image('helmet2',cx-123*dive,foot+195+900*dive,105*size,undefined,dive*6,0,1-dive)
    return
  }
  const step=Math.floor((game.x-700)/50)
  s.oval(cx,foot+7,95*size,14,0x22361a,.17)
  s.image('walk',cx,foot+92.5*size,130*size,185*size,0,step%4)
  const school=game.age('school')
  if(school>=0 && dive<0) {
    const cap = school<2.4?'scholar':school<2.54?'boom':'helmet2'
    const dy = 410*(1-bounce(school))+ (school>2.4?28*(1-bounce(school-2.4)):0)
    s.image(cap,cx,foot+190*size+dy,108*size,undefined,0,0,clamp(school*3))
  }
}

function caption(s,game,touch) {
  const {message,time:t} = game
  if(game.x === 700 && game.next===0) {
    const alpha = ease(.8,1.9,t)*(.82+.18*Math.sin(t*5))
    const w = touch?Math.min(s.w*.86,500):Math.min(s.w*1.27,1160)
    s.image(touch?'touch':'hint',s.cx,65,w,48,0,0,alpha)
  }
  if(!message || (game.x>=ladderX && message.id===6)) return
  const {id,start} = message
  const age=t-start, length=messages[id].length
  const end=length*.1+3
  if(age<=0 || age>end+1) return
  const slide=ease(0,.8,age)*(1-ease(end,end+1,age))
  const y=-170+170*slide
  s.rect(s.cx,y+85,s.w,170,0x000000,.28)
  const size=Math.min(31,(s.w-18)/(length+1.5))
  const width=size*(length+1.4)
  const reveal=clamp((Math.floor(age*10)+.7)/(length+1.4))
  s.image('msg'+id,s.cx,y+95,width,size*1.6,0,0,1,0xffffff,reveal)
  if(Math.floor(t*5)%2) s.rect(s.cx+width*(reveal-.5),y+95,2,size,0xffffff)
}

export function draw(s,game,hover,earth,drag,touch) {
  const flight=game.age('flight')
  const k=Math.min(1,Math.max(.47,s.w/1230))
  const climb=clamp(game.x-ladderX,0,ladderHeight)
  const view=climb-183*Math.sin(climb/ladderHeight*Math.PI)
  const offset=view+elevation(flight)
  const at = x=>s.cx+(x-game.x+climb-372*ease(.85,2.5,flight))*k
  const y=170+680*(ease(0,.6,game.age('dive'))-ease(0,.54,game.age('climb')))
  hover.boxes.length=0
  if(game.x < ladderX) {
    atmosphere(s,0)
    landscape(s,game,y,k)
  } else {
    sky(s,game,offset,earth,drag)
    if(view<620) landscape(s,game,170-view*.8,k)
  }
  if(game.x<9600) {
    fields(s,game,at,y,k,hover)
    campus(s,game,at,y,k)
    grass(s,at(8100),y)
  }
  if(game.x>6500 && game.x<roofX && y>view) ocean(s,game,at,y-view,k)
  if(game.x>11500 && game.x<roofX) dock(s,game,at,y-view,k,hover)
  bicycle(s,game,at,k)
  if(game.x>ladderX) rocket(s,game,at)
  tower(s,game,at,170-offset,170+ladderHeight-offset,k)
  player(s,game,k)
  extras(s,game,hover)
  if(flight<0) caption(s,game,touch)
  else {
    mist(s,flight)
    subtitles(s,flight)
  }
  envelope(s,flight-cue.email)
  s.flush()
}
