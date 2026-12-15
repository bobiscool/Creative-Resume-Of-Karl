import { camera, orbit } from './orbit.js'
import { separation } from 'atlas'
import { clamp, ease, mix, ladderHeight } from './route.js'
import { altitude, beatStrength, cue, heightText, lineAt, lines, countIn } from './score.js'

// The rooftop is still the original mint. Above it the zenith darkens first.
// Optical depth above the observer falls approximately exponentially, while
// the long grazing path stays luminous. Heights here are in km.
const ground=[[0,0x2fceff],[340,0xdae9a8],[850,0x99dcbd],[2400,0xace2ca]]
export function atmosphere(s, offset) {
  for(let i=1;i<ground.length;i++) {
    const [a,bottom]=ground[i-1], [b,top]=ground[i]
    if(b<offset || a>offset+s.h) continue
    s.rect(s.cx,(a+b)/2-offset,s.w,b-a+.5,bottom,1,top)
  }
}
export function elevation(t) {
  const sec=Math.max(0,t-cue.lift)
  // Accelerate off the roof, then track through the bank at the musical cue.
  return (sec<2 ? sec*sec/4 : sec-1)*(5850-ladderHeight)/(18.3-cue.lift-1)
}

function airColor(y,h) {
  const gas=Math.exp(-h/8.2)
  const path=1/(.036+.91*y**1.55)
  const light=1-Math.exp(-gas*path*1.25)
  const haze=1-Math.exp(-gas*path*.31)
  const blue=1-Math.exp(-gas*path*4.9)
  const start=ease(0,6,h)
  const mint=(ladderHeight-850+850*y)/1550
  const r=mix(153+19*mint,3+56*light**.52+156*haze**.86,start)
  const g=mix(220+6*mint,6+151*light**.51+81*haze**.91,start)
  const b=mix(189+13*mint,16+218*blue**.48+20*haze,start)
  return (Math.round(r)<<16)+(Math.round(g)<<8)+Math.round(b)
}
const clouds=[
  [1200,.25,290],[1400,.7,260],[1800,.4,290],[1800,.82,285],
  [2390,.13,383],[2650,.87,240],[3120,.5,320],[3920,.23,378],
  [4150,.77,368],[4870,.54,232],[5580,.88,259],[6080,.14,490],
  [6630,.44,325],[7020,.82,240],[7580,.19,355]
]
export function sky(s,game,offset,earth,drag) {
  const t=game.age('flight'), {cx,w,h}=s
  const km=altitude(t)
  if(!km) atmosphere(s,offset)
  else {
    let bottom=airColor(0,km)
    for(let i=1;i<=32;i++) {
      const top=airColor(i/32,km)
      s.rect(cx,h*(i-.5)/32,w,h/32+.7,bottom,1,top)
      bottom=top
    }
  }
  const cloudY=5850-offset
  if (cloudY < h+50 && cloudY > -1650) {
    const opacity=ease(770,348,cloudY)*(1-ease(9,12,km))
    s.shade(-430,opacity,cloudY-429,0xffffff)
    s.image('clounds',cx,cloudY+750,Math.max(2220,w),1500,0,0,opacity)
  }
  const night=ease(33,100,km)
  if(night) earth?.sky(t,night*.95)
  for(let i=1;night && i<=92;i++) {
    const x=(i*571.761)%w, y=(i*291.17-Math.min(offset,29500)*.019+h*2)%h
    const r=.65+(i%4)*.37
    s.oval(x,y,r,r,0xe3f7ff,night*(.53+.23*Math.sin(i+t*1.3)))
  }
  if(earth && t>=36.5) {
    // Track one tangent edge from below the frame into a complete globe.
    // Interpolate log radius so the curvature changes without a zoom jump.
    const {radius,y,pull}=camera(w,t)
    if(t>=cue.orbit) {
      const ship=orbit(w,t)
      if(ship.behind) s.image('air',ship.x,ship.y,450*ship.scale,745*ship.scale,ship.angle)
    }
    earth.globe(cx,y,radius,t-36.5,drag,pull)
  }
  for(const [i,[y,x,size]] of clouds.entries()) {
    const scale=i%3===0?.71:1, yy=(y-offset)*scale
    if(yy<-200 || yy>h+200) continue
    s.image(i%3===0?'cloud':'cloud-2',w*x+Math.sin(game.time*.25+i)*36,yy,
      size*scale,undefined,0,0,.82*(1-ease(7,12,km)))
  }
}

// A soft foreground veil at the top of the cloud bank. The sky never cuts
// to a flat white background or returns to daylight above the clouds.
export function mist(s,t) {
  const fog=ease(16.66,18.3,t)*(1-ease(18.3,cue.clouds,t))
  if(!fog) return
  s.rect(s.cx,s.h*.5,s.w,s.h,0xe7f6ff,.33*fog,0xf4fbff)
  for(let i=0;i<5;i++) {
    const x=s.w*(i+.25)/5
    const y=400-(t-18.3)*485+110*Math.sin(i*1.7)
    s.oval(x,y,s.w*.96,588,0xfafcff,.38*fog,true)
  }
}

