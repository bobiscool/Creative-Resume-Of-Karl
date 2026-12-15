import { gifFrame } from './stage.js'
import { clamp, ease, mix } from './route.js'

function beam(s, x1,y1,x2,y2,thickness,color) {
  s.rect((x1+x2)/2,(y1+y2)/2,Math.hypot(x2-x1,y2-y1),thickness,color,1,color,Math.atan2(y2-y1,x2-x1))
}

// The dog catches up while the cyclist stops to look at the work truck.
export function bicycle(s,game,at,k) {
  const v=game.x, t=game.time
  if(v<14300 || v>18050) return
  const z=Math.max(.75,k), y=170
  const Y=a=>y+a*z
  if(v>=14990 && v<17020) {
    const frame=Math.floor((v-14990)*24/(Math.PI*92*z))%24
    s.oval(s.cx,y,261*z,12*z,0x20383c,.3)
    s.image('cyclist',s.cx,y+119*z,270*z,240*z,0,frame)
  }
  const chase=ease(14850,15600,v)
  const dogX=at(Math.min(v,17015))-mix(840,Math.min(s.w*.412,(222+Math.sin(t*5)*23)*z),chase)
  s.image('dog',dogX,Y(42+Math.sin(t*17)*4),-116*z,undefined,0,gifFrame('dog',t),chase)
  if(chase>0 && v<15700) {
    s.rect(dogX,Y(114),7,26,0xffd13a)
    s.oval(dogX,Y(94),9,9,0xffd13a)
  }
}

export function tower(s,game,at,base,top,k) {
  if(game.x<18400 || top<0) return
  const left=at(19860), width=336
  if(left>s.w) return
  // Sunlit glass bays, with the ladder casting a shadow on the front wall.
  for(let x=left; x<s.w; x+=width) {
    if(x+width<0) continue
    for(let y=top; y>0 && y>base; y-=330) {
      if(y-330<s.h) s.image('facade',x+width/2,y-165,width+.5,330.5)
    }
    s.image('parapet',x+width/2,top-31,width+.5,62)
  }
  const ladder=at(20150)
  if(ladder>-95 && ladder<s.w+95) {
    s.rect(ladder,base+660,151,1320,0x478689)
    s.rect(ladder,base+660,138,1320,0x78b4ae)
    for(let i=0;i<30;i++) s.image('rung',ladder,base+i*44+22,144,44.6)
    for(const side of [-1,1]) {
      s.rect(ladder+side*54,top+11,14,25,0xf5982f)
      s.oval(ladder+side*54,top+23,14,14,0xffc450)
    }
  }
  for(const x of [20470,20800,21620,22520,22820]) {
    const px=at(x)
    s.rect(px,top+33,7,66,0x397688)
    s.oval(px,top+70,14,16,0xe8753c)
    s.oval(px,top+70,42,44,0xffbd40,.4+.4*Math.sin(4*game.time),true)
  }
  if(game.x<21150) return
  const t=game.time, hit=game.age('stomp')-.54
  if(hit>1.3) return
  const squash=ease(0,.13,hit), fade=1-ease(.6,1.25,hit)
  const x=at(21270), z=Math.min(1,k+.18)
  const h=(114+12*Math.sin(5*t))*(1-.76*squash)*z
  const w=(164+82*squash)*z
  const y=top+h/2
  s.oval(x,top,w*1.14,19,0x182232,.33*fade)
  for(const side of [-1,1]) {
    const xx=x+side*w*.29
    s.oval(xx,top+h*.94,39*z,h*.48,0x552895,fade)
    s.oval(xx,top+7,53*z,26*z,0x431e79,fade)
  }
  s.oval(x,y,w,h,0x522384,fade)
  s.oval(x,y+h*.05,w*.96,h*.87,0x9c61df,fade)
  for(const side of [-1,1]) {
    const xx=x+side*w*.16
    s.oval(xx,y+h*.12,35*z,40*z*(1-squash),0xfffcdc,fade)
    s.oval(xx-5*z,y+h*.15,15*z,21*z*(1-squash),0x20182e,fade)
    s.oval(xx-7*z,y+h*.2,5*z,6*z*(1-squash),0xffffff,fade)
    s.rect(xx,y+h*.32,33*z,7*z,0x361b57,fade,0x361b57,side*.3)
  }
  s.oval(x,y-h*.14,54*z,h*.17,0x301e43,fade)
  s.rect(x-13*z,y-h*.13,10*z,h*.12,0xfffcda,fade)
  if(hit>0) for(let j=0;j<10;j++) {
    const a=j*2.4, p=hit*1.7
    const xx=x+Math.cos(a)*164*p, yy=top+(183+80*Math.sin(a))*p-115*p*p
    for(const r of [a,a+1.57]) s.rect(xx,yy,22,7,0xffed6d,fade,0xffed6d,r+p)
  }
}

export function envelope(s,age) {
  const pop=ease(0,.66,age)
  if(!pop) return
  const z=Math.min(s.w/490,1)*pop
  const x=s.cx, y=127*pop+Math.sin(2*age)*4
  const w=240*z, h=76*z
  s.rect(x,y,w,h,0x0c2344,.9)
  s.rect(x,y+h/2,w,1,0xb2e1ff,.7)
  s.rect(x,y-h/2,w,1,0xb2e1ff,.7)
  const left=x-87*z, right=left+53*z
  s.rect(left+26.5*z,y,53*z,37*z,0xf9f4d8)
  const flap=mix(y-5*z,y+42*z,ease(.65,1.28,age))
  for(const edge of [left,right]) beam(s,edge,y+18*z,left+26.5*z,flap,3*z,0xfbb939)
  s.image('email',x+37*z,y,156*z,53*z)
}
