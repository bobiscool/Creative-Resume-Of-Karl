import { bounce, clamp, ease } from './route.js'

export function cookTime(game) {
  const replay=game.age('cook')
  return 1.29*Math.min(game.age('panda')-.48,replay>=0?replay+.42:Infinity)
}

// World-space transforms keep the drawing, the wok and the player aligned as
// the frame swings. Only this vignette uses the panda.
export function chengdu(s,game,at,y,hover) {
  const age=game.age('panda')
  if(age<0 || game.x>6550) return
  const t=cookTime(game)
  const scale=Math.min(.72,s.w/1170)
  const x=at(4540), base=y+(1-bounce(age/1.24))*920
  const wobble=.078*Math.sin(age*9)*Math.exp(-1.1*age)
  const p=(a,b)=>[x+(a*Math.cos(wobble)-(b-444)*Math.sin(wobble))*scale,
    base+(444+a*Math.sin(wobble)+(b-444)*Math.cos(wobble))*scale]
  const img=(name,a,b,w,r=0,alpha=1)=>s.image(name,...p(a,b),w*scale,undefined,r+wobble,0,alpha)
  const oval=(a,b,w,h,color,alpha=1)=>s.oval(...p(a,b),w*scale,h*scale,color,alpha)
  img('frame',0,445,1107)
  img('bamboo',-30,443,829,0,.37*ease(.4,1.32,age))
  img('chengdu',-240,230,235,0,ease(.5,1.35,age))
  const show=ease(-.12,.42,t)
  if(!show) return
  const beat=Math.max(t,0)*Math.PI*3
  const taste=ease(2.38,2.76,t)*(1-ease(3,3.28,t))
  const hot=ease(2.88,3.03,t)*(1-ease(3.1,3.63,t))
  const jump=Math.sin(clamp((t-2.91)/.68)*Math.PI)
  const active=1-ease(2.16,2.62,t)
  const sway=(6+32*active)*Math.sin(beat)
  const a=267+sway, b=112+45*jump+10*Math.sin(beat*2)*active+(1-show)*410
  const head=242+sway*.36, face=b+273+25*taste
  const hit=p(211,346)
  hover.boxes.push({key:'panda',x:hit[0],y:hit[1],w:536*scale,h:593*scale})
  oval(260,111,351,39,0x935636,.21)
  img('body',a,b+117,278,-sway*.002,show)
  for(const d of [-1,1]) oval(260+d*101,b+26,105,55,0x221f22,show)
  img('head',head,face,267,.05+.05*Math.sin(beat)*active,show)
  for(const dx of [-54,22]) oval(head+dx-3,face+10+active*5,10,12,0x201f20,show)
  if(hot) oval(head-21,face-53,36,41*hot,0xb72f29,hot)
  const toss=Math.sin(Math.PI*clamp((t-.27)/.87))+Math.sin(Math.PI*clamp((t-1.24)/.95))
  const flip=Math.sin(beat+1.45)*active
  const wx=90+13*flip,wy=b+153+flip*14+19*toss
  const hx=wx+111,hy=wy+33-13*flip
  oval(a-72,b+149,69,86,0x201f22,show)
  oval(hx,hy,65,66,0x201f22,show)
  img('wok',wx,wy,323,-flip*.14,show)
  for(let i=0;i<8;i++) {
    const local=Math.pow(Math.max(0,toss),1.15+.09*i)
    const tx=wx-107+i*19+local*Math.sin(i*2)*42
    const ty=wy+29+local*(183+32*(i%4))
    img(i%2?'pepper':'bambooSlice',tx,ty,i%2?53:38,local*(4+i)+.7*i,show)
  }
  for(let i=0;i<3;i++) {
    const u=(game.time*.94+i/3)%1
    img('steam',wx-121+i*65+Math.sin(u*8)*14,wy+75+u*152,29,0,show*(1-u)*.85)
  }
  const right=a+92-119*taste, height=b+152+68*taste
  oval(right+20,b+148+48*taste,68,83,0x201f22,show)
  oval(right,height,64,67,0x201f22,show)
  if(t<2.88) img('pepper',right-21,height+22,59,-.41,show)
  img('toque',head+16,face+123+jump*125,173,.1-jump*.45,show)
  for(let i=0;i<3;i++) img('pepper',head-152-i*48,face-37+hot*46*Math.sin(i*4),62,hot*5+i,hot)
}
