// uv.y measures distance from the nozzle down the exhaust, not from the
// centre of the billboard. Three fine jets sit on top of the external tank.
export const exhaust = `
float hash21(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float plumeNoise(vec2 p) {
  vec2 i=floor(p), u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),u.x),
             mix(hash21(i+vec2(0,1)),hash21(i+1.),u.x),u.y);
}
vec4 plume(vec2 p,float t,float vacuum,float solid,float gain) {
  float z=p.y;
  float x=2.*p.x-1.;
  vec2 flow=vec2(x*6.3,z*7.-t*9.);
  float n=plumeNoise(flow)*.65+plumeNoise(flow*2.44+vec2(t*.8,0.))*.35;
  float turb=(n-.5)*(.015+z*.45);
  float jet=sin(z*45.-.9)*(1.-z);
  float width=mix(.134,.189,solid)+z*mix(.14,.395,vacuum);
  width+=jet*.013+turb*.36;
  float a=abs(x+turb*.34)/max(.025,width);
  float end=1.-smoothstep(.38,.995,z+.34*turb);
  float core=exp(-a*a*1.9)*(1.-smoothstep(.1,.88,z+.49*turb));
  float edge=exp(-a*a*.68)*end;
  float bloom=exp(-a*a*.173)*end;
  float fade=(1.-smoothstep(.8,1.,abs(x)))*(1.-smoothstep(.89,1.,z));
  vec3 fringe=mix(vec3(.22,.57,1.),vec3(1.,.28,.05),solid);
  vec3 light=mix(vec3(.69,.9,1.),vec3(1.,.73,.18),solid);
  float pulse=(1.-solid)*.15*jet*(1.-vacuum);
  vec3 rgb=fringe*(edge*.47+bloom*.215)+light*edge*(.53+pulse)+vec3(.95,.9,.8)*core;
  float alpha=min(.995,core*.72+edge*.77+bloom*.12);
  return vec4(min(rgb*(.86+n*.33),vec3(1.)),alpha)*gain*fade;
}`
