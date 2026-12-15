export const messages = [
  '这是我的个人技能自我测评',
  '我来自天府之国，成都。',
  '我的大学时光，从这里开始。',
  '这是我的技能表',
  '我在这里实习过。',
  '这里是我的部分作品，鼠标滑到上面，点击查看',
  '面试的最后一题，有点出乎意料。',
  '系好安全带，准备出发！'
]
export const projects = [
  ['房产数据分析', 'Python 爬虫 + 地图展示', '用 Python 整理房源数据，在地图上展示区域和价格分布。'],
  ['个人动态简历', 'HTML5 + WebGL', '手绘角色和逐帧动画串起一段旅程，结尾用 WebGL 实时渲染地球。'],
  ['纯 JS 仿网盘', 'JS + LESS', '用原生 JavaScript 和 LESS 实现文件管理界面。']
]
export const clamp = (x, low=0, high=1) => Math.max(low, Math.min(high,x))
export const mix = (a,b,v) => a+(b-a)*v
export function ease(a,b,x) {
  const t = clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
export function bounce(t) {
  t = clamp(t)
  if (t < 1/2.75) return 7.5625*t*t
  if (t < 2/2.75) return 7.5625*(t-1.5/2.75)**2+.75
  if (t < 2.5/2.75) return 7.5625*(t-2.25/2.75)**2+.9375
  return 7.5625*(t-2.625/2.75)**2+.984375
}

// Original world coordinates. Jump and bike transitions carry the player forward.
// Only the two shoreline transitions change the backward limit.
export const ladderX=20150, ladderHeight=1320, roofX=ladderX+ladderHeight
export const bikeStart=14990, bikeEnd=17450, hopSpan=230
export const birdAt=ladderX+660
export const launchAt=21800+ladderHeight
export const cues = [
  [1900,'fields',0,0], [4500,'panda',3.3,1], [6680,'school',3.1,2],
  [8000,'dive',1.2,null,300], [8700,'fish',0,3], [10200,'fish2'], [11600,'jelly'],
  [13000,'climb',.9,null,550], [14200,'tipper',2,4], [bikeStart-hopSpan,'mount',.72,null,hopSpan],
  [16200,'trailer',3,5],[bikeEnd,'dismount',.74,null,hopSpan],
  [18900,'tv',3.7,6], [birdAt,'bird',1.85], [21120+ladderHeight,'stomp',1.14,null,330], [launchAt,'flight',Infinity,7]
]
export function groupsAt(x) {
  const result = ['start']
  for (const [name,min,max] of [
    ['fields',750,6650],['school',4050,9110],['sea',6500,14350],
    ['shore',11500,14400],['dock',11500,roofX],['bike',13300,19200],['tv',16900,roofX],
    ['ladder',18400,launchAt],['flight',ladderX,launchAt]
  ]) if (x >= min && x <= max) result.push(name)
  return result
}

export class Journey {
  time=0
  x=700
  target=700
  floor=700
  next=0
  lock=2
  float=0
  stamps={}
  message=null
  age(name) { return this.time - (this.stamps[name] ?? Infinity) }
  move(distance) {
    if (this.time < this.lock) return
    const climbing = this.x>=ladderX && this.x<roofX
    const delta = climbing ? distance*.5 : distance
    const limit = climbing ? 145 : 430
    this.target = clamp(this.target + delta, Math.max(this.floor,this.x-limit), Math.min(launchAt,this.x+limit))
    if (distance>0) this.lastSwim = this.time
  }
  tick(dt) {
    this.time += dt
    this.float += ((this.time - this.lastSwim < .3 ? 1 : 0)-this.float)*Math.min(1,dt*2)
    if (this.time < this.lock) {
      if (this.carry) {
        const [x,name,duration] = this.carry
        this.x = mix(x,this.target,ease(0,duration*(['dive','climb'].includes(name) ? .68 : 1),this.age(name)))
      }
      return
    }
    this.carry = null
    const diff = this.target-this.x
    this.x += Math.sign(diff)*Math.min(Math.abs(diff), Math.max(1,Math.abs(diff)*12*dt), (this.x>=ladderX && this.x<roofX ? 335 : 1450)*dt)
    const cue = cues[this.next]
    if (!cue || this.x < cue[0]) return
    const [x,name,duration,id,distance] = cue
    this.next++
    this.stamps[name]=this.time
    if (id != null) this.message = { id, start: this.time + (name === 'trailer' ? 1 : 0) }
    if (duration) {
      this.x = this.target = x
      this.lock = this.time + duration
      if (distance) {
        this.carry = cue
        this.target = x + distance
        if(name === 'dive' || name === 'climb') this.floor = this.target
      }
    }
  }
}
