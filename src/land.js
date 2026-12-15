import { ease, bounce, clamp } from './route.js'

const trees = [[1,125,250,400],[2,228,356,400],[3,304,228,500],
  [1,1235,250,400],[2,1148,356,400],[3,1044,228,500]]
const mills = ['CODE','DESIGN','ANIMATION','EXERCISE']
const levels = ['BEGINNER','FAMILIAR','PROFICIENT']

export function landscape(s, game, ground, k) {
  const { time:t, x } = game
  const { w,h,cx } = s
  const pan = (x-700)*k

  const sky = Math.min(1, k+.15)
  for (let i=0;i<5 && x<20150;i++) {
    const sx = ((i*561+220-pan*.08+t*8)%(w+2800)+w+2800)%(w+2800)-390
    s.image(['cloud','cloud-2','cloud-3'][i%3], sx,ground+516+Math.sin(i*3+t*.2)*65,
      sky*(145+i*21),undefined,0,0,.76)
  }
  // Perspective strength follows the distances of the original 7/10/20/50 layers.
  for (const [depth,y,alpha] of [[.14,89,.67],[.2,59,1]]) {
    const spacing = 1080*sky
    for (let i=-1;i<=w/spacing+2;i++) {
      const left = i*spacing - (pan*depth)%spacing
      s.image('mountain3',left+spacing*.45,ground+(y+130)*sky,spacing*.54,undefined,0,0,alpha)
      s.image('mountain',left+spacing*.89,ground+(y+132)*sky,spacing*.51,undefined,0,0,alpha)
      s.image('mountain2',left+spacing*.05,ground+(y+68)*sky,spacing*.29,undefined,0,0,alpha)
    }
  }
  const width=693*sky
  for(let i=-1;i<=w/width+1;i++) s.image('far-forest',i*width-(pan*.4)%width,ground+35*sky,width+.6,346*sky)
  if (x > 2000 && x < 20150) {
    s.image('Tinyplane', w-((t*47+pan*.28)%(w+80)),ground+541+45*Math.sin(t*.3),34)
    s.image('ballon', w-((t*13+pan*.19)%(w+80)),ground+465+28*Math.sin(t*.53),43)
  }
  if (x>2340) return
  const fit = Math.min(1.07, w/1340)
  const treeScale = Math.max(fit,.63)
  for(const [n,tx,tw,th] of trees) {
    const side = tx>680 ? 1 : -1
    const dx = (tx-680)*fit + side*Math.max(0,(.64-fit)*202)
    s.image('tree-'+n,cx-pan+dx,ground+th*treeScale/2,tw*treeScale,th*treeScale,Math.sin(t*.7+tx)*.006)
  }
  const logo = Math.min(738,w*.82)
  s.image('logo',cx-pan,ground+(fit<.68?390:365),logo)
}

export function grass(s,edge,y) {
  for (let i=0;i<=s.w/315+1;i++) {
    const x = edge-(i+Math.max(0,Math.floor((edge-s.w)/315)))*315
    if (x<0) break
    for(let j=0;j<y/200;j++) s.image('ground',x-157.5,y-145-200*j,315.6,201)
  }
  for(let x=edge-Math.max(0,Math.floor((edge-s.w)/257))*257;x>0;x-=257) s.image('grass',x-128.5,y-25,257.5,51)
}

export function fields(s, game, at, y, k) {
  const t = game.age('fields')
  if(game.x < 3900) {
    s.image('about',at(1940),y+159*k,290*k)
    const ox=at(2300), unit=(x)=>ox+x*k
    for(let i=0;i<3;i++) {
      const top=y+(220+120*i)*k
      s.rect(unit(525),top,1060*k,2,0xffffff,.8)
      s.image(levels[i]+'Label',unit(92),top+27*k,255*k,43*k)
    }
    for(let i=0;i<4;i++) {
      const x = unit(315+i*212)
      const v = clamp((t-i*.5)*2)
      const height=[340,220,340,470][i]*k*(1-(1-v)**3*Math.cos(v*8))
      s.image(mills[i]+'Label',x,y+562*k,(mills[i].length+1)*32*k,53*k,0,0,1,0x164b43)
      if(v<=0) continue
      s.rect(x,y+height/2,12*k,height,0xb99967)
      s.image('windomill',x,y+height,155*k,155*k,-t*(.84+i*.35))
    }
  }
  const age=game.age('panda')
  if(age<0 || game.x>6550) return
  const scale=Math.min(.72,s.w/1170)
  const x=at(4540), base=y+(1-bounce(age/1.5))*920
  s.image('frame',x,base+445*scale,1107*scale)
  s.image('bamboo',x-43*scale,base+430*scale,864*scale,undefined,0,0,clamp(age/4))
  const px=x+137*scale, py=base+84*scale+880*(1-bounce(age-1.5))
  const draw=(name,dx,dy,w,a=0)=>s.image(name,px+dx*scale,py+dy*scale,w*scale,undefined,a)
  draw('hand-r',44,185,69,Math.sin(age*6)*.32)
  draw('ear-r',105,377,32,Math.sin(age*6)*.16)
  draw('ear-l',243,381,43,-Math.sin(age*5)*.12)
  draw('pandabody',161,194,323)
  draw('hat',146,416+1250*(1-bounce((age-2.5)/.7)),126)
}

