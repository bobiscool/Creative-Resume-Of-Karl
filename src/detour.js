import { gifFrame } from './stage.js'
import { clamp, ease, mix, bikeStart, bikeEnd, hopSpan } from './route.js'

function beam(s, x1,y1,x2,y2,thickness,color) {
  s.rect((x1+x2)/2,(y1+y2)/2,Math.hypot(x2-x1,y2-y1),thickness,color,1,color,Math.atan2(y2-y1,x2-x1))
}

// The dog catches up while the cyclist stops to look at the work truck.
export function bicycle(s,game,at,k) {
  const v=game.x, t=game.time
  if(v<13300 || v>19200) return
  const z=Math.min(1,.54+s.w/1700), y=170
  const Y=a=>y+a*z
  const pos=clamp(v,bikeStart,bikeEnd), x=at(pos)
  const riding=v>=bikeStart && v<=bikeEnd
  const frame=Math.floor((pos-bikeStart)*8*24/(bikeEnd-bikeStart))%24
  s.oval(x,y,261*z,12*z,0x20383c,.3)
  s.image(riding?'cyclist':'parked',x,Y(119),270*z,240*z,0,riding?frame:0)
  const u=1-Math.abs(v-pos)/hopSpan
  if(!riding && u>0) {
    const rise=Math.sin(u*Math.PI)*105
    s.oval(s.cx,y,82*z,11*z,0x20383c,.16)
    s.image('hop',s.cx,Y(127.5+rise),150*z,255*z,0,Math.round(u*16))
  }
  const chase=ease(bikeStart,bikeStart+500,v)*(1-ease(bikeEnd,bikeEnd+620,v))
  const dogX=at(pos)-mix(840,Math.min(s.w*.412,(222+Math.sin(t*5)*23)*z),chase)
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
    // Avoid a fifth bay blinking over the dock as floating-point y drifts.
    for(let row=0; row<4; row++) {
      const y=top-row*330
      if(y>0 && y-330<s.h) s.image('facade',x+width/2,y-165,width+.5,330.5)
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
  const squash=ease(0,.16,hit), fade=1-ease(.48,1.18,hit)
  const x=at(21270), z=Math.min(1,k+.22)
  const h=(134+5*Math.sin(5*t))*(1-.71*squash)*z
  const w=(162+64*squash)*z
  s.oval(x,top+4,w*.92,14*z,0x182232,.33*fade)
  s.image('bot',x,top+h/2-1,w,h,.039*Math.sin(4*t)*(1-squash),hit>=0 || t%2.4<.13?1:0,fade)
  if(hit>0) for(let j=0;j<10;j++) {
    const a=j*2.4, p=hit*1.7
    const xx=x+Math.cos(a)*164*p, yy=top+(183+80*Math.sin(a))*p-115*p*p
    for(const r of [a,a+1.57]) s.rect(xx,yy,22,7,0xffed6d,fade,0xffed6d,r+p)
  }
}

export function envelope(s,age) {
  const pop=ease(0,.62,age)
  if(!pop) return
  const z=Math.min(1,s.w/405)*(.84+.16*pop)
  const x=s.cx, y=146-(1-pop)*24
  const mx=x-69*z
  const open=ease(.31,1.06,age)
  s.oval(mx,y,224*z,172*z,0xffca65,.17*pop,true)
  s.image('mailBack',mx,y,78*z,67.5*z,0,0,pop)
  s.image('mailPaper',mx,y+13*z*open,78*z,67.5*z,0,0,pop)
  s.image('mailFront',mx,y,78*z,67.5*z,0,0,pop)
  s.image('email',x+47*z,y-4*z,153*z,61*z,0,0,pop)
  for(const [dx,dy,r] of [[-49,13,7],[35,33,5],[-32,37,4]]) {
    const size=r*z*(1+.27*Math.sin(age*3+dx))*open
    s.oval(mx+dx*z,y+dy*z,size*.6,size*2.6,0xffefac,open)
    s.oval(mx+dx*z,y+dy*z,size*2,size*.6,0xffefac,open)
  }
}

// The mid-ladder gag plays once. One hand keeps its grip on the rung.
export function encounter(s,cx,y,t) {
  if(t<0 || t>1.84) return
  const drive=ease(.99,1.12,t)*(1-ease(1.22,1.44,t))
  if(t>=.89 && t<1.54) {
    s.image('swat',cx,y,130,260)
    const u=ease(.89,1,t)*(1-ease(1.41,1.54,t))
    const ex=cx+41+21*u, ey=y+29-32*u+27*drive
    const hx=cx+39+12*u+42*drive, hy=y+78-51*u+17*drive
    beam(s,cx+26,y+20,ex,ey,12,0xf2b196)
    beam(s,ex,ey,hx,hy,12,0xf2b196)
    s.oval(ex,ey,12,12,0xf2b196)
    s.oval(hx,hy,18+6*drive,18+6*drive,0xf2b196)
  }
  const approach=ease(0,.69,t), peck=ease(.68,.79,t)*(1-ease(.8,.94,t))
  const fly=clamp((t-1.12)/.72)
  const x=cx+98+Math.min(458,s.w*.6)*(1-approach)-29*peck+fly*(s.w*.6+180)
  const yy=y+58+93*(1-approach)-8*peck+7*Math.sin(t*12)+fly*(460-252*fly)
  const angle=.22*peck-8*fly
  const alpha=ease(0,.15,t)*(1-ease(.68,1,fly))
  s.image('bird',x,yy,84,56,angle,0,alpha)
  const a=Math.sin(t*34)*.86+angle
  s.image('wing',x+16*Math.cos(a),yy+16*Math.sin(a),51,34,a,0,alpha)
  const flash=clamp((t-1.09)/.31)
  if(flash>0) for(let i=0;i<9;i++) {
    const a=i*2.399, r=12+flash*50
    s.rect(cx+88+Math.cos(a)*r,y+49+Math.sin(a)*r,19,5,0xffef9c,1-flash,0xffaa32,a)
  }
}
