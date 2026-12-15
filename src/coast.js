import { gifFrame } from './stage.js'
import { clamp, ease } from './route.js'

const labels = [['PHO','Illu','webs','phy'],['HTML','CSS','JAVASCRIPT','PYTHON'],['GITHUB','JQ','AJAX','SCRAPY']]
const creatures = ['fish','fish2','jelly']
const coral = ['Coral','Coral1','Coral2','Croal3']
export function ocean(s, game, at, y, k) {
  const left = Math.max(0,at(8100)), right = s.w
  if (left >= right) return
  const depth = Math.max(680,y-35)
  s.rect((left+right)/2,y-depth/2-9,right-left,depth+19,0x098bc9,1,0x2fceff)
  for (let x=at(8100);x<right;x+=692) {
    if(x<-693) continue
    if (game.x<14400) s.image('sea-surface',x+346,y+1,694)
  }
  const floor = y-768
  s.rect(s.cx,floor/2,s.w,Math.max(0,floor),0xc69c6d)
  for(let i=0;i<13;i++) {
    const xx=at(8200+i*400), height=[253,124,171,365][i%4]
    s.image(coral[i%4],xx,floor+(height/2-10)*k,215*k,height*k,.025*Math.sin(game.time+i))
  }
  if(game.age('dive')<0) return
  const scale=Math.min(1,s.w/830)
  for(let i=0;i<3;i++) {
    const animal=creatures[i], age=game.age(animal)
    const x=at([8850,10350,11750][i])
    const top = y-148
    for(let c=0;c<3;c++) s.image(['BEGAIN','FAMI','PRO'][c],x+(c+1)*190*scale,top,164*scale)
    let count=0
    for(let r=0;r<4;r++) {
      const row=top-(r+1)*93
      s.image(labels[i][r],x,row,163*scale)
      for(let c=0;c<(r===2?3:2);c++) {
        const p=ease(0,1,age-.3*count++)
        if(!p) continue
        const xx=x+(c+1)*190*scale+(1-p)*s.w
        s.image(animal,xx,row+Math.sin(3*game.time+count)*5,[148,98,66][i]*scale,
          undefined,0,gifFrame(animal,game.time+count*.1),p)
      }
    }
  }
}
export function dock(s,game,at,y,k,hover) {
  const left = at(13100), right=at(19310)
  const start=Math.max(0,left), end=Math.min(s.w,right)
  if (end>start) {
    const w=700*k
    for(let x=left; x<right; x+=w) {
      if(x+w<0) continue
      const width=Math.min(w,right-x)
      s.image('birckwall',x+width/2,y+233*k,width+1,467*k)
    }
    s.rect((start+end)/2,y/2,end-start,y,0x42434a)
    for(let x=left;x<end;x+=200) if (x>=-201) s.image('steel',x+100,y-245,201)
    for(let x=left;x<end;x+=40) if(x>=-41) s.image('floor',x+20,y-25,41)
    s.image('cat0',at(15940),y+503*k,80*k,undefined,0,gifFrame('cat0',game.time))
  }
  for(let x=right;x<s.w;x+=300) s.image('WOOD-FLOOR',x+150,y-25,301)
  const tip=game.age('tipper')
  if (tip>=0 && game.x<16500) {
    const v=clamp(tip), dump=ease(1,1.58,tip)
    const x=at(14300)+(1-v)*s.w
    const box=x+(112-350*dump)*k
    const yy=y+(360-205*dump+95*Math.sin(Math.PI*dump))*k
    s.rect(box,yy,294*k,295*k,0xf58a13,1,0xffaa27,-1.57*(1-dump))
    s.image('work',box,yy,258*k,92*k,-1.57*(1-dump))
    s.image('CarTanhuang',x+191*k,y+(148+60*dump)*k,198*k,undefined,dump)
    s.image('fandou',x+(130-70*dump)*k,y+(292+49*dump)*k,501*k,undefined,.524*dump)
    s.image('CarBody',x+336*k,y+211.5*k,672*k)
    for(const dx of [78,248,522]) s.image('luntai',x+dx*k,y+67*k,135*k,135*k,v*6.28)
  }
  const age=game.age('trailer')
  if(age>=0 && game.x<18500) {
    const v=ease(1,3,age), x=at(16200)+(1-v)*s.w
    s.image('bigCarBody',x+600*k,y+211*k,1200*k)
    for(const dx of [103,300,1050]) s.image('wheel',x+dx*k,y+67*k,135*k,135*k,v*4.71)
    for(let i=0;i<3;i++) {
      const xx=x+[165,449,720][i]*k
      const key='project'+i, over=hover[key]||0
      const yy=y+(288+over*80)*k
      hover.boxes.push({key,x:xx,y:yy,w:225*k,h:(220+over*82)*k,project:i})
      s.oval(xx,yy,228*k,228*k,0xffffff)
      s.image(['kanfang','person','baiduCloud'][i],xx,yy,216*k,216*k)
      s.oval(xx,yy,220*k,220*k,0x143942,over*.94)
      s.image('name'+i,xx,yy+16*k,215*k,46*k,0,0,over)
      s.image('tech'+i,xx,yy-28*k,223*k,32*k,0,0,over)
    }
    s.image('langan',x+425*k,y+208*k,822*k)
  }
  if(game.x>17400 && game.x<20465) television(s,game,at(19260),y,k)
}

function television(s,game,x,y,k) {
  const v=Math.min(.9,k), t=game.age('tv')
  const xx=x-59*v, yy=y+308*v
  s.image('tvbody',x,y+341*v,720*v)
  const channel = clamp(Math.floor(t),0,3)
  if(channel<3) {
    const name=['snowshakes','movie6','movie4'][channel]
    s.image(name,xx,yy,429*v,318*v,0,gifFrame(name,game.time))
  } else {
    // The original contact card contained a phone, email and QR code. Use a
    // self-contained animated channel instead. No contact frame is packaged.
    s.rect(xx,yy,429*v,318*v,0xe2f4bd,1,0x94dec4)
    s.image('logo',xx,yy+50*v,343*v)
    s.image('walk',xx+Math.sin(t)*94*v,yy-83*v,86*v,122*v,0,Math.floor(t*7)%4)
  }
  s.image('tvbutton',x+230*v,y+183*v,99*v)
  const rotation=[1,2,3].reduce((a,b)=>a+ease(b,b+.3,t),0)
  s.image('tvbutton2',x+231*v,y+258*v,88*v,88*v,-rotation*.524)
}
