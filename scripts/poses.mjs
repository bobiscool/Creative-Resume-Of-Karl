// Hand-drawn cutout poses. All the joints below are expressed relative to
// the 185-unit walk cycle. In this file Y points down, as in SVG.
const tau = Math.PI*2
const shirt='#e4f3f3', skin='#f2b196', hair='#81495b'
const pants=['#353145','#48435c']
const round=(points,color,width)=>`<path d="M${points.join(' L')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const shape=(d,fill)=>`<path d="${d}" fill="${fill}"/>`
const frontHead=`
  <path fill="${skin}" d="M-25 -55 Q-8 -66 24 -60 Q32 -32 27 -7 Q26 4 14 4 L-22 2 Q-27 -5 -27 -14 C-42 -16 -34 -38 -25 -30Z"/>
  <path fill="${hair}" d="M-30 -30 Q-35 -36 -33 -62 Q-31 -74 -14 -76 Q24 -81 30 -69 L43 -67 Q32 -44 -12 -51 L-16 -43 L-22 -25 Q-25 -32 -30 -30"/>
  ${circle(-4,-31,3.1,'#463f49')}${circle(21,-31,3.1,'#463f49')}
  ${round([[5,-14],[14,-14]],'#ce6760',2.6)}`
const shoe=(x,y)=>shape(`M${x-7} ${y-6}h11l11 5q4 5-4 5h-18z`,'#243047')
function wheel(x,y,a) {
  return `<g transform="translate(${x} ${y}) rotate(${a})">
    <circle r="43" stroke="#233944" stroke-width="7" fill="none"/>
    <circle r="38.8" stroke="#f5edd9" stroke-width="2.4" fill="none"/>
    ${Array.from({length:8},(_,i)=>`<path transform="rotate(${i*22.5})" stroke="#d7ebea" stroke-width="1.1" d="M-39 0H39"/>`).join('')}
    ${circle(0,0,6,'#233944')}${circle(0,0,2.5,'#eeae48')}
    <rect x="-1.5" y="-34" width="3" height="9" rx="1" fill="#fec147"/></g>`
}
function leg(angle,side) {
  const hip=[-28,128], foot=[4+18*Math.cos(angle),183+18*Math.sin(angle)]
  const dx=foot[0]-hip[0],dy=foot[1]-hip[1]
  const d=Math.hypot(dx,dy), bend=Math.sqrt(Math.max(0,44*44-d*d/4))
  const knee=[hip[0]+dx/2+bend*dy/d,hip[1]+dy/2-bend*dx/d]
  return round([hip,knee,foot],pants[side],12) + shoe(...foot)
    + round([[foot[0]-5,foot[1]+5],[foot[0]+12,foot[1]+5]],'#182d34',3)
}
export function rider(frame, parked=false) {
  const a=frame*tau/24, bob=Math.sin(a*2)*1.4
  return `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="480" viewBox="-135 0 270 240">
    ${wheel(-78,192,frame*15)}${wheel(78,192,frame*15)}
    ${parked?'':leg(a+Math.PI,0)}
    ${round([[-78,192],[-28,137],[4,188],[-78,192]],'#c34030',5)}
    ${round([[-33,128],[-26,142],[50,138],[4,188],[-26,142]],'#ea6039',7)}
    ${round([[78,192],[46,128]],'#da462a',6)}
    ${round([[46,128],[41,110],[53,106]],'#cee0de',5)}
    ${round([[40,108],[54,106]],'#263d46',6)}
    ${round([[-48,132],[-15,132]],'#283b48',8)}
    ${round([[4,188],[-78,192]],'#29404d',8)}
    ${circle(4,188,13,'#2d4856')}${circle(4,188,9,'#f7db98')}
    ${round([[4,188],[4+18*Math.cos(a),188+18*Math.sin(a)]],'#243047',3)}
    ${circle(56,131,6,'#ffdf79')}
    ${parked?round([[4,188],[-14,188]],'#243047',3):seated(a,bob)}
  </svg>`
}
function seated(a,bob) {
  return `${leg(a,1)}
    ${round([[1,85],[18,110],[52,105]],'#db947e',10)}
    <g transform="translate(0 ${bob})">
      ${shape('M-38 119 L-30 80 Q-14 68 3 77 L10 94 L3 121 L-8 133 L-35 134Z',pants[1])}
      ${shape('M-42 119 L-32 81 Q-25 66 3 76 L11 92 L6 124 Q-16 129 -42 119',shirt)}
      ${shape('M-2 78L7 80L5 85L8 114L1 118L-3 112L2 85Z','#cf6576')}
      <g transform="translate(-8 80) rotate(5)">${frontHead}</g>
      ${round([[-23,91],[-2,115],[41,107]],skin,12)}
      ${shape('M-34 92Q-30 76 -19 80L-8 94L-22 105Z','#d7edef')}
      ${circle(42,107,6.6,skin)}
    </g>`
}

// Each hand or foot stays planted for a half cycle, then advances two rungs.
function grip(step) {
  const u=step%2
  if(u<1) return u
  const f=u-1
  return u-2*f*f*(3-2*f)
}
export function climber(frame, free=false) {
  const phase=frame/10
  const limbs=[-1,1].map((side,i)=>{
    const footY=184+44*grip(phase+i)
    const handY=52+44*grip(phase+1-i)
    const knee=[side*(23+(footY-184)*.25),169+(footY-184)*.38]
    return round([[side*15,151],knee,[side*23,footY]],pants[i],13)
      +round([[side*23,footY-1],[side*23,footY+3]],'#202d40',16)
      +(free && i===1?'':round([[side*20,110],[side*41,108+(handY-86)*.7],[side*39,handY]],skin,12)
      +circle(side*39,handY,7,skin))
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="520" viewBox="-65 0 130 260">
    ${limbs}
    ${shape('M-23 136Q-27 160 -14 161H15Q28 160 22 136Z','#3c364e')}
    ${shape('M-24 100L-38 111L-28 124L-21 119L-23 146Q0 151 23 146L21 119L28 124L38 111L24 100Z',shirt)}
    ${shape('M-17 107Q0 113 17 107L14 112H-14Z','#bcdfe0')}
    <g transform="translate(${Math.sin(phase*Math.PI)*3} 0)">
      ${circle(-29,80,7,skin)}${circle(29,80,7,skin)}
      ${shape('M-30 69 Q-27 102 -17 103 H16Q28 101 30 69Z',skin)}
      ${shape('M-31 80L-35 47L-43 39L-30 38Q-16 22 19 31Q36 34 33 63L29 84L19 81L15 91Q-5 95 -22 88Z',hair)}
      ${shape('M-30 50Q-25 30 11 35Q-17 33 -30 50','#93586b')}
    </g>
  </svg>`
}

