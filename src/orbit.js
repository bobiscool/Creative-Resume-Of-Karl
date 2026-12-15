import { cue,beat } from './score.js'
import { mix, ease } from './route.js'

// A tilted circular orbit seen in projection. sin(phase) provides depth,
// so the far side can be painted before the opaque Earth. The nose follows
// the tangent of the projected path.
export function camera(w,t) {
  const near=Math.max(w*2.7,2900), far=Math.min(265,w*.307)
  const pull=.32*ease(42,cue.curve,t)+.68*ease(cue.curve,cue.orbit,t)
  const radius=near*Math.pow(far/near,pull)
  const edge=mix(-near*.065,103,ease(36.5,cue.horizon,t))
    +115*ease(cue.horizon,cue.curve,t)+95*ease(cue.curve,cue.tank,t)
    +(480+far-313)*ease(68.7,cue.orbit,t)
  return { radius, y:edge-radius, pull }
}
export function orbit(w,t) {
  const age=Math.max(0,t-cue.orbit)
  const a=Math.min(416,w*.397), b=a*.39
  const phase=(age-.8*(1-Math.exp(-age/.8)))*2*Math.PI/(48*beat)
  const c=Math.cos(phase), z=Math.sin(phase)
  const cs=Math.cos(.21), sn=Math.sin(.21)
  const dx=a*c*cs+b*z*sn, dy=b*z*cs-a*c*sn
  const vx=-a*z*cs+b*c*sn, vy=b*c*cs+a*z*sn
  const size=Math.min(.132,w/4810)*(1+z*.24)
  return {x:w/2+dx,y:480+dy,behind:z<0,scale:size,angle:Math.atan2(-vx,vy)}
}
