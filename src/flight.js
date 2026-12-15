import { separation } from 'atlas'
import { clamp, ease, mix } from './route.js'

// Original five CSS backgrounds, expressed from the ground up in a continuous
// coordinate system. The rooftop and all stages share the same moving camera.
const stops = [
  [0,0x2fceff], [340,0xdae9a8], [850,0x99dcbd],
  [5850,0xffffff], [10850,0x39a3ce],
  [14600,0xd5e4e9], [15350,0x004584], [15850,0x1f518e],
  [20850,0x080707], [24000,0x080707]
]
export function elevation(flight) {
  const t=Math.max(0,flight-10)
  return Math.min(21200, (t<2 ? t*t/4 : t-1)*329)
}
export function atmosphere(s, offset) {
  for(let i=1;i<stops.length;i++) {
    const [a,bottom]=stops[i-1], [b,top]=stops[i]
    if(b<offset || a>offset+s.h) continue
    s.rect(s.cx,(a+b)/2-offset,s.w,b-a+.5,bottom,1,top)
  }
}

const clouds = [
  [1200,.25,290],[1400,.7,260],[1800,.4,290],[1800,.82,285],
  [2390,.13,383],[2650,.87,240],[3120,.5,320],[3920,.23,378],
  [4150,.77,368],[4870,.54,232],[5580,.88,259],[6080,.14,490],
  [7230,.46,415],[7490,.79,270],[8150,.22,384],[8930,.7,280],
  [9460,.08,388],[9470,.89,434],[10890,.47,456],[11700,.86,320],[12600,.27,312],
  [13140,.5,350],[13920,.18,350],[14210,.76,262]
]
export function sky(s,game,offset,earth,drag) {
  const t=game.age('flight'), {cx,w,h}=s
  atmosphere(s,offset)
  // The cloud bank's white base meets the pure white stop of the first layer.
  const cloudY=5850-offset
  if (cloudY < h+50 && cloudY > -1650) {
    const opacity=ease(746,396,cloudY)
    s.image('clounds',cx,cloudY+750,Math.max(2220,w),1500,0,0,opacity)
  }
  for(const [i,[y,x,size]] of clouds.entries()) {
    const scale=i%3===0?.71:1
    const yy=(y-offset)*scale
    if(yy<-200 || yy>h+200) continue
    s.image(i%3===0?'cloud':'cloud-2',w*x+Math.sin(game.time*.25+i)*36,yy,
      size*scale,undefined,0,0,.82*(1-ease(10400,14900,offset)))
  }
  const night=ease(14800,20850,offset)
  if(!night) return
  earth?.sky(t,night*.98)
  for(let i=1;i<=96;i++) {
    const x=(i*571.761)%w, y=(i*291.17-offset*.035+h*2)%h
    const r=.86+(i%4)*.52
    s.oval(x,y,r,r,0xe3f7ff,night*(.61+.34*Math.sin(i+t*1.3)))
  }
  if(!earth || t<65) return
  const reveal=ease(65,76,t), pull=ease(69,82,t)
  const radius=mix(Math.max(w*.84,891),Math.min(306,w*.35),pull)
  const cy=mix(-radius-50,471,reveal)
  const x=cx-Math.min(w*.108,135)*pull
  earth.globe(x,cy,radius,t-65,drag)
}

export function rocket(s,game,at) {
  const t=game.age('flight')-7
  const lift=ease(3,7,t), far=ease(47,73,t)
  const travel=ease(58,76,t), coast=Math.max(0,t-76)
  const scale=Math.min(.652,s.w/660)*mix(1,.215,far)
  const dx=Math.min(s.w*.344,355)
  const x=at(22172)+Math.sin(t>0?t*50:0)*1.28*lift*(1-far)+travel*dx+Math.sin(coast*.28)*dx*.099
  const base=mix(170,151,lift)+far*240+Math.sin(coast*.31)*61
  const angle=travel*(-.78+Math.sin(coast*.23)*.14)
  const shipY=base+460*scale
  if(t>0) {
    const fire=clamp(t)*(1-ease(61,62,t))
    const f=t<1.8?Math.floor(t/.12):15+Math.floor(t*10)%13
    const side=fire*(1-ease(21,22,t))
    for(const dir of [-1,1]) s.image('fire2',x+dir*128*scale,base-152*scale,
      214*scale,405*scale,Math.PI,f,side)
    s.image('fire1',x,base-123*scale,450*scale,174*scale,Math.PI/2,Math.floor(t*50)%49,fire)
    s.oval(x,base-5,350*scale,260*scale,0xff9e39,fire*.72,true)
  }
  // Drop the paired solid boosters, then the central tank. The orbiter
  // remains the same object as the camera eases out into the final shot.
  if(t<24.42) {
    const [dx,dy,a]=trajectory(t-22)
    for(const dir of [-1,1]) {
      s.image('booster',x+dir*(92.5+dx*55)*scale,base+(455+dy*157)*scale,
        185*scale,910*scale,dir*a*.56,dir<0?0:1)
    }
  }
  if(t<64.42) {
    const [dx,dy,a]=trajectory(t-62)
    s.image('rocket1',x-dx*78*scale,base+539*scale+dy*99,254*scale,910*scale,-a)
  }
  s.image('air',x,shipY,450*scale,745*scale,angle)
}
function trajectory(t) {
  return separation[clamp(Math.round(t*60),0,separation.length-1)]
}
