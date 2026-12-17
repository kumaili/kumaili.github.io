// What every full-screen story shares: the canvas, the cards that steer it, cutouts, labels, and the fade between scenes.
import {teller} from './teller'
export const INK='#12110f',PAPER='#fffdf3',BLUE='#314aff',ORANGE='#ff512a',GOLD='#ffda24',PINK='#ff7eb9',GREEN='#1f9d6b',SKY='#8fd3ff'
export const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,mix=(a:number,b:number,t:number)=>a+(b-a)*t
export const rand=(n:number)=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)}
export type Pen={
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
  word:(text:string,x:number,y:number,size?:number,fill?:string,align?:CanvasTextAlign)=>void
  /** A cutout, centred on x and y. Returns its height. */
  pic:(name:string,x:number,y:number,width:number,turn?:number,flip?:boolean,tint?:string)=>number
  /** A cutout standing on y. It lands with a small bounce, ms after the scene starts. */
  stand:(name:string,x:number,y:number,width:number,ms?:number,flip?:boolean,tint?:string)=>number
  /** The same cutout side by side, all the way across, standing on y. drift moves it along. */
  strip:(name:string,y:number,width:number,drift?:number,tint?:string)=>number
  /** A marker pen: a circle drawn round something, or an arrow to it. done runs 0 to 1. */
  ring:(x:number,y:number,rx:number,ry:number,done:number,colour?:string)=>void
  arrow:(x0:number,y0:number,x1:number,y1:number,done:number,colour?:string)=>void
  shape:(points:number[][],fill?:string,line?:number,stroke?:string)=>void
  dots:(colour:string)=>void
}
export function reel(root:HTMLElement,names:string[],paint:(p:Pen)=>void,reduce:MediaQueryList,tap?:(x:number,y:number)=>void,tear:(a:number,b:number)=>boolean=()=>true){
  const tale=root.querySelector('.tale')!,stage=root.querySelector<HTMLElement>('.theatre')!,canvas=stage.querySelector('canvas')!,button=stage.querySelector('button')!
  const cards=Array.from(root.querySelectorAll<HTMLElement>('.leg')),g=canvas.getContext('2d')!
  let w=0,h=0,scene=0,since=performance.now(),frame=0,seen=true,last=0,lastT=0,push=1,shown=0
  let now=cards.map((_,i)=>+(i===0)),from=now
  const draw=()=>{if(!frame&&w&&seen&&!document.hidden)frame=requestAnimationFrame(tick)}
  const flat=new Set(names.filter(n=>n.startsWith('multan/')).map(n=>n.split('/')[1]))
  const art=new Map(names.map(n=>{const i=new Image();i.onload=draw;i.src=`/${n}.webp`;return [n.split('/')[1],i]}))
  const sheet=(a:number,b=a)=>{const c=document.createElement('canvas');c.width=Math.ceil(a);c.height=Math.ceil(b);return c}
  // Paper: fibres, specks and a few folds
  const fibre=sheet(512),weave=fibre.getContext('2d')!
  {const c=weave;c.fillStyle='#fff';c.fillRect(0,0,512,512);const d=c.getImageData(0,0,512,512);for(let i=0;i<d.data.length;i+=4){const v=255-Math.random()*20;d.data[i]=v;d.data[i+1]=v-1;d.data[i+2]=v-4}c.putImageData(d,0,0)
    for(let i=0;i<220;i++){c.strokeStyle=i%3?'#6b583a1c':'#ffffff66';c.lineWidth=.7;const a=rand(i)*512,b=rand(i+500)*512;c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+rand(i+9)*16-8,b+6,a+rand(i+20)*34-17,b+rand(i+30)*24-12);c.stroke()}}
  let paper:CanvasPattern|null=null
  // Every cutout gets a rim of white paper and a shadow, made once. Maps stay as they are.
  type Cut={c:CanvasImageSource,pad:number,w:number,h:number}
  const cuts=new Map<string,Cut>()
  const cut=(name:string,tint=''):Cut|undefined=>{
    const key=name+tint,had=cuts.get(key);if(had)return had
    const i=art.get(name);if(!i?.complete||!i.naturalWidth)return
    const iw=i.naturalWidth,ih=i.naturalHeight
    if(flat.has(name)){const k={c:i,pad:0,w:iw,h:ih};cuts.set(key,k);return k}
    const rim=Math.max(3,Math.min(9,Math.max(iw,ih)*.0085)),pad=Math.ceil(rim*3.4),a=sheet(iw+pad*2,ih+pad*2),c=a.getContext('2d')!
    for(let k=0;k<18;k++){const r=rim*(.8+rand(k+iw)*.4),u=k*Math.PI/9;c.drawImage(i,pad+Math.cos(u)*r,pad+Math.sin(u)*r)}
    c.globalCompositeOperation='source-in';c.fillStyle='#fffdf6';c.fillRect(0,0,a.width,a.height);c.globalCompositeOperation='source-over';c.drawImage(i,pad,pad)
    // Two inks that didn't quite line up at the printer's
    {const s=Math.max(1,rim*.3);for(const [ink,dx] of [['#ff3b30',-s],['#00b7ff',s]] as [string,number][]){const q=sheet(iw,ih),e=q.getContext('2d')!;e.drawImage(i,0,0);e.globalCompositeOperation='source-atop';e.fillStyle=ink;e.fillRect(0,0,iw,ih);c.globalAlpha=.13;c.globalCompositeOperation='source-atop';c.drawImage(q,pad+dx,pad)}c.globalAlpha=1;c.drawImage(i,0,0,iw,ih,pad,pad,iw,ih)}
    if(tint){c.globalCompositeOperation='source-atop';c.fillStyle=tint;c.fillRect(0,0,a.width,a.height)}
    const out=sheet(a.width,a.height),o=out.getContext('2d')!;o.shadowColor='#0000006b';o.shadowBlur=rim*1.5;o.shadowOffsetX=rim*.6;o.shadowOffsetY=rim*.9;o.drawImage(a,0,0)
    const k={c:out,pad,w:iw,h:ih};cuts.set(key,k);return k
  }
  const tick=(at:number)=>{
    frame=0
    if(!reduce.matches&&at-shown<39){draw();return}
    shown=at
    const still=reduce.matches,t=still?1e6:at-since,u=ease(clamp(t/1100)),wide=w>h&&w>900
    now=from.map((v,i)=>mix(v,+(i===scene),u))
    const x=wide?w*.385:w*.04,y=wide?h*.07:70,W=wide?w*.585:w*.92,H=wide?h*.86:h*.54-70,z=clamp(W*.034,17,34)
    const ratio=canvas.width/w;g.setTransform(ratio,0,0,ratio,0,0);g.globalAlpha=1;g.clearRect(0,0,w,h)
    // The picture trembles a little, a few times a second, the way paper does under a camera
    const beat=still?0:Math.floor(at/170)
    const shape:Pen['shape']=(points,fill,line=0,stroke=INK)=>{g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.lineJoin='round';g.lineWidth=line;g.strokeStyle=stroke;g.stroke()}}
    const pic:Pen['pic']=(name,a,b,width,turn=0,flip=false,tint)=>{
      const i=cut(name,tint);if(!i||width<1)return 0
      const k=width/i.w,tall=i.h*k,q=flat.has(name)?0:(rand(beat+name.length*7+Math.round(i.w))-.5)*.011
      g.save();g.translate(a,b);g.rotate(turn+q);if(flip)g.scale(-1,1);g.drawImage(i.c,-width/2-i.pad*k,-tall/2-i.pad*k,width+i.pad*2*k,tall+i.pad*2*k);g.restore();return tall}
    const scenes=(weights:number[],t:number,scene:number)=>{
      const late:Pen['late']=(ms,long=600)=>still?1:ease(clamp((t-ms)/long))
      const pen=(points:[number,number][],done:number,colour:string)=>{if(done<=0)return;const n=Math.max(2,Math.ceil(points.length*clamp(done)));g.lineCap=g.lineJoin='round';for(const [c,k] of [['#00000040',1.15],[colour,1]] as [string,number][]){g.strokeStyle=c;g.lineWidth=z*.27*k;g.beginPath();points.slice(0,n).forEach(([a,b],i)=>{const o=c===colour?0:z*.09;if(i)g.lineTo(a+o,b+o);else g.moveTo(a+o,b+o)});g.stroke()}}
      paint({g,w,h,wide,still,time:still?4000:Math.floor(at/83.4)*83.4,t,scene,x,y,W,H,z,shape,pic,late,
        on:(...s)=>clamp(s.reduce((a,i)=>a+(weights[i]??0),0)),
        stand(name,a,b,width,ms=0,flip=false,tint){const u=still?1:clamp((t-ms)/650);if(u<=0)return 0;const i=cut(name,tint);if(!i)return 0;const tall=i.h*width/i.w,over=1+2.2*(u-1)**3+1.2*(u-1)**2;pic(name,a,b-tall/2+(1-over)*tall*1.1,width,(1-u)*.12,flip,tint);return tall},
        strip(name,b,width,drift=0,tint){const i=cut(name,tint);if(!i)return 0;const tall=i.h*width/i.w,gap=width*.97,from=-(((drift%gap)+gap)%gap);for(let a=from-gap*.1,n=0;a<w+gap*.1;a+=gap,n++)pic(name,a+width/2,b-tall/2,width,0,false,tint);return tall},
        ring(a,b,rx,ry,done,colour=ORANGE){pen(Array.from({length:74},(_,i)=>{const u=i/73,q=-2.2+u*7.3,r=1+(u-.5)*.13+Math.sin(u*9+1)*.018;return [a+Math.cos(q)*rx*r,b+Math.sin(q)*ry*r]}),done,colour)},
        arrow(x0,y0,x1,y1,done,colour=ORANGE){const dx=x1-x0,dy=y1-y0,at=(u:number):[number,number]=>[mix(x0,x1,u)-dy*.2*Math.sin(u*Math.PI),mix(y0,y1,u)+dx*.2*Math.sin(u*Math.PI)];pen(Array.from({length:30},(_,i)=>at(i/29)),done/.75,colour);if(done>.75){const [a,b]=at(.9),q=Math.atan2(y1-b,x1-a),s=z*1.05;pen([[x1-Math.cos(q-.6)*s,y1-Math.sin(q-.6)*s],[x1,y1],[x1-Math.cos(q+.6)*s,y1-Math.sin(q+.6)*s]],1,colour)}},
        // A strip of torn paper with the words on it
        word(text,a,b,size=z,fill=INK,align='center'){
          const s=text.toUpperCase();g.font=`${size}px Anton,sans-serif`;const wide=g.measureText(s).width,px=size*.34,bw=wide+px*2,bh=size*1.42;let left=align==='center'?a-bw/2:align==='left'?a-px:a-bw+px
          if(align==='center')left=clamp(left,4,Math.max(4,w-bw-4))
          const seed=s.length*3+Math.round(size),turn=(rand(seed)-.5)*.035,n=Math.max(6,Math.round(bw/(size*.45)));g.save();g.translate(left+bw/2,b);g.rotate(turn);g.beginPath()
          for(let i=0;i<=n;i++)g.lineTo(-bw/2+bw*i/n,-bh/2+rand(seed+i)*size*.07);for(let i=0;i<=4;i++)g.lineTo(bw/2-rand(seed+i+40)*size*.13,-bh/2+bh*i/4);for(let i=n;i>=0;i--)g.lineTo(-bw/2+bw*i/n,bh/2-rand(seed+i+60)*size*.07);for(let i=4;i>=0;i--)g.lineTo(-bw/2+rand(seed+i+90)*size*.13,-bh/2+bh*i/4)
          g.closePath();g.save();g.translate(size*.07,size*.1);g.fillStyle='#00000055';g.fill();g.restore();g.fillStyle=fill===INK?PAPER:fill;g.fill();g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.04);g.restore()},
        dots(colour){g.fillStyle=colour;g.fillRect(-w*.1,-h*.1,w*1.2,h*1.2)
          // Printer's dots, bigger towards one corner
          const k=wide?15:12;g.fillStyle='#00000024';g.beginPath();for(let a=0;a<w+k;a+=k)for(let b=0;b<h*.62;b+=k){const r=(1-Math.hypot((w-a)/w,b/(h*.62))*1.05)*k*.46;if(r>.4){const o=(b/k)%2*k/2;g.moveTo(a+o+r,b);g.arc(a+o,b,r,0,7)}}g.fill()}})
    }
    // A slow push in, all the time
    const want=still?1:1+.055*clamp(t/9000);push+=(want-push)*(still?1:.12)
    const zoom=(f:()=>void)=>{g.save();g.translate(x+W/2,y+H/2);g.scale(push,push);g.translate(-x-W/2,-y-H/2);f();g.restore()}
    const rip=!still&&t<1150&&last!==scene&&tear(last,scene)
    if(rip){
      const one=(n:number)=>cards.map((_,i)=>+(i===n)),u=ease(clamp(t/1100)),ahead=scene>last,m=26,edge=(o:number)=>{const c=ahead?mix(w*1.12,-w*.14,u):mix(-w*.12,w*1.14,u);return Array.from({length:m+1},(_,i)=>[c+(rand(i+last*31)-.5)*w*.035+Math.sin(i*.7)*w*.012+o*(ahead?1:-1)+(rand(i+77)-.5)*Math.abs(o)*.8,-20+(h+40)*i/m])},side=ahead?w*1.3:-w*.3
      zoom(()=>scenes(one(last),lastT+t,last))
      const sheetEdge=(o:number)=>{g.beginPath();for(const [a,b] of edge(o))g.lineTo(a,b);g.lineTo(side,h+20);g.lineTo(side,-20);g.closePath()}
      g.save();g.shadowColor='#000000a0';g.shadowBlur=30;g.fillStyle='#fffdf6';sheetEdge(-13);g.fill();g.restore()
      g.save();sheetEdge(4);g.clip();zoom(()=>scenes(one(scene),t,scene));g.restore()
    }else{zoom(()=>scenes(tear(last,scene)&&!still?cards.map((_,i)=>+(i===scene)):now,t,scene))}
    paper??=g.createPattern(fibre,'repeat');if(paper){g.save();g.globalCompositeOperation='multiply';g.fillStyle=paper;const jog=still?0:Math.floor(at/125);g.translate(-rand(jog)*500,-rand(jog+9)*500);g.fillRect(0,0,w+512,h+512);g.restore()}
    // Darker at the edges, and a little light getting into the camera
    const q=g.createRadialGradient(w*.55,h*.42,Math.min(w,h)*.35,w*.5,h*.5,Math.hypot(w,h)*.6);q.addColorStop(0,'#1a120000');q.addColorStop(1,'#1a120038');g.fillStyle=q;g.fillRect(0,0,w,h)
    const l=g.createRadialGradient(w*1.02,h*.04,0,w*1.02,h*.04,w*.42);l.addColorStop(0,'#ff8a3d2e');l.addColorStop(1,'#ff8a3d00');g.fillStyle=l;g.fillRect(0,0,w,h)
    if(!still)draw()
  }
  const go=(n:number)=>{if(n===scene)return;from=tear(last,scene)?cards.map((_,i)=>+(i===scene)):now;last=scene;lastT=performance.now()-since;scene=n;since=performance.now();canvas.dataset.scene=String(n);draw()}
  tale.classList.add('live');stage.hidden=false
  const follow=teller(cards,button,go,()=>scene,reduce)
  const fit=()=>{const b=stage.getBoundingClientRect(),r=Math.min(devicePixelRatio||1,2);if(b.width&&(b.width!==w||b.height!==h)){w=b.width;h=b.height;canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);follow()}else if(!b.width)w=0;draw()}
  new ResizeObserver(fit).observe(stage)
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;draw()}).observe(stage)
  document.addEventListener('visibilitychange',draw)
  if(tap)stage.addEventListener('click',e=>{if(e.target===button)return;const b=stage.getBoundingClientRect();tap(e.clientX-b.left,e.clientY-b.top);draw()})
  void document.fonts.load('40px Anton').then(draw)
  fit()
}