// [part, left, bottom, width, height, entry direction, build order] in paint order.
const school = [
  ['Q',392,347,496,169,'up',6],['A',0,0,850,487,'fade',0],
  ['D',238,5,159,486,'up',3],['R',564,3,286,467,'right',7],['F',623,0,69,424,'down',5],
  ['B',0,0,109,413,'up',1],['C',97,0,271,412,'left',2],['E',385,-1,360,492,'left',4],
  ['H',4,48,852,418,'down',8],['I',7,316,269,69,'up',9],['J',625,64,199,274,'left',10],
  ['K',635,160,52,231,'down',11],['L',306,16,535,427,'up',12],['M',42,16,315,323,'left',13]
]
const stationery = [
  ['book',.1,.09,175,-.78],['book2',.9,.08,165,.78],['notebook',.01,.54,94,.68],
  ['ruler2',.015,.35,286,-.88],['ruler1',.975,.97,166,.84],['pencil',.97,.54,16,-.54],
  ['timer',.53,.04,53,.75],['magnify',.32,.034,100,-.78],['jiazi',.93,.36,100,-.44],
  ['knife',.7,.04,110,.77],['upan',.02,.95,90,-.8],['yuangui',.965,.73,57,.73]
]
export function campus(s,game,at,y,k) {
  const age = game.age('school')
  if(age<0) return
  const scale=Math.min(1,s.w/1240)
  for (const [name,left,bottom,w,h,dir,i] of school) {
    const delay=i===0 ? 0 : .85+i*.15
    const p = ease(delay,delay+(i===0?1:.18),age)
    if (!p) continue
    const dx=(dir==='left'?-880:dir==='right'?880:0)*(1-p)
    const dy=(dir==='up'?810:dir==='down'?-810:0)*(1-p)
    for(const side of [-1,1]) s.image(name,at(6630)+side*(1000-left-w/2-dx)*scale,
      y+(bottom+h/2+dy)*scale,-side*w*scale,h*scale,0,0,p)
  }
  const x=at(6600)
  s.oval(x,y+66*scale,590*scale,174*scale,0xffedb7)
  s.image('campus',x,y+65*scale,418*scale,116*scale,0,0,1,0xc34a23)
  s.image('sea-board',at(7900),y+153*k,283*k)
}

export function extras(s,game,hover) {
  const age=game.age('school')
  const v=ease(0,1.1,age)*(1-ease(0,.6,game.age('dive')))
  if(!v) return
  const scale=Math.min(1,s.w/980)
  for (const [key,x,y,w,a] of stationery) {
    const ax=x*s.w+(1-v)*(x<.5?-320:320), ay=y*s.h
    let open=0
    if (key.startsWith('book')) {
      open=hover[key]||0
      hover.boxes.push({ key,x:ax,y:ay,w:w*scale,h:w*scale*1.4 })
      s.rect(ax,ay,w*scale,1.36*w*scale,0xfff8dc,v,0xfff8dc,a*v)
      for(let j=0;j<6;j++) {
        const d=(j-3)*w*.13*scale
        s.rect(ax-Math.sin(a*v)*d,ay+Math.cos(a*v)*d,w*scale*.85,1,0x5d97ba,v,0x5d97ba,a*v)
      }
    }
    const offset=-w*scale*.74*open
    s.image(key,ax+Math.cos(a)*offset,ay+Math.sin(a)*offset,w*scale*(1-open*1.55),
      key.startsWith('book')?w*scale*1.36:undefined,a*v,0,v)
  }
}
