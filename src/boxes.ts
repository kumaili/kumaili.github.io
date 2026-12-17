// The Simamm page. One box is drawn flat, folded, laid on a sheet, packed, loaded and quoted. The shapes and counts come from box.json.
import data from './box.json'
import {faces,look,tone,type Panel,type V3} from './fold'
import {teller} from './teller'
const {box,kinds}=data,panels=box.panels as Panel[],INK='#12110f',PAPER='#fffdf3',BLUE='#314aff',ORANGE='#ff683b',GOLD='#ffda24'
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,mix=(a:number,b:number,t:number)=>a+(b-a)*t
// What the camera and the props do in each scene. across = millimetres from side to side.
const keys=['part','tip','yaw','across','body','sheet','stack','load','paper','draw'] as const
type State=Record<typeof keys[number],number>
const rest:State={part:1,tip:.98,yaw:-.62,across:235,body:1,sheet:0,stack:0,load:0,paper:0,draw:1}
const scenes:State[]=[
  rest,
  {...rest,part:0,tip:0,yaw:0,across:430},
  {...rest,yaw:2*Math.PI-.62},
  {...rest,part:0,tip:0,yaw:0,across:1120,sheet:1},
  {...rest,body:0,stack:1,across:1060},
  {...rest,body:0,load:1,across:11800,yaw:-.78,tip:1.02},
  {...rest,body:0,paper:1},
]
function word(g:CanvasRenderingContext2D,s:string,x:number,y:number,z:number,align:CanvasTextAlign='center'){
  g.font=`${z}px Anton,sans-serif`;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';g.strokeStyle=PAPER;g.lineWidth=z*.26;g.strokeText(s.toUpperCase(),x,y);g.fillStyle=INK;g.fillText(s.toUpperCase(),x,y)
}
function story(root:HTMLElement,reduce:MediaQueryList){
  const bench=root.querySelector<HTMLElement>('.bench')!,canvas=bench.querySelector('canvas')!,button=bench.querySelector('button')!,cards=Array.from(root.querySelectorAll<HTMLElement>('article')),g=canvas.getContext('2d')!
  let w=0,h=0,scene=0,since=-1e6,frame=0,now:State={...rest},from:State=now
  const area=()=>w>h&&w>900?{x:w*.385,y:h*.07,w:w*.585,h:h*.86}:{x:w*.04,y:70,w:w*.92,h:h*.54-70}
  const path=(p:number[][]|V3[])=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}
  // A plain block seen from the same angle as the box, with lines for the things it's made of
  const block=(at:V3,size:V3,yaw:number,tip:number,put:(p:V3)=>[number,number],fill:string,lines:[number,number,number],thin:number)=>{
    const [x,y,z]=at,[l,d,t]=size,c=(a:number,b:number,e:number)=>put(look([x+a*l,y+b*d,z+e*t],yaw,tip))
    const side=Math.sin(yaw)>0
    const shown:[(a:number,b:number)=>[number,number],number,number,number][]=[[(a,b)=>c(a,1,b),lines[0],lines[2],.82],[(a,b)=>c(side?1:0,a,b),lines[1],lines[2],.66],[(a,b)=>c(a,b,1),lines[0],lines[1],1]]
    for(const [f,nu,nv,k] of shown){
      path([f(0,0),f(1,0),f(1,1),f(0,1)]);g.fillStyle=fill;g.fill();g.fillStyle=`rgba(18,17,15,${(1-k)*.8})`;g.fill()
      g.strokeStyle=INK;g.lineWidth=thin;g.beginPath();for(let i=1;i<nu;i++){g.moveTo(...f(i/nu,0));g.lineTo(...f(i/nu,1))}for(let i=1;i<nv;i++){g.moveTo(...f(0,i/nv));g.lineTo(...f(1,i/nv))}g.stroke()
      path([f(0,0),f(1,0),f(1,1),f(0,1)]);g.lineWidth=Math.max(thin,2);g.stroke()
    }
  }
  const paint=(time:number)=>{
    const still=reduce.matches,t=still?1e6:time-since,u=ease(clamp(t/1300)),to=scenes[scene]
    for(const k of keys)now[k]=mix(from[k],to[k],u)
    const a=area(),cx=a.x+a.w/2,cy=a.y+a.h/2,z=clamp(a.w*.034,16,32),late=(ms:number,d=450)=>still?1:ease(clamp((t-ms)/d))
    const tall=Math.min(a.w,a.h*1.15),k=tall/now.across,sway=still?0:Math.sin(time/1900)*.12*now.tip*clamp(t/1500)
    const draw=(yaw:number,tip:number,part:number,size:number,at:[number,number],spin:number,only=1)=>{
      const f=faces(panels,part,yaw,tip),pts=f.flatMap(v=>v.at),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),mx=(Math.min(...xs)+Math.max(...xs))/2,my=(Math.min(...ys)+Math.max(...ys))/2
      g.save();g.translate(...at);g.rotate(spin);g.scale(size*only,size*only)
      for(const v of f){path(v.at.map(p=>[p[0]-mx,p[1]-my]));g.fillStyle=tone(v,panels[v.i].hole!=null);g.fill();if(part>.02){g.lineJoin='round';g.lineWidth=2.4/size;g.strokeStyle=INK;g.stroke()}}
      if(part<=.02||now.sheet>.5){g.lineCap='round';g.globalAlpha*=clamp(1-part*8)
        for(const [set,c,dash] of [[box.crease,BLUE,[5,3.5]],[box.cut,INK,[]]] as [number[][],string,number[]][]){g.strokeStyle=c;g.lineWidth=(size>.9?2.6:1.5)/size;g.setLineDash(dash);g.beginPath();for(const [x,y,X,Y] of set){g.moveTo(x-mx,y-my);g.lineTo(X-mx,Y-my)}g.stroke()}g.setLineDash([])}
      g.restore()
    }
    if(now.sheet>.01){
      const s=box.sheet,x0=cx-s.w*k/2,y0=cy-s.h*k/2,W=Math.max(...s.at.map(p=>p[0]))+box.w,H=Math.max(...s.at.map(p=>p[1]))+box.h,ox=(s.w-W)/2,oy=(s.h-H)/2
      g.save();g.globalAlpha=now.sheet;g.fillStyle=INK;g.fillRect(x0+7,y0+7,s.w*k,s.h*k);g.fillStyle=PAPER;g.fillRect(x0,y0,s.w*k,s.h*k);g.lineWidth=3;g.strokeStyle=INK;g.strokeRect(x0,y0,s.w*k,s.h*k)
      s.at.forEach(([x,y],i)=>{const on=scene===3?late(500+i*130,380):1;if(on>.01)draw(0,0,0,k,[x0+(ox+x+box.w/2)*k,y0+(oy+y+box.h/2)*k],0,on)})
      g.restore();if(scene===3&&late(1900)>.02){g.globalAlpha=late(1900);word(g,'40 in',cx,y0-z*.9,z);word(g,'28 in',x0+s.w*k-z*1.4,y0+s.h*k+z*1.1,z);g.globalAlpha=1}
    }
    if(now.body>.01&&now.sheet<.99){g.save();g.globalAlpha=now.body*(1-now.sheet);draw(now.yaw+sway,now.tip,now.part,k,[cx,cy],0);g.restore()}
    if(scene===1){const b=late(1200);if(b>.02){g.globalAlpha=b;word(g,`${Math.round(box.w)} mm`,cx,cy+box.h*k/2+z*1.1,z);word(g,`${Math.round(box.h)} mm`,cx+box.w*k/2+z*2.1,cy,z);g.globalAlpha=1}}
    if(now.stack>.01){
      const [l,d,t3]=box.carton.outer as V3,yaw=-.62+sway*.6,tip=.98,fill=late(700,1500),mid=look([l/2,d/2,t3/2],yaw,tip),put=(p:V3):[number,number]=>[cx+(p[0]-mid[0])*k,cy+(p[1]-mid[1])*k],lid=late(2500,600)
      g.save();g.globalAlpha=now.stack
      const half=l/2
      if(lid<1)for(const i of [0,1])block([i*half+8,10,0],[half-16,d-20,Math.max(4,(t3-20)*fill)],yaw,tip,put,'#ffb48f',[1,1,Math.max(1,Math.round(26*fill))],1)
      if(lid>0){g.globalAlpha=now.stack*lid;block([0,0,0],[l,d,t3],yaw,tip,put,'#d9a86c',[1,1,1],2);const p=put(look([l/2,0,t3],yaw,tip)),q=put(look([l/2,d,t3],yaw,tip));g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke()}
      g.restore();const low=Math.max(...[[0,0,0],[l,0,0],[0,d,0],[l,d,0]].map(p=>put(look(p as V3,yaw,tip))[1]));if(scene===4&&late(900)>.02){g.globalAlpha=late(900);word(g,`${Math.round(box.carton.pcs*fill).toLocaleString('en-GB')} boxes`,cx,Math.min(a.y+a.h-z,low+z*1.9),z*1.3);g.globalAlpha=1}
    }
    if(now.load>.01){
      const [L,D,H]=box.load.inner as V3,yaw=now.yaw,tip=now.tip,kk=Math.min(k,a.w/(L*Math.cos(yaw)+D*Math.abs(Math.sin(yaw)))*.98),mid=look([L/2,D/2,H/2],yaw,tip),put=(p:V3):[number,number]=>[cx+(p[0]-mid[0])*kk,cy+(p[1]-mid[1])*kk]
      const [x,y,nx,ny,nz,l,d,t3]=box.load.blocks[0],walls=scene===5?Math.round(nx*late(900,3600)):nx
      const edge=(list:V3[])=>{g.beginPath();list.forEach((p,i)=>{const q=put(look(p,yaw,tip));if(i)g.lineTo(...q);else g.moveTo(...q)});g.stroke()}
      g.save();g.globalAlpha=now.load;path([[0,0,0],[L,0,0],[L,D,0],[0,D,0]].map(p=>put(look(p as V3,yaw,tip))));g.fillStyle='#8f86f0';g.fill()
      g.strokeStyle=INK;g.lineWidth=3;edge([[0,0,0],[L,0,0],[L,0,H],[0,0,H],[0,0,0]]);edge([[L,0,0],[L,D,0],[L,D,H],[L,0,H]])
      if(walls)block([x,y,0],[walls*l,ny*d,nz*t3],yaw,tip,put,'#e0ae72',[walls,ny,nz],.9)
      g.lineWidth=3;g.strokeStyle=INK;edge([[0,D,0],[0,D,H],[L,D,H],[L,D,0],[0,D,0]]);edge([[0,0,0],[0,D,0],[0,D,H],[0,0,H],[0,0,0]])
      g.restore();const low=Math.max(...[[0,D,0],[L,D,0]].map(p=>put(look(p as V3,yaw,tip))[1]))
      if(scene===5&&late(700)>.02){g.globalAlpha=late(700);word(g,`${(walls*ny*nz*box.carton.pcs).toLocaleString('en-GB')} boxes`,cx,Math.min(a.y+a.h-z,low+z*2),z*1.5);g.globalAlpha=1}
    }
    if(now.paper>.01){
      const W=Math.min(a.w*.74,a.h*.74),H=W*1.2,x=cx-W/2,y=mix(h+40,cy-H/2,now.paper),q=W/20
      g.save();g.translate(x+W/2,y+H/2);g.rotate(-.025);g.translate(-W/2,-H/2);g.fillStyle=INK;g.fillRect(8,8,W,H);g.fillStyle=PAPER;g.fillRect(0,0,W,H);g.lineWidth=3;g.strokeStyle=INK;g.strokeRect(0,0,W,H)
      g.fillStyle=INK;g.textBaseline='middle';g.textAlign='left';g.font=`${q*1.9}px Anton,sans-serif`;g.fillText('QUOTATION',q*1.3,q*2.1);g.font=`700 ${q*.78}px "Space Mono",monospace`
      g.fillText(`${box.load.boxes.toLocaleString('en-GB')} burger boxes`,q*1.3,q*4.1)
      ;['Board','Printing','Die cutting','Pasting','Cartons','Freight'].forEach((s,i)=>{const yy=q*(6.3+i*2.1),on=late(900+i*230,300);g.fillStyle=INK;g.fillRect(q*1.3,yy+q*1.02,W-q*2.6,1.5);g.fillText(s,q*1.3,yy);g.fillRect(W-q*1.3-q*5.4*on,yy-q*.5,q*5.4*on,q)})
      const yy=q*20.1,on=late(2500,400);g.font=`${q*1.6}px Anton,sans-serif`;g.fillStyle=INK;g.fillText('TOTAL',q*1.3,yy);g.fillStyle=GOLD;g.fillRect(W-q*1.3-q*7.4*on,yy-q,q*7.4*on,q*2);g.fillStyle=INK;g.fillRect(W-q*1.3-q*6.8*on,yy-q*.55,q*6.2*on,q*1.1);g.restore()
    }
    return !still&&(t<5200||now.tip>.1&&t<14000)
  }
  const loop=(time:number)=>{frame=0;if(!w)return;const d=canvas.width/w;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);if(paint(time))wake()}
  function wake(){if(!frame&&w&&!document.hidden)frame=requestAnimationFrame(loop)}
  const go=(s:number)=>{if(s===scene&&since>0)return;from={...now};scene=s;since=performance.now();canvas.dataset.scene=String(s);wake()}
  root.classList.add('on');bench.hidden=false
  const follow=teller(cards,button,go,()=>scene,reduce)
  const size=()=>{const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(r.width===w&&r.height===h)return;w=r.width;h=r.height;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);follow();wake()}
  new ResizeObserver(size).observe(canvas);size();document.addEventListener('visibilitychange',wake);reduce.addEventListener('change',wake);document.fonts.load('40px Anton').then(wake)
}
// Nine costings in 10,202 didn't match. They're scattered by chance, not by when they happened.
function proof(c:HTMLCanvasElement){
  const g=c.getContext('2d')!,total=10202,odd=new Set([611,1847,2960,4105,5033,6391,7478,8620,9754])
  const draw=()=>{const r=c.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,2),cols=Math.ceil(Math.sqrt(total*r.width/r.height)),s=r.width/cols;c.width=r.width*d;c.height=r.height*d;g.setTransform(d,0,0,d,0,0)
    for(const pass of [0,1])for(let i=0;i<total;i++)if(odd.has(i)===!!pass){g.beginPath();g.arc((i%cols+.5)*s,(Math.floor(i/cols)+.5)*s,pass?Math.max(5,s*.9):s*.32,0,7);g.fillStyle=pass?ORANGE:PAPER;g.fill();if(pass){g.lineWidth=2;g.strokeStyle=INK;g.stroke()}}}
  new ResizeObserver(draw).observe(c);draw()
}
// Each small box opens flat and folds itself again when you look at it
function kind(li:HTMLElement,reduce:MediaQueryList){
  const k=kinds.find(v=>v.t===li.dataset.kind)!,p=k.panels as Panel[],svg=li.querySelector('svg')!,poly=Array.from(svg.querySelectorAll('polygon'))
  let frame=0,start=0
  const view=(part:number,tip:number,yaw:number)=>{const f=faces(p,part,yaw,tip),pts=f.flatMap(v=>v.at),x=pts.map(v=>v[0]),y=pts.map(v=>v[1]),x0=Math.min(...x),y0=Math.min(...y),W=Math.max(...x)-x0,H=Math.max(...y)-y0,m=Math.max(W,H)*1.12
    svg.setAttribute('viewBox',`${x0+W/2-m/2} ${y0+H/2-m/2} ${m} ${m}`);f.forEach((v,i)=>{poly[i].setAttribute('points',v.at.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' '));poly[i].setAttribute('fill',tone(v,p[v.i].hole!=null))})}
  const step=(t:number)=>{start||=t;const q=(t-start)/3000,u=q<.3?1-ease(q/.3):q<.5?0:ease(clamp((q-.5)/.5));view(u,.98*u,-.62*u);if(q<1)frame=requestAnimationFrame(step);else{frame=0;start=0}}
  const play=()=>{if(!frame&&!reduce.matches)frame=requestAnimationFrame(step)}
  li.addEventListener('pointerenter',play);li.addEventListener('click',play)
  return play
}
export function mount(root:HTMLElement){
  const reduce=matchMedia('(prefers-reduced-motion:reduce)')
  story(root,reduce)
  document.querySelectorAll<HTMLCanvasElement>('[data-proof]').forEach(proof)
  const plays=new Map(Array.from(document.querySelectorAll<HTMLElement>('[data-kind]'),(li,i)=>[li,[kind(li,reduce),i] as const]))
  const seen=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){const [play,i]=plays.get(e.target as HTMLElement)!;seen.unobserve(e.target);setTimeout(play,(i%4)*180)}}),{threshold:.6})
  plays.forEach((_,li)=>seen.observe(li))
}