// In-flight poses use the same shoulder, hip and pedal coordinates as rider().
// The bicycle stays in world space while the feet arc over the saddle.
export function hop(frame) {
  const u=frame/16
  const v=u*u*(3-2*u), target=(x,y)=>x+(y-x)*v
  const tuck=Math.sin(u*Math.PI)
  const hip=[target(0,-28),target(174,128)-6*tuck]
  const legAt=(side,end)=>{
    const foot=[target((side?1:-1)*18,end)+(side?20:-23)*tuck,target(232,183)-27*tuck]
    const [x,y]=hip
    const knee=[(x+foot[0])/2+17*tuck+v*19,(y+foot[1])/2-(side?16:1)*v]
    return round([hip,knee,foot],pants[side],12)+shoe(...foot)
  }
  const reach=side=>round([[target(side?-20:16,side?-23:1),target(146,91)],
    [target(side?-27:25,side?-2:18)+17*tuck,target(163,114)-12*tuck],
    [target(side?-29:29,side?41:52)+18*tuck,target(179,106)-20*tuck]],side?skin:'#db947e',11)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="510" viewBox="-75 -15 150 255">
    ${legAt(0,-14)}${legAt(1,22)}${reach(0)}
    <g transform="translate(${target(0,-8)} ${target(133,80)}) rotate(${12*v+7*tuck})">
      ${shape('M-23 30H22L23 47Q0 54 -23 48Z',pants[1])}
      ${shape('M-26 41L-21 4Q-8 -5 16 1L22 10L21 44Q-3 48 -26 41',shirt)}
      ${shape('M7 2H16L14 8L18 34L12 39L7 34L10 8Z','#cf6576')}
      ${frontHead}
    </g>${reach(1)}
  </svg>`
}
