// The paper, scissors and marker that every collage is made with. reel.ts uses it for the full-screen stories, small.ts for the pictures beside the others.
/** One pink kite string runs through every story, the cover and the board that ties them together. */
export const STRING='#d6247f'
export const INK='#12110f',PAPER='#fffdf3',BLUE='#314aff',ORANGE='#ff512a',GOLD='#ffda24',PINK='#ff7eb9',GREEN='#1f9d6b',SKY='#8fd3ff'
export const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,mix=(a:number,b:number,t:number)=>a+(b-a)*t
export const rand=(n:number)=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)}
export type Tools={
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
/** What the tools need to know about this frame. key keeps the labels of two scenes apart while both are on screen. */
export type Frame={w:number,h:number,at:number,t:number,still:boolean,wide:boolean,z:number,key:string|number}
const sheet=(a:number,b=a)=>{const c=document.createElement('canvas');c.width=Math.ceil(a);c.height=Math.ceil(b);return c}
// Paper: fibres, specks and a few folds. Made once for the whole page.
let fibre:HTMLCanvasElement|undefined
const grain=()=>{
  if(fibre)return fibre
  fibre=sheet(512);const c=fibre.getContext('2d')!;c.fillStyle='#fff';c.fillRect(0,0,512,512);const d=c.getImageData(0,0,512,512)
  for(let i=0;i<d.data.length;i+=4){const v=255-Math.random()*20;d.data[i]=v;d.data[i+1]=v-1;d.data[i+2]=v-4}c.putImageData(d,0,0)
  for(let i=0;i<220;i++){c.strokeStyle=i%3?'#6b583a1c':'#ffffff66';c.lineWidth=.7;const a=rand(i)*512,b=rand(i+500)*512;c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+rand(i+9)*16-8,b+6,a+rand(i+20)*34-17,b+rand(i+30)*24-12);c.stroke()}
  return fibre
}
/** A length of string between two points, with a pin at the far end. done runs 0 to 1. */
export function thread(g:CanvasRenderingContext2D,[x0,y0]:number[],[x1,y1]:number[],done:number,wide:number,colour:string,sway=0){
  if(done<=0)return
  const far=Math.hypot(x1-x0,y1-y0),sag=far*.13+sway,n=36,to=Math.max(1,Math.round(n*clamp(done))),at=(u:number):[number,number]=>[mix(x0,x1,u),mix(y0,y1,u)+Math.sin(u*Math.PI)*sag]
  g.save();g.lineCap=g.lineJoin='round'
  for(const [c,k,o,dash] of [['#00000045',1.1,wide*1.1,[]],[colour,1,0,[]],['#ffffff70',.34,0,[wide*.9,wide*1.5]]] as [string,number,number,number[]][]){g.strokeStyle=c;g.lineWidth=wide*k;g.setLineDash(dash);g.beginPath();for(let i=0;i<=to;i++){const [a,b]=at(i/n);g.lineTo(a+o*.6,b+o)}g.stroke()}
  g.setLineDash([])
  const pin=(a:number,b:number,k:number)=>{if(k<=0)return;const r=wide*1.9*k;g.fillStyle='#00000050';g.beginPath();g.arc(a+r*.5,b+r*.7,r,0,7);g.fill();g.fillStyle=colour;g.beginPath();g.arc(a,b,r,0,7);g.fill();g.lineWidth=Math.max(1.5,r*.2);g.strokeStyle=INK;g.stroke();g.fillStyle='#ffffffb0';g.beginPath();g.arc(a-r*.32,b-r*.34,r*.26,0,7);g.fill()}
  pin(x0,y0,1);pin(x1,y1,clamp(done*6-5));g.restore()
}
/** names are paths under public/, without .webp. Anything in multan/ is a map, so it gets no paper rim. */
export function paper(g:CanvasRenderingContext2D,names:string[],redraw:()=>void,grey:()=>boolean=()=>false){
  const flat=new Set(names.filter(n=>n.startsWith('multan/')).map(n=>n.split('/')[1]))
  const art=new Map(names.map(n=>{const i=new Image();i.onload=redraw;i.src=`/${n}.webp`;return [n.split('/')[1],i]}))
  let pattern:CanvasPattern|null=null
  // Every cutout gets a rim of white paper and a shadow, made once
  type Cut={c:CanvasImageSource,pad:number,w:number,h:number}
  const cuts=new Map<string,Cut>()
  const cut=(name:string,tint=''):Cut|undefined=>{
    const dull=grey(),key=name+tint+(dull?'|grey':''),had=cuts.get(key);if(had)return had
    const i=art.get(name);if(!i?.complete||!i.naturalWidth)return
    const iw=i.naturalWidth,ih=i.naturalHeight
    if(flat.has(name)){const k={c:i,pad:0,w:iw,h:ih};cuts.set(key,k);return k}
    const rim=Math.max(3,Math.min(9,Math.max(iw,ih)*.0085)),pad=Math.ceil(rim*3.4),a=sheet(iw+pad*2,ih+pad*2),c=a.getContext('2d')!
    for(let k=0;k<18;k++){const r=rim*(.8+rand(k+iw)*.4),u=k*Math.PI/9;c.drawImage(i,pad+Math.cos(u)*r,pad+Math.sin(u)*r)}
    c.globalCompositeOperation='source-in';c.fillStyle='#fffdf6';c.fillRect(0,0,a.width,a.height);c.globalCompositeOperation='source-over';c.drawImage(i,pad,pad)
    // Two inks that didn't quite line up at the printer's
    {const s=Math.max(1,rim*.3);for(const [ink,dx] of [['#ff3b30',-s],['#00b7ff',s]] as [string,number][]){const q=sheet(iw,ih),e=q.getContext('2d')!;e.drawImage(i,0,0);e.globalCompositeOperation='source-atop';e.fillStyle=ink;e.fillRect(0,0,iw,ih);c.globalAlpha=.13;c.globalCompositeOperation='source-atop';c.drawImage(q,pad+dx,pad)}c.globalAlpha=1;c.drawImage(i,0,0,iw,ih,pad,pad,iw,ih)}
    if(dull){const d=c.getImageData(0,0,a.width,a.height),v=d.data;for(let k=0;k<v.length;k+=4){const m=clamp(((v[k]*.213+v[k+1]*.715+v[k+2]*.072)-128)*1.27+128,0,255);v[k]=v[k+1]=v[k+2]=m}c.putImageData(d,0,0)}
    if(tint){c.globalCompositeOperation='source-atop';c.fillStyle=tint;c.fillRect(0,0,a.width,a.height)}
    const out=sheet(a.width,a.height),o=out.getContext('2d')!;o.shadowColor='#0000006b';o.shadowBlur=rim*1.5;o.shadowOffsetX=rim*.6;o.shadowOffsetY=rim*.9;o.drawImage(a,0,0)
    const k={c:out,pad,w:iw,h:ih};cuts.set(key,k);return k
  }
  // When each label was first seen, and last seen
  const stuck=new Map<string,[number,number]>()
  const tools=({w,h,at,t,still,wide,z,key}:Frame):Tools=>{
    // The picture trembles a little, a few times a second, the way paper does under a camera
    const beat=still?0:Math.floor(at/170),boil=still?0:Math.floor(at/125)
    const pic:Tools['pic']=(name,a,b,width,turn=0,flip=false,tint)=>{
      const i=cut(name,tint);if(!i||width<1)return 0
      const k=width/i.w,tall=i.h*k,q=flat.has(name)?0:(rand(beat+name.length*7+Math.round(i.w))-.5)*.011
      g.save();g.translate(a,b);g.rotate(turn+q);if(flip)g.scale(-1,1);g.drawImage(i.c,-width/2-i.pad*k,-tall/2-i.pad*k,width+i.pad*2*k,tall+i.pad*2*k);g.restore();return tall}
    // The marker line is redrawn every few frames, so it never sits quite still
    const pen=(points:[number,number][],done:number,colour:string)=>{if(done<=0)return;const n=Math.max(2,Math.ceil(points.length*clamp(done))),j=(i:number)=>still?0:(rand(boil*17+Math.floor(i/5))-.5)*z*.1;g.lineCap=g.lineJoin='round';for(const [c,k] of [['#00000040',1.15],[colour,1]] as [string,number][]){g.strokeStyle=c;g.lineWidth=z*.27*k;g.beginPath();points.slice(0,n).forEach(([a,b],i)=>{const o=c===colour?0:z*.09;if(i)g.lineTo(a+o+j(i),b+o+j(i+90));else g.moveTo(a+o,b+o)});g.stroke()}}
    return {pic,
      shape(points,fill,line=0,stroke=INK){g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.lineJoin='round';g.lineWidth=line;g.strokeStyle=stroke;g.stroke()}},
      stand(name,a,b,width,ms=0,flip=false,tint){const u=still?1:clamp((t-ms)/650);if(u<=0)return 0;const i=cut(name,tint);if(!i)return 0;const tall=i.h*width/i.w,over=1+2.2*(u-1)**3+1.2*(u-1)**2;pic(name,a,b-tall/2+(1-over)*tall*1.1,width,(1-u)*.12,flip,tint);return tall},
      strip(name,b,width,drift=0,tint){const i=cut(name,tint);if(!i)return 0;const tall=i.h*width/i.w,gap=width*.97,from=-(((drift%gap)+gap)%gap);for(let a=from-gap*.1,n=0;a<w+gap*.1;a+=gap,n++)pic(name,a+width/2,b-tall/2,width,0,false,tint);return tall},
      ring(a,b,rx,ry,done,colour=ORANGE){pen(Array.from({length:74},(_,i)=>{const u=i/73,q=-2.2+u*7.3,r=1+(u-.5)*.13+Math.sin(u*9+1)*.018;return [a+Math.cos(q)*rx*r,b+Math.sin(q)*ry*r]}),done,colour)},
      arrow(x0,y0,x1,y1,done,colour=ORANGE){const dx=x1-x0,dy=y1-y0,on=(u:number):[number,number]=>[mix(x0,x1,u)-dy*.2*Math.sin(u*Math.PI),mix(y0,y1,u)+dx*.2*Math.sin(u*Math.PI)];pen(Array.from({length:30},(_,i)=>on(i/29)),done/.75,colour);if(done>.75){const [a,b]=on(.9),q=Math.atan2(y1-b,x1-a),s=z*1.05;pen([[x1-Math.cos(q-.6)*s,y1-Math.sin(q-.6)*s],[x1,y1],[x1-Math.cos(q+.6)*s,y1-Math.sin(q+.6)*s]],1,colour)}},
      // A strip of torn paper with the words on it. It gets slapped down the moment it first shows, and big ones are taped.
      word(text,a,b,size=z,fill=INK,align='center'){
        const shown=g.globalAlpha;if(shown<.02||size<2)return
        const s=text.toUpperCase();let hit=0
        if(!still){const id=key+'|'+s.replace(/\d[\d,+]*/g,'#')+Math.round(size/z*10)+align,had=stuck.get(id),from=had&&at-had[1]<500?had[0]:at;stuck.set(id,[from,at]);hit=(1-clamp((at-from)/240))**3}
        g.font=`${size}px Anton,sans-serif`;const long=g.measureText(s).width,px=size*.34,bw=long+px*2,bh=size*1.42;let left=align==='center'?a-bw/2:align==='left'?a-px:a-bw+px
        if(align==='center')left=clamp(left,4,Math.max(4,w-bw-4))
        const seed=s.length*3+Math.round(size),turn=(rand(seed)-.5)*.035+hit*(rand(seed+3)>.5?.16:-.16),n=Math.max(6,Math.round(bw/(size*.45)));g.save();g.globalAlpha=Math.min(1,shown*2.2);g.translate(left+bw/2,b);g.rotate(turn);g.scale(1+hit*.6,1+hit*.6);g.beginPath()
        for(let i=0;i<=n;i++)g.lineTo(-bw/2+bw*i/n,-bh/2+rand(seed+i)*size*.07);for(let i=0;i<=4;i++)g.lineTo(bw/2-rand(seed+i+40)*size*.13,-bh/2+bh*i/4);for(let i=n;i>=0;i--)g.lineTo(-bw/2+bw*i/n,bh/2-rand(seed+i+60)*size*.07);for(let i=4;i>=0;i--)g.lineTo(-bw/2+rand(seed+i+90)*size*.13,-bh/2+bh*i/4)
        g.closePath();const lift=1+hit*5;g.save();g.translate(size*.07*lift,size*.1*lift);g.fillStyle='#00000055';g.fill();g.restore();g.fillStyle=fill===INK?PAPER:fill;g.fill();g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,size*.04)
        if(size>z*1.45&&hit<.02){const tw=size*.62,th=size*.24;g.rotate(-.06+rand(seed+5)*.12);g.fillStyle='#f3ead0b8';g.fillRect(-tw/2,-bh/2-th*.62,tw,th);g.strokeStyle='#00000018';g.lineWidth=1;g.strokeRect(-tw/2,-bh/2-th*.62,tw,th)}
        g.restore()},
      dots(colour){g.fillStyle=colour;g.fillRect(-w*.1,-h*.1,w*1.2,h*1.2)
        // Printer's dots, bigger towards one corner
        const k=wide?15:12;g.fillStyle='#00000024';g.beginPath();for(let a=0;a<w+k;a+=k)for(let b=0;b<h*.62;b+=k){const r=(1-Math.hypot((w-a)/w,b/(h*.62))*1.05)*k*.46;if(r>.4){const o=(b/k)%2*k/2;g.moveTo(a+o+r,b);g.arc(a+o,b,r,0,7)}}g.fill()}}
  }
  /** The last pass over every frame: paper grain, darker edges, and a little light getting into the camera. */
  const finish=({w,h,at,still}:Pick<Frame,'w'|'h'|'at'|'still'>,light=true)=>{
    pattern??=g.createPattern(grain(),'repeat');if(pattern){g.save();g.globalCompositeOperation='multiply';g.fillStyle=pattern;const jog=still?0:Math.floor(at/125);g.translate(-rand(jog)*500,-rand(jog+9)*500);g.fillRect(0,0,w+512,h+512);g.restore()}
    const q=g.createRadialGradient(w*.55,h*.42,Math.min(w,h)*.35,w*.5,h*.5,Math.hypot(w,h)*.6);q.addColorStop(0,'#1a120000');q.addColorStop(1,'#1a120038');g.fillStyle=q;g.fillRect(0,0,w,h)
    if(light){const l=g.createRadialGradient(w*1.02,h*.04,0,w*1.02,h*.04,w*.42);l.addColorStop(0,'#ff8a3d2e');l.addColorStop(1,'#ff8a3d00');g.fillStyle=l;g.fillRect(0,0,w,h)}
  }
  return {tools,finish,ready:()=>[...art.values()].every(i=>i.naturalWidth>0)}
}
