// "Free mud." A music boat in Cairo, then up the river to find out where the mud went. The words are in Tales.tsx.
import {GOLD,INK,ORANGE,PAPER,PINK,clamp,ease,mix,rand,reel,type Pen} from './reel'
import {blue,main,mouths,white} from './river.json'
const skies=['#25273f','#e2d2ae','#e0d2ae','#c4d1cf','#d9c0aa','#c4d1cf','#e2d2ae','#c4d1cf','#b9cccd','#e3d5ac','#cfd3c6','#c3bcae','#25273f'].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)))
const MUD='#7d4a28',SILT='#9a6236',CLEAR='#4f7f96',NIGHT='#1a1f52b8',lamps=[ORANGE,GOLD,'#40e0a0',PINK,'#7fd0ff','#c58bff']
const line=(points:number[][],u:number):[number,number]=>{
  let all=0;const runs=points.slice(1).map((q,i)=>{const d=Math.hypot(q[0]-points[i][0],q[1]-points[i][1]);all+=d;return d});let left=u*all
  for(let i=0;i<runs.length;i++){if(left<=runs[i]||i===runs.length-1){const f=clamp(left/runs[i]);return [mix(points[i][0],points[i+1][0],f),mix(points[i][1],points[i+1][1],f)]}left-=runs[i]}
  return [points[0][0],points[0][1]]
}
function wave({g,w,h,time,still}:Pen,y:number,fill:string,x0=0,x1=w,tall=5){
  g.beginPath();g.moveTo(x0,h);for(let a=x0;a<x1;a+=14)g.lineTo(a,y+(still?0:Math.sin(a/46+time/520)*tall));g.lineTo(x1,y);g.lineTo(x1,h);g.closePath();g.fillStyle=fill;g.fill();g.lineWidth=4;g.strokeStyle=PAPER;g.stroke()
}
// A row of maize, grown out of the soil at y
function crops(p:Pen,x0:number,x1:number,y:number,s:number){
  if(s<2)return;const {g}=p,n=Math.max(1,Math.round((x1-x0)/(s*3.2))),q=(x1-x0)/n;g.save();g.beginPath();g.rect(x0-q*.1,y-s*3,x1-x0+q*.2,s*3.15);g.clip();for(let i=0;i<n;i++)p.pic('field',x0+(i+.5)*q,y-s*.36,q*1.06,0,i%2>0);g.restore()
}
function note(g:CanvasRenderingContext2D,x:number,y:number,s:number,c:string,turn:number){
  g.save();g.translate(x,y);g.rotate(turn);for(const [k,q] of [[INK,s*.16],[c,0]] as [string,number][]){g.fillStyle=k;g.strokeStyle=k;g.lineWidth=s*.13+q;g.lineCap='round';g.beginPath();g.ellipse(-s*.22,s*.4,s*.2+q/2,s*.15+q/2,-.3,0,7);g.fill();g.beginPath();g.moveTo(-s*.06,s*.36);g.lineTo(-s*.06,-s*.45);g.quadraticCurveTo(s*.1,-s*.2,s*.34,-s*.16);g.stroke()}g.restore()
}
// Cairo after dark. The skyline is an equaliser.
function cairo(p:Pen,v:number,last:boolean){
  const {g,w,time,still,x,y,W,H,z}=p,cx=x+W/2,wl=p.wide?p.h*.74:y+H*.9,beat=still?.6:Math.pow(Math.abs(Math.sin(time/235)),3)
  g.globalAlpha=v
  for(let i=0;i<46;i++){g.fillStyle=i%5?'#ffffffaa':GOLD;g.fillRect(rand(i)*w,rand(i+60)*wl*.6,2.5,2.5)}
  {const s=p.wide?w*.62:w*1.3;p.depth(.3,()=>p.strip('cairo',wl+10,s*.8,s*.3,'#141847d0'));p.depth(.6,()=>p.strip('cairo',wl+14,s,0,NIGHT))}
  wave(p,wl,'#27376b')
  // Lights on the water
  for(let i=0;i<34;i++){const a=rand(i+5)*w,b=wl+14+rand(i+25)*(p.h-wl)*.9;g.strokeStyle=lamps[i%6];g.globalAlpha=v*(.35+.45*(still?.5:Math.abs(Math.sin(time/500+i))));g.lineWidth=3;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+12,b-5,a+24,b);g.quadraticCurveTo(a+36,b+5,a+50,b);g.stroke()}
  g.globalAlpha=v
  // Two more boats, further off
  for(let i=0;i<2;i++){const s=W*.15,a=((still?.3+i*.4:time/(31000+i*9000)+i*.45)%1)*(w+s*2)-s,b=wl+6+i*8+(still?0:Math.sin(time/600+i*2)*3);p.pic('music-boat',i?a:w-a,b-s*.13,s,0,!i)}
  const s=Math.min(W*.8,H*.98),bob=still?0:Math.sin(time/470)*6,tilt=still?0:Math.sin(time/940)*.035*(last?1.7:1),by=wl-s*.11+bob,sx=cx+s*.46,sy=by-s*.04
  for(let i=0;i<4;i++){const u=still?i/4:(time/1500+i/4)%1;g.globalAlpha=v*(1-u)*.9;g.lineWidth=5;g.strokeStyle=lamps[i];g.beginPath();g.arc(sx,sy,s*(.05+u*.42),-1.1,1.1);g.stroke()}
  g.globalAlpha=v
  const tall=p.pic('music-boat',cx,by,s*(1+beat*.012),tilt)
  // Festoons of bulbs that chase each other round
  g.save();g.translate(cx,by);g.rotate(tilt);for(let i=0;i<30;i++){const u=i/29,a=mix(-s*.47,s*.3,u),b=-tall*.5-s*.035+Math.abs(Math.sin(u*Math.PI*4))*s*.04,lit=still||Math.floor(time/170+i)%3!==0;g.globalAlpha=v*(lit?.35:0);g.fillStyle=lamps[i%6];g.beginPath();g.arc(a,b,s*.022,0,7);g.fill();g.globalAlpha=v;g.fillStyle=lit?lamps[i%6]:'#4a4a5a';g.lineWidth=1.5;g.strokeStyle=INK;g.beginPath();g.arc(a,b,s*.0105,0,7);g.fill();g.stroke()}g.restore()
  for(let i=0;i<9;i++){const u=still?rand(i):(time/(3300+rand(i)*1500)+i/9)%1;g.globalAlpha=v*clamp(u*6)*clamp((1-u)*3);note(g,cx+(rand(i+3)-.5)*s*.9+Math.sin(u*9+i)*18,by-s*.18-u*H*.55,z*(1+rand(i)*.6),lamps[i%6],Math.sin(u*7+i)*.35)}
  g.globalAlpha=1;if(last)p.tie(cx-s*.3,wl+H*.07,900);else p.tie(sx-s*.04,sy+s*.02,900)
}
function cruise(p:Pen,v:number){
  const {g,w,time,still,x,y,W,H}=p,go=still?0:time,wl=p.wide?p.h*.72:y+H*.82;g.globalAlpha=v
  p.depth(.15,()=>p.pic('sun',x+W*.82,y+H*.17,Math.min(W,H)*.3,go/24000))
  const far=p.wide?w*.8:w*1.6;p.depth(.45,()=>p.strip('cliffs',wl-H*.06,far,go/90));p.tie(x+W*(p.wide?.1:.3),wl-H*.17,1100)
  {const s=Math.min(W*.5,H*.7),span=w+s*2;p.pic('temple',span-((go/34+span*.45)%span)-s,wl-H*.04-s*.22,s)}
  p.strip('palms',wl+6,p.wide?w*.62:w*1.25,go/22)
  wave(p,wl,'#5f8d9c')
  const span=w+W*.4,f=Math.min(W*.2,H*.3);for(let i=0;i<2;i++){const a=span-((go/11+i*span*.55+(still?w*.25:0))%span)-W*.2;p.pic('felucca',a,wl-f*.46+(still?0:Math.sin(time/600+i)*3),f)}
  const s=Math.min(W*.98,H*1.5);p.pic('cruise-ship',x+W/2,wl-s*.065+(still?0:Math.sin(time/1100)*2.5),s);wave(p,wl+H*.075,'#47798c',0,w,4);g.globalAlpha=1
}
function map(p:Pen,v:number){
  const {g,time,still,t,x,y,W,H,z,late}=p,out=still?1:ease(clamp((t-1500)/3600)),k=Math.min(W/14.5,H/24.5)*mix(2.3,1,out),lon=mix(37.6,34,out),lat=mix(12.2,20.4,out),mx=x+W*.5,my=y+H*.5,at=([a,b]:number[]):[number,number]=>[mx+(a-lon)*k,my-(b-lat)*k]
  g.save();g.globalAlpha=v;const e=[[x,y],[x+W,y+3],[x+W-4,y+H],[x+3,y+H-3]];g.save();g.shadowColor='#000000a0';g.shadowBlur=24;g.shadowOffsetY=10;p.shape(e,PAPER,16,PAPER);g.restore();p.shape(e);g.clip()
  {const [a,b]=at([34,20]);p.pic('nile-relief',a,b,32*k)}
  const all=[...blue,...main.slice(1)],grow=late(1700,5200),fat=Math.max(.16,.3*z/k),run=(q:number[][],c:string,wide:number,u=1)=>{g.lineCap=g.lineJoin='round';g.strokeStyle=c;g.lineWidth=wide*k*fat/.3;g.beginPath();for(let i=0;i<=260*u;i++)g.lineTo(...at(line(q,i/260)));g.stroke()}
  run(white,'#fffdf3aa',.12);run(all,'#fffdf3aa',.14)
  if(grow>.005){run(all,PAPER,.42,grow);run(all,MUD,.27,grow);if(grow>.97)for(const q of mouths){run(q,PAPER,.36);run(q,MUD,.22)}}
  for(let i=0;i<46;i++){const u=((i/46)+(still?0:time/14000))%1;if(u>grow)continue;const [a,b]=at(line(all,u));g.fillStyle=i%2?'#e9b678':'#4a2812';g.beginPath();g.arc(a+(rand(i)-.5)*k*fat*.6,b+(rand(i+6)-.5)*k*fat*.6,z*.1,0,7);g.fill()}
  // The summer rain
  const [cx,cy]=at([37.6,14.2]),c=k*mix(.62,1,out);for(let i=0;i<30;i++){const u=still?rand(i):(time/750+rand(i))%1;g.strokeStyle='#dff1ff';g.lineWidth=z*.11;g.globalAlpha=v*(1-u*.6);const a=cx+(rand(i+3)-.5)*c*5,b=cy+c*.5+u*c*4.6;g.beginPath();g.moveTo(a,b);g.lineTo(a-c*.1,b+c*.45);g.stroke()}
  g.globalAlpha=v;const drift=still?0:Math.sin(time/1900)*c*.4;for(let i=0;i<3;i++)p.pic('smoke',cx+drift+(i-1)*c*1.7,cy-(i%2)*c*.4,c*3,0,i%2>0,'#f4f1e8e8')
  const tag=(s:string,q:number[],dx:number,dy:number,size=.85)=>{const [a,b]=at(q);g.fillStyle=ORANGE;g.strokeStyle=PAPER;g.lineWidth=3;g.beginPath();g.arc(a,b,z*.26,0,7);g.fill();g.stroke();p.word(s,a+dx*z,b+dy*z,z*size)}
  g.globalAlpha=v*clamp(out*2-1);tag('Cairo',[31.24,30.05],-2.4,.6);tag('Aswan',[32.9,24.09],-2.5,.2);tag('Khartoum',[32.53,15.6],-3.1,0);g.globalAlpha=v;{const [ex,ey]=at([38.6,16.4]);p.word('Ethiopia',ex,ey,z*1.15)}
  {const [a,b]=at([37.6,11.6]);p.ring(a,b,k*3.9,k*3.7,late(700,900));p.tie(a-k*3.9,b+k*.4,1500)}p.arrow(...at([27,16.2]),...at([30,18.6]),late(5000,900));g.globalAlpha=v*late(5400);p.word('Mud',...at([26.6,15.4]),z*1.4,GOLD);g.restore()
}
// The valley from the side. Upstream is on the left, the fields are on the right.
function valley(p:Pen,v:number){
  const {g,w,h,time,still,t,x,y,W,H,z,on,late}=p,flood=on(3),after=on(5,7),wallNow=on(7)+on(5)*late(500,2600),bed=p.wide?h*.86:y+H,bank=bed-H*.2,xd=x+W*.4,xf=x+W*.58
  g.globalAlpha=v
  const u=still?.42:((t/8200)%1),high=flood*Math.sin(clamp((u-.1)/.62)*Math.PI)**.8,low=bed-H*.1,L=mix(low,bank-H*.1,high||0),coat=flood*clamp((u-.55)*4)+(flood?0:.4)
  p.depth(.15,()=>p.pic('sun',x+W*.86,y+H*.13,Math.min(W,H)*.24));{const s=p.wide?w*.75:w*1.5;p.depth(.5,()=>p.strip('cliffs',bed-H*.16,s,s*.2))}if(p.scene===3)p.tie(xf+W*.06,bank+H*.02,900);p.shape([[-w,h*1.1],[-w,bed-H*.2],[w*2,bed-H*.2],[w*2,h*1.1]],'#d6ab72',0)
  if(after>0){ // the houses that were in the way
    g.globalAlpha=v*after;{const s=Math.min(W*.4,H*.62);p.pic('nubian',xd-W*.2,bed-s*.16,s)}g.globalAlpha=v
  }
  const ground=()=>{p.shape([[xf-W*.1,h],[xf-W*.1,bed],[xf,bank],[w,bank-H*.01],[w,h]],'#c98a4b',4,PAPER);if(coat>0){g.globalAlpha=v*clamp(coat*2);p.shape([[xf-W*.012,bank+H*.02],[xf,bank],[w,bank-H*.01],[w,bank+H*.035],[xf-W*.02,bank+H*.042]],'#4b2a14',2);g.globalAlpha=v}}
  const lake=after*(on(7)>.5?1:late(2200,5200)),up=mix(L,bed-H*.47,lake)
  if(after>0){g.globalAlpha=v*after;wave(p,up,lake>.2?'#4f7f96e6':CLEAR,0,xd+W*.02);g.globalAlpha=v*after;wave(p,low,on(7)>.4?'#86b2bd':CLEAR,xd,xf+W*.02);g.globalAlpha=v}
  ground()
  {const q=flood?clamp(u<.12?1:(u-.66)*4):1;crops(p,xf+W*.03,w*1.06,bank,H*.13*q);if(q>.5&&on(7)<.5){g.globalAlpha=v*(q-.5)*2;p.pic('farmer',xf+W*.12,bank-H*.1,H*.2);g.globalAlpha=v}}
  if(flood>0){g.globalAlpha=v*flood;g.save();wave(p,L,high>.25?MUD+'e6':CLEAR+'e6',0,w,6);g.clip();for(let i=0;i<70;i++){const s=2+rand(i)*4,a=((rand(i+2)+(still?0:time/17000))%1)*w,b=L+12+rand(i+8)*(h-L);g.fillStyle=i%2?'#e0a25e':'#5d3216';g.globalAlpha=v*flood*high;g.beginPath();g.arc(a,b,s,0,7);g.fill()}g.restore();g.globalAlpha=v
    if(high<.1&&coat>.6)p.word('Mud, delivered',xf+W*.2,bank-H*.3,z*1.2,GOLD)}
  if(wallNow>0){
    g.globalAlpha=v*after;const tall=H*.58*wallNow;p.shape([[xd-W*.085,h+9],[xd-W*.085,bed],[xd-W*.02,bed-tall],[xd+W*.02,bed-tall],[xd+W*.1,bed],[xd+W*.1,h+9]],'#a59f92',5,PAPER)
    g.save();g.clip();g.lineWidth=1.5;g.strokeStyle='#12110f55';g.beginPath();for(let i=0;i<14;i++){g.moveTo(xd-W*.2,bed-i*H*.05);g.lineTo(xd+W*.2,bed-i*H*.05)}g.stroke();g.restore()
    if(on(5)>.01){g.globalAlpha=v*on(5);p.stand('dam',x+W*.78,bank+2,Math.min(W*.46,H*.6),1800)}
    if(on(5)>.4){g.globalAlpha=v*on(5)*late(3000);p.word('111 m',xd,bed-tall-H*.07,z*1.3,ORANGE);p.word('Lake Nasser',p.wide?x+W*.14:x+W*.18,up+H*.2,z)}
    if(p.scene===5)p.tie(xd-W*.03,bed-tall+H*.04,1300)
  }
  const n=on(7)
  if(n>0){
    g.globalAlpha=v*n;const heap=late(800,6500);p.shape([[x-W*.1,bed+H*.04],[x+W*.1,bed-H*.04*heap],[xd-W*.13,bed-H*.2*heap],[xd-W*.075,bed],[xd-W*.08,bed+H*.05]],MUD,4,PAPER)
    for(let i=0;i<54;i++){const q=still?rand(i):(time/6000+rand(i))%1,a=mix(x-W*.2,xd-W*.07,q),b=mix(up+H*.05+rand(i+3)*H*.15,bed-H*.1*heap,q*q);g.fillStyle=i%2?'#e0a25e':SILT;g.beginPath();g.arc(a,b,2.5+rand(i+9)*3.5,0,7);g.fill()}
    // What the country got in return
    g.lineWidth=3;g.strokeStyle=INK;const wy=bank-H*.33;g.beginPath();g.moveTo(xd+W*.05,bed-H*.25);for(let i=0;i<4;i++){const a=xf+W*(.05+i*.12);g.quadraticCurveTo(a-W*.05,wy+H*.06,a,wy)}g.stroke()
    for(let i=0;i<4;i++){const a=xf+W*(.05+i*.12),lit=late(1400+i*420,300);g.beginPath();g.moveTo(a,wy);g.lineTo(a,bank);g.stroke();g.fillStyle=GOLD;g.globalAlpha=v*n*lit*.6;g.beginPath();g.arc(a,wy+H*.13,H*.07,0,7);g.fill();g.globalAlpha=v*n;p.pic('bulb',a,wy+H*.095,H*.08)}
    if(!still){const q=(time/900)%1;g.strokeStyle=GOLD;g.lineWidth=5;g.beginPath();g.moveTo(mix(xd+W*.05,xf+W*.05,q),mix(bed-H*.25,wy,q));g.lineTo(mix(xd+W*.05,xf+W*.05,Math.min(1,q+.15)),mix(bed-H*.25,wy,Math.min(1,q+.15)));g.stroke()}
    g.globalAlpha=v*n*late(2200);p.word('Mud',xd-W*.2,bed-H*.07,z*1.2,GOLD);p.word('No mud',xd+W*.17,low+H*.06,z*1.1,ORANGE);g.globalAlpha=v*n;p.ring(xd-W*.17,bed-H*.07,W*.14,H*.13,late(3000,900));p.tie(xd-W*.3,bed-H*.04,3300)
  }
  g.globalAlpha=1
}
function gauge(p:Pen,v:number){
  const {g,w,h,time,still,x,y,W,H,z,late}=p,cx=x+W*.42,tall=H*.98,top=y+H*.01,foot=top+tall,cubit=(n:number)=>foot-tall*(.12+n/16*.5),u=still?.5:(Math.sin(time/1500-1.2)+1)/2,n=mix(9,16.6,u),L=cubit(n)
  g.globalAlpha=v
  for(let r=0;r<12;r++)for(let c=0;c<16;c++){const bw=w/15,bh=h/11;g.fillStyle=rand(r*16+c)>.5?'#c99a70':'#d3a77e';g.strokeStyle='#12110f44';g.lineWidth=2;g.beginPath();g.rect(c*bw-(r%2)*bw/2,r*bh,bw,bh);g.fill();g.stroke()}
  p.pic('nilometer',cx,top+tall/2,tall*.251)
  g.save();wave(p,L,'#4f7f96c4',0,w,7);g.restore()
  for(let i=8;i<=17;i++){const b=cubit(i),good=i===16;g.strokeStyle=INK;g.lineWidth=good?6:3;g.beginPath();g.moveTo(cx+tall*.07,b);g.lineTo(cx+tall*.07+W*(good?.1:.05),b);g.stroke();if(good||i%4===0)p.word(i+(good?' cubits':''),cx+tall*.07+W*(good?.22:.09),b,z*(good?1.25:.85),good?ORANGE:PAPER)}
  const good=clamp((n-15.4)*1.5)*late(600);if(good>0){g.globalAlpha=v*good;for(let i=0;i<16;i++){const q=still?rand(i):(time/1300+rand(i))%1,a=x+W*(.72+(rand(i+4)-.5)*.5),b=y+H*(.02+q*.34);g.fillStyle=GOLD;g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.ellipse(a,b,H*.022*Math.abs(Math.cos(q*9+i))+2,H*.024,0,0,7);g.fill();g.stroke()}p.word('Tax time',x+W*.76,y+H*.57,z*1.5)}
  p.tie(cx-tall*.075,cubit(16),900)
  g.globalAlpha=1
}
function lift(p:Pen,v:number){
  const {g,w,h,still,t,x,y,W,H,z,late}=p,cx=x+W*.28,low=y+H*1.0,high=low-H*.36,tx=x+W*.66,cols=4,rows=8
  g.globalAlpha=v
  p.shape([[0,low-H*.02],[x+W*.5,low-H*.02],[x+W*.5,high],[w,high-H*.01],[w,h],[0,h]],'#c08a55',5,PAPER);for(let i=0;i<7;i++){g.strokeStyle='#12110f33';g.lineWidth=2;g.beginPath();g.moveTo(x+W*.5,high+i*H*.08+H*.05);g.lineTo(w,high+i*H*.08+H*.03);g.stroke()}
  const size=H*.62,wd=size*.394,bw=wd/cols,bh=size/rows
  for(let r=rows-1;r>=0;r--)for(let c=0;c<cols;c++){
    const k=(rows-1-r)*cols+c,q=still?1:ease(clamp((t-900-k*135)/1100)),x0=cx-wd/2+c*bw,y0=low-size+r*bh-H*.02,x1=tx+c*bw+W*.02,y1=high-size+r*bh,a=mix(x0,x1,q),b=mix(y0,y1,q)-Math.sin(q*Math.PI)*H*.16
    g.save();g.beginPath();g.rect(a,b,bw+.6,bh+.6);g.clip();p.pic('ramesses',a-c*bw+wd/2,b-r*bh+size/2,wd);g.restore()
    if(q>0&&q<1&&!(r<2&&(c===0||c===3))){g.strokeStyle=INK;g.lineWidth=2;g.strokeRect(a,b,bw,bh);g.beginPath();g.moveTo(a+bw/2,b);g.lineTo(a+bw/2,b-H*.07);g.stroke()}
  }
  wave(p,low-H*.02-H*.22*late(5600,3000),'#4f7f96e6',0,x+W*.5+2,6)
  const done=still?1036:Math.round(clamp((t-900)/5800)*1036);p.word(`Block ${done.toLocaleString('en')}`,x+W*(p.wide?.2:.32),y+H*.1,z*1.5,GOLD);p.tie(x+W*(p.wide?.2:.32),y+H*.1+z*1.1,700);p.arrow(x+W*.5,high+H*.32,x+W*.5,high+H*.02,late(6200,900));g.globalAlpha=v*late(6600);p.word('65 m up',x+W*.86,high+H*.1,z);g.globalAlpha=1
}
function sacks(p:Pen,v:number){
  const {g,w,h,x,y,W,H,z,late}=p,floor=p.wide?h*.84:y+H*.98,s=Math.min(W*.104,H*.2);g.globalAlpha=v
  p.shape([[0,floor],[w,floor],[w,h],[0,h]],'#6b452a',5,PAPER);crops(p,x-W*.1,w*1.06,floor,H*.15)
  const drop=(a:number,row:number,ms:number,i:number)=>{const q=late(ms,520);if(q>0)p.pic('fertiliser',a,floor-s*.56-row*s*.98-(1-q)*H*.9,s,(rand(i)-.5)*.12)}
  for(let i=0;i<2;i++)drop(x+W*.1+i*s*1.02,0,300+i*260,i)
  const pile=[[0,0],[1,0],[2,0],[3,0],[4,0],[.5,1],[1.5,1],[2.5,1],[3.5,1],[1.5,2],[2.5,2]];pile.forEach(([a,b],i)=>drop(x+W*.46+a*s*1.02,b,1700+i*260,i+5))
  g.globalAlpha=v*late(700);p.word('1961',x+W*.1+s*.39,floor-s*1.5,z*1.5);g.globalAlpha=v*late(4200);p.word('2023',x+W*.46+s*2.04,floor-s*3.5,z*2.1,ORANGE);p.tie(x+W*.46+s*2.04-z*(p.wide?2.4:1),floor-s*3.5+z*.6,4600);g.globalAlpha=v;p.stand('farmer',x+W*.335,floor+H*.02,Math.min(W*.15,H*.34),900);g.globalAlpha=v*late(4700);p.word('1 bag = 50 kilos a hectare',x+W*.5,floor+H*(p.wide?.09:.06),z*.8);g.globalAlpha=1
}
function shoal(p:Pen,v:number){
  const {g,w,h,time,still,t,x,y,W,H,z}=p,u=still?11000:t%15000,top=y+H*(p.wide?.1:.2),n=44,share=u<3200?1:u<5000?mix(1,.05,(u-3200)/1800):u<8000?.05:mix(.05,1,clamp((u-8000)/2800))
  g.globalAlpha=v;wave(p,top,'#3f7285',0,w*1.05,7);for(let i=0;i<12;i++){g.strokeStyle='#ffffff55';g.lineWidth=3;const a=rand(i)*w,b=top+30+rand(i+7)*(h-top);g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+16,b-7,a+32,b);g.stroke()}
  for(let i=0;i<n;i++){const here=clamp(share*n-i);if(!here)continue;const s=W*(.11+rand(i+3)*.06),q=(rand(i)+(still?0:time/(26000+rand(i)*9000)))%1,one=i===0,a=one?x+W*.5+(still?0:Math.sin(time/3400)*W*.16):w+s-q*(w+s*2),b=(one?y+H*.5:top+H*.1+rand(i+11)*H*.72)+(still?0:Math.sin(time/520+i)*7);if(one)p.tie(a-s*.45,b,1100);g.globalAlpha=v*here;p.pic('sardine',a,b,s,still?0:Math.sin(time/260+i)*.07)}
  g.globalAlpha=v;p.word(u<3200?'With the flood':u<8000?'Without it':'Since the 1980s',x+W*.5,y+H*(p.wide?.03:.12),z*1.7,u>=3200&&u<8000?ORANGE:INK);g.globalAlpha=1
}
// One crowd is ten million people
function crowd(p:Pen,v:number){
  const {g,w,time,still,t,x,y,W,H,z,late}=p,u=still?1:clamp((t-900)/5200),all=mix(27,118,u),n=all/10,wl=p.wide?p.h*.8:y+H*.9,s=Math.min(W*.3,H*.42);g.globalAlpha=v
  for(let r=0;r<3;r++)for(let c=0;c<4;c++){const i=r*4+c,f=clamp(n-i);if(f<=0)continue;const a=x+W*(.14+c*.24)+(r%2?W*.04:0)-s/2,b=y+H*(.45+r*.14)+(still?0:Math.sin(time/300+i*1.7)*2);g.save();g.beginPath();g.rect(a-s*.05,b-s,s*1.1*f,s*1.4);g.clip();p.pic('crowd',a+s/2,b-s*.18,s,0,i%2>0);g.restore()}
  p.word(`${Math.round(all)} million`,x+W*.5,y+H*(p.wide?.05:.12),z*2.2,ORANGE);p.tie(x+W*.5-z*(p.wide?5:1),y+H*(p.wide?.05:.12)+z*1.1,900);g.globalAlpha=v*late(300);p.word(String(Math.round(mix(1960,2025,u))),x+W*.5,y+H*(p.wide?.17:.23),z)
  g.globalAlpha=v;const c=Math.min(W*.62,H*.95),a=still?x+W*.5:mix(w+c*.6,x+W*.48,ease(clamp((t-3600)/5200)));p.pic('cargo-ship',a,wl-c*.06+(still?0:Math.sin(time/900)*3),c);wave(p,wl,'#47798c');g.globalAlpha=v*late(6800);p.word('12 million tonnes of wheat',x+W*.5,wl+H*.09,z,GOLD);g.globalAlpha=1
}
// The fertiliser is made from gas. Somebody else has a hand on the tap.
function gas(p:Pen,v:number){
  const {g,w,h,time,still,t,x,y,W,H,z,late}=p,c=still?9000:t%11000,open=c<4600?1:1-clamp((c-4600)/900),floor=p.wide?h*.8:y+H*.92,run=still?0:Math.min(c,5200),fx=x+W*.3;g.globalAlpha=v
  p.shape([[0,floor],[w,floor],[w,h],[0,h]],'#8c8478',4)
  const fw=Math.min(W*.6,H*.95);p.stand('factory',fx,floor+4,fw,-9999,false,open>.5?undefined:'#2b2a3aa0')
  if(open>.05)for(let i=0;i<6;i++){const m=((still?0:time/5200)+i/6)%1;g.globalAlpha=v*open*Math.sin(m*Math.PI)*.8;p.pic('smoke',fx+fw*(-.2+(i%3)*.2)+m*W*.1,floor-fw*.5-m*H*.3,fw*(.16+m*.2),m)}g.globalAlpha=v
  // The pipe, and what's in it
  const py=floor-H*.1,pr=H*.05;g.fillStyle='#c9a53a';g.beginPath();g.rect(fx+W*.2,py-pr,w-fx,pr*2);g.fill();g.stroke();for(let i=0;i<16;i++){const m=1-((i/16)+run/5200)%1,a=mix(fx+W*.22,w,m);if(a<x+W*.74&&open<.95&&!(open>.4))continue;g.fillStyle=ORANGE;g.beginPath();g.arc(a,py,pr*.4,0,7);g.fill()}
  const vx=x+W*.76,turn=(1-open)*-.5;p.pic('valve',vx,py-H*.06,Math.min(W*.34,H*.44),turn*.15+(open>.02&&open<.98?Math.sin(time/60)*.04:0));p.ring(vx,py-H*.08,W*.19,H*.24,clamp((c-5700)/900));p.tie(vx-W*.15,py-H*.14,1200)
  const s=Math.min(W*.09,H*.15);for(let i=0;i<4;i++){const m=((i/4)+run/6800)%1;p.pic('fertiliser',fx-W*.14+m*W*.5,floor+s*.75,s)}
  p.word(open>.5?'Gas':'No gas',vx,y+H*.17,z*2.1,open>.5?INK:ORANGE);g.globalAlpha=v*late(5200);if(open<.5)p.word('June 2025',vx,y+H*.29,z);g.globalAlpha=1
}
function paint(p:Pen){
  p.dots(`rgb(${[0,1,2].map(k=>Math.round(skies.reduce((a,c,i)=>a+c[k]*p.on(i),0)))})`)
  const layer=(v:number,f:(p:Pen,v:number)=>void)=>{if(v>.004)f(p,v)}
  layer(p.on(1),cruise);layer(p.on(2),map);layer(p.on(3,5,7),valley);layer(p.on(4),gauge);layer(p.on(6),lift);layer(p.on(8),shoal);layer(p.on(9),sacks);layer(p.on(10),crowd);layer(p.on(11),gas);layer(p.on(0,12),(q,v)=>cairo(q,v,q.on(12)>.5))
}
export const nile=(root:HTMLElement,reduce:MediaQueryList)=>reel(root,['music-boat','felucca','cruise-ship','nilometer','ramesses','fertiliser','sardine','bulb','cargo-ship','sun','cairo','cliffs','temple','palms','field','nubian','farmer','crowd','factory','valve','dam','smoke'].map(n=>'cast/'+n).concat('multan/nile-relief'),paint,reduce,{
  hold:{2:6500,3:8500,5:6800,6:7800,7:7600,8:11500,9:6000,10:8200,11:8200},
  // A slide travels along the river, a tear jumps in time, a drop puts something on the table and a push goes closer
  cut:(a,b)=>{const n=Math.min(a,b);return n===3||n===4||n===11?'tear':n===1||n===8?'drop':n===2||n===10?'push':'slide'},
  shots:{0:[[0,1.16,.62,.85],[5000,1.03,.5,.6]],2:[[0,1.01,.5,.5],[9000,1.04,.5,.4]],4:[[0,1.12,.42,1],[5200,1.06,.42,.1]],5:[[0,1.12,.45,1],[6000,1.03,.45,.1]],6:[[0,1.1,.15,.9],[6400,1.1,.85,.2]],7:[[0,1.02,.5,.5],[2800,1.03,.5,.5],[7000,1.12,.25,.85]],9:[[0,1.12,.1,.9],[9000,1.03,.6,.5]],10:[[0,1.1,.3,0],[8000,1.02,.5,.2]],11:[[0,1.08,.15,.1],[4600,1.08,.2,.1],[5500,1.12,.85,.1],[11000,1.12,.85,.1]],12:[[0,1.03,.5,.5],[11000,1.15,.5,.8]]}})
