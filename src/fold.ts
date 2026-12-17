// Fold a flat drawing along its creases. Every panel hangs from its parent by one shared edge and turns about it.
export type Panel={p:number[][],up:number,h?:number[],a?:number,hole?:number}
export type V3=[number,number,number]
type Frame={r:number[],t:V3}
const apply=(f:Frame,[x,y,z]:V3):V3=>[0,1,2].map(i=>f.r[i*3]*x+f.r[i*3+1]*y+f.r[i*3+2]*z+f.t[i]) as V3
export function fold(panels:Panel[],part:number):V3[][]{
  const done:Frame[]=[]
  const frame=(i:number):Frame=>{
    if(done[i])return done[i]
    const p=panels[i]
    if(p.hole!=null&&p.hole>=0)return done[i]=frame(p.hole)
    if(p.up<0||!p.h)return done[i]={r:[1,0,0,0,1,0,0,0,1],t:[0,0,0]}
    const up=frame(p.up),[ax,ay,bx,by]=p.h,l=Math.hypot(bx-ax,by-ay),u=(bx-ax)/l,v=(by-ay)/l,q=p.a!*part*Math.PI/180,c=Math.cos(q),s=Math.sin(q),k=1-c
    const turn=[c+u*u*k,u*v*k,v*s,u*v*k,c+v*v*k,-u*s,-v*s,u*s,c]
    const r=[0,1,2].flatMap(i=>[0,1,2].map(j=>[0,1,2].reduce((n,m)=>n+up.r[i*3+m]*turn[m*3+j],0)))
    const moved=apply({r:turn,t:[0,0,0]},[ax,ay,0])
    return done[i]={r,t:apply(up,[ax-moved[0],ay-moved[1],-moved[2]])}
  }
  return panels.map((p,i)=>p.p.map(([x,y])=>apply(frame(i),[x,y,0])))
}
// Look at it: turn about the upright, then tip. tip 0 is straight down on the drawing.
export const look=([x,y,z]:V3,yaw:number,tip:number):V3=>{const c=Math.cos(yaw),s=Math.sin(yaw),X=x*c-y*s,Y=x*s+y*c,C=Math.cos(tip),S=Math.sin(tip);return [X,Y*C-z*S,Y*S+z*C]}
export type Face={i:number,at:V3[],front:boolean,light:number,far:number}
export function faces(panels:Panel[],part:number,yaw:number,tip:number):Face[]{
  return fold(panels,part).map((p,i)=>{
    const at=p.map(q=>look(q,yaw,tip)),[a,b]=at,c=at[at.length-1],u=b.map((v,k)=>v-a[k]),v=c.map((w,k)=>w-a[k])
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1
    // the drawing's printed side is underneath once it folds up, so the outside faces away from +z
    return {i,at,front:n[2]*winding(panels[i].p)<0,light:Math.abs(n[0]*-.35+n[1]*-.45+n[2]*.82)/l,far:at.reduce((s,q)=>s+q[2],0)/at.length+(panels[i].hole!=null?.4:0)}
  }).sort((a,b)=>a.far-b.far)
}
const winding=(p:number[][])=>Math.sign(p.reduce((s,[x,y],i)=>{const [X,Y]=p[(i+1)%p.length];return s+x*Y-X*y},0))||1
const OUT=[255,104,59],IN=[255,243,214]
export const tone=(f:Face,hole:boolean)=>{const c=hole?[18,17,15]:f.front?OUT:IN,k=hole?1:.62+.38*f.light;return `rgb(${c.map(v=>Math.round(v*k)).join(',')})`}
