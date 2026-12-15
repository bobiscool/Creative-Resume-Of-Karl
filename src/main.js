import { Stage } from './stage.js'
import { Journey, clamp, groupsAt, messages, projects } from './route.js'
import { draw } from './scene.js'
import { createEarth } from './earth.js'

const $ = selector => document.querySelector(selector)
const canvas = $('canvas'), status = $('#status'), dialog = $('dialog')
const game = new Journey()
const upcoming = [
  [1050,'school'], [3800,'sea'], [8100,'shore'], [9100,'dock'],
  [10500,'bike'], [13000,'tv'], [13900,'ladder'], [14800,'flight']
]
const hover = { boxes:[], book:0, book2:0, project0:0, project1:0, project2:0 }
const drag = { x:0,y:0 }, touch = matchMedia('(pointer:coarse)').matches
const sound = new Audio()
sound.preload='none'
let stage, earth, pointer, origin, holding, last, loaded='', busy=false, failed=false
let earthTask, announced, started=false

function problem(error) {
  if(failed) return
  failed=true
  sound.pause()
  console.error(error)
  status.hidden=false
  status.textContent='场景加载失败。请检查网络和浏览器的 WebGL 支持。'
  const button=document.createElement('button')
  button.textContent='重新加载'
  button.onclick=()=>location.reload()
  status.append(button)
}
function advance(distance) {
  if(dialog.open || busy || failed) return
  game.move(distance)
  if(game.x >= 19700 && !sound.src) {
    sound.src='flight.mp3'
    sound.volume=.5
    sound.preload='auto'
  }
}
function point(e) {
  return { x:e.clientX*stage.w/innerWidth, y:(innerHeight-e.clientY)*stage.h/innerHeight }
}
function hit() {
  return pointer && hover.boxes.find(b=>Math.abs(pointer.x-b.x)<b.w*.5 && Math.abs(pointer.y-b.y)<b.h*.5)
}
function openProject(index) {
  const [title, tech, text] = projects[index]
  $('#project').textContent=title
  $('strong').textContent=tech
  $('dialog p').textContent=text
  holding=false
  dialog.showModal()
}
function controls() {
  for(const [i,project] of projects.entries()) {
    const button=document.createElement('button')
    button.textContent=project[0]
    button.onclick=()=>openProject(i)
    $('#works').append(button)
  }
  addEventListener('resize',()=>stage.resize())
  addEventListener('keydown', e=>{
    if(e.target instanceof HTMLButtonElement || dialog.open || e.altKey || e.ctrlKey || e.metaKey) return
    if(e.code==='Space') {
      e.preventDefault()
      if(!e.repeat) { holding=true; advance(50) }
    }
  })
  addEventListener('keyup',e=>{ if(e.code==='Space') holding=false })
  addEventListener('blur',()=>{ holding=false; origin=null })
  addEventListener('wheel', e=>{
    if(e.ctrlKey || dialog.open) return
    e.preventDefault()
    if(e.deltaY) advance(e.deltaMode ? Math.sign(e.deltaY)*50 : clamp(e.deltaY,-100,100))
  }, { passive:false })
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    pointer=point(e)
    origin={ ...pointer, distance:0 }
  }
  canvas.onpointermove=e=>{
    const next=point(e)
    if(origin && pointer) {
      const dx=next.x-pointer.x, dy=next.y-pointer.y
      origin.distance+=Math.hypot(dx,dy)
      if(game.age('flight')>70) {
        drag.x+=dx*.006
        drag.y=clamp(drag.y-dy*.006,-1.1,1.7)
      } else if(e.pointerType!=='mouse') advance((Math.abs(dx)>Math.abs(dy)?-dx:dy)*2)
    }
    pointer=next
  }
  canvas.onpointerup=e=>{
    pointer=point(e)
    const item=hit()
    if(origin?.distance<12 && item?.project!=null) openProject(item.project)
    origin=null
  }
  canvas.onpointercancel=canvas.onpointerleave=()=>{ pointer=null; origin=null }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    problem(new Error('WebGL context lost'))
  })
  document.addEventListener('visibilitychange',()=>{
    last=null
    if(document.hidden) sound.pause()
    else if(started && !sound.ended) sound.play().catch(()=>{})
  })
  $('#again').onclick=()=>location.reload()
}
async function prepare(groups) {
  busy=true
  loaded=groups.join()
  const timer=setTimeout(()=>{
    status.hidden=false
    status.textContent='场景加载中…'
  },750)
  try {
    await stage.prepare(groups)
  } finally {
    clearTimeout(timer)
    status.hidden=true
    busy=false
  }
}
function frame(now) {
  try { renderFrame(now) } catch(error) { problem(error) }
}
function renderFrame(now) {
  if(failed) return
  const dt=last==null?0:clamp((now-last)/1000,0,.08)
  last=now
  if(!dialog.open && !document.hidden) {
    if(holding) advance(dt*980)
    if(!busy) game.tick(dt)
    const flight=game.age('flight')
    if(upcoming.length && game.x >= upcoming[0][0]) stage.warm(upcoming.shift()[1])
    const groups=flight>54 ? ['flight'] : flight>12 ? ['start','flight'] : groupsAt(game.x)
    if(groups.join()!==loaded) prepare(groups).catch(problem)
    if(game.x>=22100 && !earthTask) {
      earthTask=createEarth(stage).then(scene=>{earth=scene}).catch(problem)
    }
    if(flight>=0 && !started) {
      started=true
      sound.play().catch(()=>{})
    }
    if(flight>=82) $('#end').hidden=false
    if(game.message!==announced && game.message) {
      announced=game.message
      $('#caption').textContent=messages[announced.id]
    }
    const item=hit()
    canvas.style.cursor=flight>=70?(origin?'grabbing':'grab'):item?'pointer':'default'
    for(const key of ['book','book2','project0','project1','project2']) {
      hover[key]=clamp(hover[key]+(item?.key===key?1:-1)*dt*5)
    }
    draw(stage,game,hover,earth,drag,touch)
    $('#works').hidden=!hover.boxes.some(b=>b.project!=null && b.x>0 && b.x<stage.w)
  }
  requestAnimationFrame(frame)
}

async function start() {
  stage=new Stage(canvas)
  controls()
  let progress=0
  const loading=()=> {
    if(failed || status.hidden) return
    const {w,h,cx}=stage
    progress=Math.min(.94,progress+(1-progress)*.073)
    const width=Math.min(w*.7,510)
    stage.rect(cx,h/2,w,h,0xcce6b2,1,0x95dec4)
    stage.rect(cx,h*.5,width,18,0x387159)
    stage.rect(cx-(1-progress)*width/2,h*.5,width*progress,12,0xfbce3e)
    stage.image('laosiji',cx+width*(progress-.5),h*.5+43,142)
    stage.flush()
    requestAnimationFrame(loading)
  }
  loading()
  await prepare(['start'])
  status.hidden=true
  stage.warm('fields')
  requestAnimationFrame(frame)
}
start().catch(problem)