export function rocket(s,game,at) {
  const t=game.age('flight')
  const ship=orbit(s.w,t)
  if(t>=cue.orbit) {
    if(!ship.behind) s.image('air',ship.x,ship.y,450*ship.scale,745*ship.scale,ship.angle)
    return
  }
  const lift=ease(cue.lift,14.2,t), far=.42*ease(13,cue.horizon,t)+.58*ease(cue.curve,cue.orbit,t)
  const travel=ease(65,cue.orbit,t)
  const scale=mix(Math.min(.628,s.w/696),ship.scale,far)
  const lit=ease(cue.ignition,8.44,t)*(1-ease(68.75,cue.cutoff,t))
  const jitter=lit>0?Math.sin(t*50)*1.22*lit*(1-far)**2:0
  const x=mix(at(22172)+jitter,ship.x,travel)
  const base=mix(170+25*lift+far*288,ship.y-460*scale,travel)
  const angle=ship.angle*ease(cue.tank,cue.orbit,t)-.46*Math.sin(Math.PI*ease(cue.tank,cue.orbit,t))
  const shipY=base+460*scale
  const strength=lit>0?beatStrength(t):0
  const thin=ease(5,55,altitude(t))
  const side=ease(cue.lift,cue.lift+.23,t)*(1-ease(cue.boosters-.78,cue.boosters,t))
  if(side>0) for(const dir of [-1,1]) {
    const xx=x+dir*131*scale
    s.plume(xx,base+3*scale,84*scale,(396+32*strength)*scale*side,t+dir,thin,true,side)
  }
  if(t<cue.boosters+2.42) {
    const [dx,dy,a]=trajectory(t-cue.boosters)
    for(const dir of [-1,1]) {
      s.image('booster',x+dir*(92.5+dx*55)*scale,base+(455+dy*157)*scale,
        185*scale,910*scale,dir*a*.56,dir<0?0:1)
    }
  }
  if(t<cue.tank+2.42) {
    const [dx,dy,a]=trajectory(t-cue.tank)
    s.image('rocket1',x-dx*78*scale,base+539*scale+dy*99,254*scale,910*scale,-a)
  }
  if(lit>0) {
    // In the source coordinates of air.png the three exits are at (190,690), (225,677), (260,690).
    // The fin is occluding the exhaust. The tank is behind it, not in front.
    const length=scale*lit*(322+62*thin+16*strength)
    for(const i of [0,-1,1]) {
      const exit=base+(i===0?158:145)*scale
      s.plume(x+i*35*scale,exit,34*scale,length*(1+.024*Math.sin(t*26+i)),t+i*7,thin,false,lit*.93)
    }
  }
  s.image('air',x,shipY,450*scale,745*scale,angle)
}

function trajectory(t) {
  return separation[clamp(Math.round(t*60),0,separation.length-1)]
}

function lettering(s,text,y,size,alpha,color) {
  const glyphs=[...text].map(c=>[c,size*(c===' '?.34:c==='.'?.29:/\d/.test(c)?.63:1.03)])
  let x=s.cx-glyphs.reduce((n,[,w])=>n+w,0)/2
  for(const [c,w] of glyphs) {
    if(c!==' ') {
      s.image('glyph'+c,x+w/2+1,y-2,size*2.333,size*1.6,0,0,alpha*.89,0x092139)
      s.image('glyph'+c,x+w/2,y,size*2.333,size*1.6,0,0,alpha,color)
    }
    x+=w
  }
}

export function subtitles(s,t) {
  if(t<0 || t>89.78) return
  const index=lineAt(t)
  const alpha=ease(.05,.42,t)*(1-ease(89.02,89.78,t))
  const text=heightText(t)
  const size=Math.min(24,s.w/19)
  const opacity=index<0?0:ease(lines[index][0],lines[index][0]+.24,t)*(1-ease(lines[index][1]-.39,lines[index][1],t))
  // Bottom vignette and text are part of the same WebGL scene.
  s.shade(211,alpha*(.87-.47*ease(31,42,t)+.25*ease(49,64,t)))
  if(t<cue.lift) {
    const n=countIn.findLastIndex(x=>t>=x)
    const pulse=n<0?0:Math.exp(-7*(t-countIn[n]))
    lettering(s,'倒计时  '+(10-Math.max(n,0)),109,size*(1+pulse*.11),alpha,0xffe5a1)
  } else {
    lettering(s,text,99,size,alpha,0xffe5a1)
  }
  if(!opacity) return
  const font=Math.min(33,(s.w-26)/(lines[index][2].length+1.4))
  const width=font*(lines[index][2].length+1.4), y=57-(1-opacity)*7
  s.image('line'+index,s.cx+1,y-2,width,font*1.6,0,0,.79*opacity,0x0a2541)
  s.image('line'+index,s.cx,y,width,font*1.6,0,0,opacity)
}
