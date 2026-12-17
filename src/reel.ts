// What every full-screen story shares: the canvas, the camera, the cuts between scenes, and the string that ties the words to the picture.
import {teller} from './teller'
import {STRING,clamp,ease,mix,paper,rand,thread,type Tools} from './paper'
export * from './paper'
export type Pen=Tools&{
  g:CanvasRenderingContext2D,w:number,h:number,wide:boolean,still:boolean
  /** Milliseconds since the page opened, for anything that keeps moving. Stands still when motion is reduced. */
  time:number
  /** Milliseconds since this scene began. */
  t:number,scene:number
  /** The part of the canvas the cards leave free. */
  x:number,y:number,W:number,H:number
  /** A good size for labels. */
  z:number
  /** How much of a set of scenes is on screen, 0 to 1. */
  on:(...scenes:number[])=>number
  /** 0 to 1, starting ms after the scene does. */
  late:(ms:number,long?:number)=>number
  /** Draw something nearer or further than the rest. 0 doesn't move with the camera at all, 1 is normal, more is closer. */
  depth:(d:number,draw:()=>void)=>void
  /** Where a point in the picture is on the screen. */
  where:(x:number,y:number)=>[number,number]
  /** Where the string from the marked words ends, ms after the scene starts. */
  tie:(x:number,y:number,ms?:number)=>void
}
/** Keyframes for the camera: when, how close, and the point it looks at as a share of the free area. */
export type Shot=[ms:number,zoom:number,x:number,y:number][]
export type Cut='tear'|'slide'|'drop'|'push'|'fade'
type Cam=[zoom:number,x:number,y:number]
export type Reel={
  shots?:Record<number,Shot>
  /** How one scene becomes the next. A tear is for a break in time. A fade keeps whatever both scenes share. */
  cut?:(from:number,to:number)=>Cut
  /** The least time, in ms, that Play gives each scene. */
  hold?:Record<number,number>
  tap?:(x:number,y:number)=>void
}
const long={tear:1100,slide:760,drop:620,push:700,fade:0}
export function reel(root:HTMLElement,names:string[],paint:(p:Pen)=>void,reduce:MediaQueryList,{shots={},cut=()=>'tear',hold={},tap}:Reel={}){
  const tale=root.querySelector('.tale')!,stage=root.querySelector<HTMLElement>('.theatre')!,canvas=stage.querySelector('canvas')!,button=stage.querySelector('button')!
  const cards=Array.from(root.querySelectorAll<HTMLElement>('.leg')),g=canvas.getContext('2d')!
  let w=0,h=0,scene=0,since=performance.now(),frame=0,seen=true,last=0,lastT=0,shown=0
  let now=cards.map((_,i)=>+(i===0)),from=now,kind:Cut='fade',cam:Cam=[1,.5,.5],camFrom:Cam=cam
  let aim=[0,0],lean=[0,0],knot:[number,number,number]|null=null
  const draw=()=>{if(!frame&&w&&seen&&!document.hidden)frame=requestAnimationFrame(tick)}
  const desk=paper(g,names,draw)
  // Scenes without their own shot push in and pull out by turns
  const film=(n:number,t:number):Cam=>{
    const s=shots[n]??(n%2?[[0,1.075,.5,.5],[9000,1.015,.5,.5]]:[[0,1.015,.5,.5],[9000,1.075,.5,.5]]) as Shot;let i=0;while(i<s.length-1&&t>=s[i+1][0])i++
    const [a,z0,x0,y0]=s[i],[b,z1,x1,y1]=s[Math.min(i+1,s.length-1)],u=b>a?(1-Math.cos(Math.PI*clamp((t-a)/(b-a))))/2:1;return [1+(mix(z0,z1,u)-1)*(w>h?1:.5),mix(x0,x1,u),mix(y0,y1,u)]
  }
  const tick=(at:number)=>{
    frame=0;if(!w)return // the page was left before this frame came round
    const still=reduce.matches,t=still?1e6:at-since,cutting=!still&&t<long[kind]&&last!==scene
    if(!still&&!cutting&&at-shown<39){draw();return}
    shown=at
    const u=ease(clamp(t/1100)),wide=w>h&&w>900
    now=from.map((v,i)=>mix(v,+(i===scene),u))
    const x=wide?w*.385:w*.04,y=wide?h*.07:70,W=wide?w*.585:w*.92,H=wide?h*.86:h*.54-70,z=clamp(W*.034,17,34),cx=x+W/2,cy=y+H/2
    const ratio=canvas.width/w;g.setTransform(ratio,0,0,ratio,0,0);g.globalAlpha=1;g.clearRect(0,0,w,h)
    const sway=still?0:Math.sin(at/3700)*.6 // the camera is in somebody's hand, so it never quite stops
    lean=lean.map((v,i)=>v+(aim[i]-v)*.08);knot=null
    // The camera can only move as far as the picture reaches, so a low zoom means a small move
    const shoot=([zoom,fx,fy]:Cam,d:number)=>{
      const k=1+(zoom-1)*d,px=clamp((.5-fx)*W*k*d-(lean[0]+sway)*9*d,-(w-cx)*(k-1),cx*(k-1)),py=clamp((.5-fy)*H*k*d-lean[1]*6*d,-(h-cy)*(k-1),cy*(k-1))
      g.translate(cx+px,cy+py);g.scale(k,k);g.translate(-cx,-cy)
    }
    const scenes=(weights:number[],t:number,scene:number,view:Cam,live=true)=>{
      g.save();const base=g.getTransform();shoot(view,1)
      const late:Pen['late']=(ms,long=600)=>still?1:ease(clamp((t-ms)/long))
      const where:Pen['where']=(a,b)=>{const m=g.getTransform();return [(m.a*a+m.c*b+m.e)/ratio,(m.b*a+m.d*b+m.f)/ratio]}
      paint({...desk.tools({w,h,at,t,still,wide,z,key:scene}),g,w,h,wide,still,time:still?4000:Math.floor(at/83.4)*83.4,t,scene,x,y,W,H,z,late,where,
        on:(...s)=>clamp(s.reduce((a,i)=>a+(weights[i]??0),0)),
        depth(d,f){const alpha=g.globalAlpha;g.save();g.setTransform(base);shoot(view,d);g.globalAlpha=alpha;f();g.restore()},
        tie(a,b,ms=700){if(live)knot=[...where(a,b),still?1:ease(clamp((t-ms)/800))]}})
      g.restore()
    }
    const want:Cam=still?[1,.5,.5]:film(scene,t);cam=kind==='fade'&&!still?want.map((v,i)=>mix(camFrom[i],v,u)) as Cam:want
    const one=(n:number)=>cards.map((_,i)=>+(i===n))
    if(cutting){
      const u=ease(clamp(t/long[kind])),ahead=scene>last,old=()=>scenes(one(last),lastT+t,last,camFrom,false),fresh=()=>scenes(one(scene),t,scene,cam)
      if(kind==='slide'){ // the camera whips along the desk to the next sheet
        const gap=w*.03,go=(ahead?1:-1)*(w+gap);g.fillStyle='#b9a983';g.fillRect(0,0,w,h)
        for(const [o,f] of [[-go*u,old],[go*(1-u),fresh]] as [number,()=>void][]){g.save();g.translate(o,0);g.beginPath();g.rect(0,0,w,h);g.save();g.shadowColor='#000000a0';g.shadowBlur=26;g.fillStyle='#fffdf6';g.fill();g.restore();g.clip();f();g.restore()}
      }else if(kind==='drop'){ // the next sheet is put down on top of this one
        old();const q=1-(1-clamp(t/long.drop))**3,s=mix(1.32,1,q);g.fillStyle=`rgba(20,14,4,${.3*q})`;g.fillRect(0,0,w,h);g.save();g.translate(w/2,h/2+(1-q)*h*.5);g.rotate((1-q)*(ahead?.11:-.11));g.scale(s,s);g.translate(-w/2,-h/2)
        g.save();g.shadowColor='#000000b0';g.shadowBlur=20+60*(1-q);g.shadowOffsetY=40*(1-q);g.fillStyle='#fffdf6';g.fillRect(-10,-10,w+20,h+20);g.restore();g.beginPath();g.rect(0,0,w,h);g.clip();fresh();g.restore()
      }else if(kind==='push'){ // straight through the picture and out into the next one
        const q=clamp(t/long.push),a=1+q*q*1.5,[kx,ky]=[x+W*camFrom[1],y+H*camFrom[2]];if(q<.62){g.save();g.translate(kx,ky);g.scale(a,a);g.translate(-kx,-ky);old();g.restore()}
        if(q>.38){const v=clamp((q-.38)/.24),s=mix(.8,1,1-(1-clamp((q-.38)/.62))**3);g.save();g.beginPath();g.arc(kx,ky,Math.hypot(w,h)*v*v+8,0,7);g.clip();g.translate(kx,ky);g.scale(s,s);g.translate(-kx,-ky);g.fillStyle='#b9a983';g.fillRect(-w,-h,w*3,h*3);fresh();g.restore()}
      }else{ // torn away
        const m=26,edge=(o:number)=>{const c=ahead?mix(w*1.12,-w*.14,u):mix(-w*.12,w*1.14,u);return Array.from({length:m+1},(_,i)=>[c+(rand(i+last*31)-.5)*w*.035+Math.sin(i*.7)*w*.012+o*(ahead?1:-1)+(rand(i+77)-.5)*Math.abs(o)*.8,-20+(h+40)*i/m])},side=ahead?w*1.3:-w*.3
        old();const sheetEdge=(o:number)=>{g.beginPath();for(const [a,b] of edge(o))g.lineTo(a,b);g.lineTo(side,h+20);g.lineTo(side,-20);g.closePath()}
        g.save();g.shadowColor='#000000a0';g.shadowBlur=30;g.fillStyle='#fffdf6';sheetEdge(-13);g.fill();g.restore()
        g.save();sheetEdge(4);g.clip();fresh();g.restore()
      }
    }else scenes(kind==='fade'&&!still?now:one(scene),t,scene,cam)
    g.setTransform(ratio,0,0,ratio,0,0);g.globalAlpha=1
    // The string runs from the marked words on the card to the thing they're about
    if(knot){
      const [kx,ky,done]=knot as [number,number,number],b=stage.getBoundingClientRect(),c=cards[scene].getBoundingClientRect(),m=(cards[scene].querySelector('mark')??cards[scene]).getBoundingClientRect()
      thread(g,wide?[c.right-b.left+z*.25,m.top+Math.min(m.height,z*1.4)/2-b.top]:[clamp(m.left+m.width/2,c.left+20,c.right-20)-b.left,c.top-b.top-z*.2],[kx,ky],done,Math.max(2.6,z*.14),STRING,still?0:Math.sin(at/900)*z*.35)
    }
    desk.finish({w,h,at,still})
    if(!still)draw()
  }
  const go=(n:number)=>{if(n===scene)return;kind=reduce.matches?'fade':cut(scene,n);from=kind==='fade'?now:cards.map((_,i)=>+(i===n));camFrom=cam;last=scene;lastT=performance.now()-since;scene=n;since=performance.now();canvas.dataset.scene=String(n);draw()}
  tale.classList.add('live');stage.hidden=false
  const follow=teller(cards,button,go,()=>scene,reduce,hold)
  const fit=()=>{const b=stage.getBoundingClientRect(),r=Math.min(devicePixelRatio||1,2);if(b.width&&(b.width!==w||b.height!==h)){w=b.width;h=b.height;canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);follow()}else if(!b.width)w=0;draw()}
  new ResizeObserver(fit).observe(stage)
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;draw()}).observe(stage)
  document.addEventListener('visibilitychange',draw)
  reduce.addEventListener('change',draw)
  // With motion reduced nothing is redrawn until something changes, and the string has to follow its card
  addEventListener('scroll',()=>{if(reduce.matches)draw()},{passive:true})
  tale.addEventListener('pointermove',e=>{const p=e as PointerEvent;if(p.pointerType==='mouse'&&w)aim=[clamp(p.clientX/w*2-1,-1),clamp(p.clientY/h*2-1,-1)]})
  if(tap)stage.addEventListener('click',e=>{if((e.target as Element).closest('button'))return;const b=stage.getBoundingClientRect();tap(e.clientX-b.left,e.clientY-b.top);draw()})
  void document.fonts.load('40px Anton').then(draw)
  fit()
}
