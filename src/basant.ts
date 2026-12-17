// "Bo kata!" One sky over Lahore's roofs: it fills with kites, empties, and fills again. The words are in Tales.tsx.
import {BLUE,GOLD,GREEN,INK,ORANGE,PAPER,PINK,clamp,ease,mix,rand,reel,type Pen} from './reel'
const skies=['#e7dabb','#e5d5a3','#c6d0cf','#d8c4b6','#c9d3cf','#2b2b3f','#d2b9a5','#d9d4c5','#ccd4d0','#ae9876','#bdb196','#302f3b','#2b2b3f','#b3a487'].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)))
// How full the sky is in each scene
const full=[.75,1,0,.1,.3,0,.6,0,0,0,0,0,1,0]
const inks=[ORANGE,PINK,BLUE,GREEN,'#a36bff',PAPER,GOLD]
const years=[1990,2000,2009,2017,2026]
type Shape='guddi'|'patang'|'tukkal'|'machhar'|'pari'|'rocket'|'salai'
const kinds:Shape[]=['guddi','patang','salai','guddi','tukkal','pari','guddi','machhar']
type Kite={u:number,v:number,d:number,a:string,b:string,kind:Shape,roof:number,cut:number,x:number,y:number,s:number}
const kites:Kite[]=Array.from({length:54},(_,i)=>{
  const c=Math.floor(rand(i+3)*inks.length)
  return {u:(i*.618+.07)%1,v:.06+rand(i+90)*.74,d:.5+rand(i+40)*.8,a:inks[c],b:inks[(c+1+Math.floor(rand(i+7)*(inks.length-1)))%inks.length],kind:kinds[i%kinds.length],roof:rand(i+200),cut:-1e9,x:0,y:0,s:0}
})
const order=[...kites.keys()].sort((a,b)=>kites[a].d-kites[b].d)
function kite(g:CanvasRenderingContext2D,kind:Shape,x:number,y:number,s:number,turn:number,a:string,b:string,code=false,rim=false){
  if(s<1)return
  g.save();g.translate(x,y);g.rotate(turn);g.scale(s,s);g.lineJoin='round';g.lineCap='round'
  // Cut from paper like everything else: first the white rim, then the kite and its bamboo
  if(!rim)kite(g,kind,0,0,1,0,a,b,false,true)
  g.strokeStyle=rim?PAPER:'#3a2413';g.lineWidth=rim?.3:.045
  if(rim&&s*g.getTransform().a>20){g.shadowColor='#00000060';g.shadowBlur=8;g.shadowOffsetX=3;g.shadowOffsetY=5}
  const fill=(p:number[][],c:string)=>{g.beginPath();p.forEach(([i,j],n)=>n?g.lineTo(i,j):g.moveTo(i,j));g.closePath();if(!rim){g.fillStyle=c;g.fill();g.fillStyle='#ffffff26';g.beginPath();p.forEach(([i,j],n)=>n?g.lineTo(i*.55-.12,j*.55-.16):g.moveTo(i*.55-.12,j*.55-.16));g.closePath();g.fill();g.beginPath();p.forEach(([i,j],n)=>n?g.lineTo(i,j):g.moveTo(i,j));g.closePath()}g.stroke()}
  const bow=(w:number,y0:number,y1:number)=>{g.beginPath();g.moveTo(-w,y0);g.quadraticCurveTo(0,y1,w,y0);g.stroke()}
  const spine=(p:number,q:number)=>{g.beginPath();g.moveTo(0,p);g.lineTo(0,q);g.stroke()}
  if(kind==='patang'){ // a butterfly
    fill([[0,-.8],[1.05,-.35],[.6,.15],[.75,.8],[0,.45]],a);fill([[0,-.8],[-1.05,-.35],[-.6,.15],[-.75,.8],[0,.45]],b);bow(1.05,-.35,-.95);spine(-.8,.45)
  }else if(kind==='tukkal'){ // a lantern
    g.beginPath();g.moveTo(0,-1);g.bezierCurveTo(1.25,-.8,1.1,.25,.3,.45);g.lineTo(.55,1);g.lineTo(-.55,1);g.lineTo(-.3,.45);g.bezierCurveTo(-1.1,.25,-1.25,-.8,0,-1);g.closePath();g.fillStyle=rim?PAPER:a;g.fill();g.stroke()
    g.beginPath();g.arc(0,-.28,.36,0,7);g.fillStyle=rim?PAPER:b;g.fill();g.stroke();spine(-1,1);bow(.92,-.3,-.05)
  }else if(kind==='machhar'){ // a mosquito: long body, long tail
    fill([[0,-.35],[1.15,-.75],[.85,-.1],[0,.1]],b);fill([[0,-.35],[-1.15,-.75],[-.85,-.1],[0,.1]],b);fill([[0,-1],[.22,-.2],[0,.75],[-.22,-.2]],a)
    g.beginPath();g.moveTo(0,.75);g.bezierCurveTo(.35,1.1,-.35,1.4,.05,1.8);g.stroke()
  }else if(kind==='rocket'){
    fill([[0,-1.35],[.38,-.6],[.38,.7],[.72,1.2],[-.72,1.2],[-.38,.7],[-.38,-.6]],a);fill([[-.38,-.2],[.38,-.2],[.38,.25],[-.38,.25]],b);spine(-1.35,1.2)
  }else{
    fill([[0,-1],[.95,0],[0,1],[-.95,0]],a)
    if(kind==='guddi')fill([[0,-1],[.95,0],[0,1]],b)
    if(kind==='salai')fill([[-.13,-.86],[.13,-.86],[.13,.86],[-.13,.86]],b)
    if(kind==='pari')fill(Array.from({length:10},(_,i)=>{const r=i%2?.2:.48,t=i*Math.PI/5-Math.PI/2;return [Math.cos(t)*r,Math.sin(t)*r]}),b)
    bow(.95,0,-.95);spine(-1,1);fill([[0,.82],[.26,1.28],[-.26,1.28]],b)
  }
  if(code){g.fillStyle=PAPER;g.fillRect(-.36,-.36,.72,.72);g.fillStyle=INK;for(const [c,r] of [[-.31,-.31],[.1,-.31],[-.31,.1]]){g.fillRect(c,r,.21,.21);g.fillStyle=PAPER;g.fillRect(c+.045,r+.045,.12,.12);g.fillStyle=INK;g.fillRect(c+.075,r+.075,.06,.06)}for(let i=0;i<49;i++){const c=i%7,r=Math.floor(i/7);if((c===3||r===3||(c>3&&r>3))&&rand(i+5)>.4)g.fillRect(-.31+c*.089,-.31+r*.089,.075,.075)}}
  g.restore()
}
// Real paper kites, in five colours
const skins=['kite','kite-blue','kite-green','kite-gold','kite-plum']
function star({g}:Pen,x:number,y:number,r:number,fill:string,turn=0){
  g.beginPath();for(let i=0;i<32;i++){const t=i*Math.PI/16+turn,q=i%2?r*.72:r;g.lineTo(x+Math.cos(t)*q*1.5,y+Math.sin(t)*q)}g.closePath();g.fillStyle=fill;g.fill();g.lineWidth=3;g.strokeStyle=INK;g.stroke()
}
type Roof={x:number,w:number,top:number,n:number}
// How high the roofs are in the two street pictures, left to right, as a share of the picture's height
const old=[.95,.93,.93,.93,.93,.87,.87,.87,.87,.99,.97,.97,.97,.97,.99,.87,.87,.87,.9,.94,.94,.94,.94,.94]
const NIGHT='#171c4cb0',DUST='#8f7a5c8c'
const street=(p:Pen)=>({b:p.wide?p.h*1.02:p.y+p.H*1.12,s:p.wide?p.w*.56:p.w*1.2})
function town(p:Pen){
  const {b,s}=street(p),gap=s*.97,list:Roof[]=[]
  for(let a=-gap*.1,n=0;a<p.w;a+=gap)for(let k=0;k<5;k++,n++){const x=a+s*(k+.1)/5;if(x>-s*.1&&x<p.w)list.push({x,w:s/5*.8,top:b-s*.5207*old[Math.min(23,Math.round((k+.5)*4.8))],n})}
  return list
}
// The same row again and again, all the way down behind the card
function rows(p:Pen,tint?:string){const {b,s}=street(p);p.strip('oldtown',b,s,0,tint);for(let y=b+s*.4,i=1;y-s*.5<p.h;y+=s*.42,i++)p.strip('oldtown',y,s*1.1,s*i*.37,tint)}
function paint(p:Pen){
  const {g,w,h,time,t,on,late,z,x,y,W,H}=p,cx=x+W/2
  const sky=[0,1,2].map(k=>Math.round(skies.reduce((a,c,i)=>a+c[k]*on(i),0)))
  const night=on(12),dark=on(5,11,12),grown=on(9)*late(200,5200)+on(10,11,12,13),roofs=town(p),base=Math.max(...roofs.map(r=>r.top)),mood=on(0,1)+on(4)*.8+night+on(5)*.45
  p.dots(`rgb(${sky})`)
  // The sun, or the fireworks that opened the festival at midnight
  const sun=on(0,1)
  if(sun>0)p.depth(.1,()=>{g.globalAlpha=sun;p.pic('sun',x+W*.82,y+H*.2,Math.min(W,H)*.46,p.still?0:time/24000);g.globalAlpha=1})
  if(on(5,12)>0)for(let i=0;i<6;i++){
    const cycle=2600+rand(i)*1200,u=p.still?.55:((time+i*700)%cycle)/cycle,seed=i*31+(p.still?0:Math.floor((time+i*700)/cycle)),fx=x+W*(.08+rand(seed)*.84),fy=y+H*(.04+rand(seed+5)*.45),r=ease(clamp(u*1.6))*Math.min(W,H)*(.1+rand(seed+2)*.12)
    g.globalAlpha=on(5,12)*(1-u);g.strokeStyle=inks[seed%inks.length];g.lineWidth=3.5;g.lineCap='round';g.beginPath();for(let k=0;k<18;k++){const a=k*Math.PI/9;g.moveTo(fx+Math.cos(a)*r*.55,fy+Math.sin(a)*r*.55);g.lineTo(fx+Math.cos(a)*r,fy+Math.sin(a)*r+u*14)}g.stroke();g.globalAlpha=1
  }
  // The Badshahi Mosque, far behind
  p.depth(.4,()=>{const mw=Math.min(W*.74,h*.8),ma=x+W*.36,mb=base+mw*.06;g.globalAlpha=1;p.stand('mosque',ma,mb,mw,-9999);if(dark>.02){g.globalAlpha=dark;p.stand('mosque',ma,mb,mw,-9999,false,NIGHT)}g.globalAlpha=1})
  // Kites: their strings run down to whoever is flying them
  const amount=full.reduce((a,v,i)=>a+v*on(i),0)*(1-on(6)*late(1800,5200)),size=clamp(Math.min(w,h)*.05,17,54)
  for(const i of order){
    const k=kites[i],n=p.wide?54:34;if(i>=n)continue
    const here=ease(clamp(amount*n-i)),roof=roofs[Math.floor(k.roof*roofs.length)],hx=roof.x+roof.w*(.25+(i%3)*.25),hy=roof.top-size*.9
    const gust=p.still?0:Math.sin(time/1700+i)*.016+Math.sin(time/610+i*2.3)*.006,X=(k.u+gust)*w,Y=mix(hy,base*k.v+(p.still?0:Math.sin(time/900+i*1.7)*10),here),s=size*k.d*(.3+.7*here)
    ;[k.x,k.y]=p.where(X,Y);k.s=here>.5?s:0
    const gone=p.still?-1:time-k.cut
    if(gone>=0&&gone<5200){const f=gone/1000;k.s=0;g.globalAlpha=clamp(5.2-f)*here;p.pic(skins[i%5],X+f*w*.055,Y+f*f*h*.018,s*2.1,Math.sin(f*3)*.8+f*.5);if(f<1.3){g.globalAlpha=1;star(p,X,Y,z*2.1*ease(clamp(f*4)),GOLD);p.word('Bo kata!',X,Y,z*.95)}g.globalAlpha=1;continue}
    if(here<.02)continue
    p.depth(.55+k.d*.6,()=>{g.globalAlpha=Math.min(1,here*2);if(k.d>.75){g.strokeStyle=night>.5?'#ffffff88':'#12110f66';g.lineWidth=1.1;g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(mix(X,hx,.35),mix(Y,hy,.75),hx,hy);g.stroke()}
    {const turn=(p.still?0:Math.sin(time/800+i)*.2)+(k.u-.5)*.5;if(night>.5||i%4===2)kite(g,k.kind,X,Y,s,turn,k.a,k.b,night>.5);else p.pic(skins[i%5],X,Y,s*2.1,turn)}g.globalAlpha=1})
  }
  // The roofs, and everybody on them
  // Lahore fills in behind them
  if(grown>.01)p.depth(.7,()=>{const {s}=street(p),q=ease(clamp(grown*1.15)),tint=dark>.5?NIGHT:undefined;p.strip('newtown',base+s*.3*(1-q)+s*.06,s*.94,s*.55,tint);p.strip('newtown',base+s*.42*(1-q)+s*.14,s*1.06,s*.2,tint)})
  // Families on the roofs, then people on their own with a phone
  {const s=street(p).s*.24,hop=(i:number)=>p.still?0:Math.abs(Math.sin(time/(on(4)>.5?190:380)+i*1.3))*s*.05*clamp(mood),up=clamp(mood*1.4),alone=on(11)
    if(up>.01)roofs.forEach((r,i)=>{if(i%2)return;g.globalAlpha=up;p.pic('rooffamily',r.x+r.w/2,r.top-s*.2+s*.9*(1-up)-hop(i),s,0,i%4>0,dark>.5?'#171c4c70':undefined)})
    if(alone>.01)roofs.forEach((r,i)=>{if(i%2)return;const q=late(400+i*330,700);g.globalAlpha=alone*q;p.pic('phonepeople',r.x+r.w*.6,r.top-s*.18+s*.8*(1-q),s*1.5,0,i%4>0)});g.globalAlpha=1}
  rows(p);{const d=dark,u=clamp(on(9,10,13));if(d>.02){g.globalAlpha=d;rows(p,NIGHT)}if(u>.02){g.globalAlpha=u;rows(p,DUST)}g.globalAlpha=1}
  // The air itself
  const haze=on(9)*(.2+.5*late(600,4600))+on(10)*.22+on(11)*.12+on(13)*.42
  if(haze>0){const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,`rgba(150,112,66,${haze*.75})`);a.addColorStop(.75,`rgba(171,134,86,${haze*1.25})`);a.addColorStop(1,`rgba(171,134,86,${haze})`);g.fillStyle=a;g.fillRect(0,0,w,h)}
  {const k=on(9);if(k>.01)for(let i=0;i<9;i++){const q=Math.min(W,H)*(.7+rand(i)*.6),u=((rand(i+3)+(p.still?0:time/(42000+i*5000)))%1.4-.2)*w;g.globalAlpha=k*clamp(late(600,4200)*2-i*.1)*.46;p.pic('smoke',u,h*(.16+(i%5)*.13),q,0,i%2>0)}g.globalAlpha=1}
  let v=on(5)
  if(v>0){
    for(const r of roofs)for(let j=0;j<5;j++){const a=r.x+r.w*(.1+j*.2),b=r.top-p.h*.014,f=p.still?1:.8+Math.sin(time/90+r.n*3+j*2)*.2,lit=v*late(300+((r.n*5+j)%11)*170,300);g.globalAlpha=lit*.3;g.fillStyle=GOLD;g.beginPath();g.arc(a,b-6,17*f,0,7);g.fill();g.globalAlpha=lit;g.fillStyle=ORANGE;g.beginPath();g.ellipse(a,b-7,3.6,8*f,0,0,7);g.fill()}
    g.globalAlpha=v*late(200);const s=Math.min(W,H),f=p.still?1:1+Math.sin(time/130)*.06;const q=g.createRadialGradient(x+W*.34,y+H*.28,0,x+W*.34,y+H*.28,s*.42*f);q.addColorStop(0,'#ffda24aa');q.addColorStop(1,'#ffda2400');g.fillStyle=q;g.fillRect(x-W*.2,y-H*.2,W*1.2,H);p.pic('oil-lamp',x+W*.34,y+H*.36,s*.42);p.tie(x+W*.34-s*.17,y+H*.38,800);g.globalAlpha=v*late(900);p.pic('sweets',x+W*.75,y+H*.44,s*.4);g.globalAlpha=1
  }
  v=on(0)
  if(v>0){g.globalAlpha=v;const a=p.still?0:Math.sin(time/1100)*.14;p.pic('kite',cx+a*W*.3,y+H*.42,Math.min(W,H)*.56*late(150,800),a);p.tie(cx+a*W*.3-Math.min(W,H)*.2,y+H*.44,900);g.globalAlpha=1}
  v=on(1)
  if(v>0)for(let i=0;i<9;i++){const grow=late(200+i*110,900)*v,wide=Math.min(W,H)*(.11+rand(i)*.07);p.pic('mustard',x+W*(i+.5)/9,h*(p.wide?1:0)+(p.wide?0:base+H*.2)+wide*2.4*(1-grow)-wide*.9,wide,p.still?0:Math.sin(time/1000+i)*.07);if(i===1)p.tie(x+W*(i+.5)/9,h*(p.wide?1:0)+(p.wide?0:base+H*.2)-wide*1.9,1500)}
  v=on(2)
  if(v>0)(([['Patang','patang'],['Tukkal','tukkal'],['Machhar','machhar'],['Pari','pari'],['Salai marka','salai'],['Rocket gudda','rocket']]) as [string,Shape][]).forEach(([name,kind],i)=>{
    const a=x+W*(.18+(i%3)*.32),b=y+H*(i<3?.12:.54),s=Math.min(W*.1,H*.105)*late(250+i*380,600)*v;kite(g,kind,a,b+(p.still?0:Math.sin(time/700+i)*6),s,p.still?0:Math.sin(time/900+i*2)*.12,inks[i],inks[(i+3)%7])
    g.globalAlpha=late(500+i*380,400)*v;p.word(name,a,b+H*.21,z*.82);g.globalAlpha=1;if(kind==='machhar')p.tie(a-s*.5,b,1700)
  })
  v=on(3)
  if(v>0){
    const bx=x+W*.24,by=y+H*.66,r=Math.min(W,H)*.23,mag=Math.min(W*.27,H*.33),ox=x+W*.7,oy=y+H*.36;g.globalAlpha=v
    g.strokeStyle='#d6247f';g.lineWidth=3;g.beginPath();g.moveTo(bx,by-r*.5);g.bezierCurveTo(bx+r,by-r*2.4,ox-mag*1.6,oy+mag*.9,ox,oy);g.stroke()
    p.pic('string-ball',bx,by,r*1.5*late(100),p.still?0:Math.sin(time/500)*.06)
    const q=late(900,700);g.save();g.beginPath();g.arc(ox,oy,mag*q,0,7);g.fillStyle=PAPER;g.fill();g.save();g.clip();g.translate(ox,oy);g.rotate(-.5)
    g.fillStyle='#ff5fa8';g.fillRect(-mag,-mag*.17,mag*2,mag*.34);g.strokeStyle='#d6247f';g.lineWidth=4;g.beginPath();const slide=p.still?0:time/28%40;for(let i=-mag-40;i<mag+40;i+=20){g.moveTo(i+slide,-mag*.17);g.lineTo(i+slide+mag*.17,mag*.17)}g.stroke()
    for(let i=0;i<26;i++){const a=((i*.31+(p.still?0:time/26000))%1*2-1)*mag,side=i%2?1:-1,s=mag*(.07+rand(i)*.1);g.save();g.translate(a,side*mag*(.14+rand(i+4)*.06));g.rotate(rand(i+8)*6);p.shape([[0,-s],[s*.7,s*.5],[-s*.6,s*.7]],Math.sin(time/240+i*3)>.6?'#ffffff':'#8fe3ff',2);g.restore()}
    g.restore();g.lineWidth=6;g.strokeStyle=INK;g.stroke();g.restore()
    g.globalAlpha=v*late(1500);p.word('Manjha',bx,by+r*1.25,z*1.1);p.word('Powdered glass',ox,oy+mag*1.18,z);g.globalAlpha=v;p.tie(ox-mag*.6,oy+mag*.62,1900);g.globalAlpha=1
  }
  v=on(4)
  if(v>0){
    const f=p.still?3.4:(t/1000)%7,s=Math.min(W,H)*.125,cut=clamp((f-2.9)/.25),away=Math.max(0,f-3),saw=f<3?Math.sin(f*9)*W*.012*clamp(f):0
    const ax=x+W*(.3+.05*Math.sin(f*1.4)),ay=y+H*.2,bx=x+W*(.68-.04*Math.sin(f*1.7))+away*away*W*.035,by=y+H*.23+away*away*H*.012,ha=[x+W*.86,base-H*.12],hb=[x+W*.16,base-H*.12],mxx=x+W*.5+saw,my=y+H*.49
    g.globalAlpha=v*clamp(f*3)*clamp((7-f)*2);g.lineWidth=3;g.strokeStyle=INK;g.beginPath();g.moveTo(ax,ay);g.lineTo(mxx,my);g.lineTo(ha[0],ha[1]);g.stroke()
    g.strokeStyle='#d6247f';g.beginPath();if(!cut){g.moveTo(bx,by);g.lineTo(mxx,my);g.lineTo(hb[0],hb[1])}else{g.moveTo(bx,by);g.quadraticCurveTo(bx-W*.04,by+H*.12,bx-W*.1+Math.sin(f*5)*10,by+H*.2);g.moveTo(hb[0],hb[1]);g.quadraticCurveTo(hb[0]+W*.1,hb[1]-H*.1*Math.max(0,1-away),hb[0]+W*.2,hb[1]+H*.03)}g.stroke()
    if(f<3&&f>.8)for(let i=0;i<7;i++){const a=i*.9+Math.floor(f*14),r=s*(.2+rand(a+i)*.45);g.strokeStyle=i%2?GOLD:PAPER;g.lineWidth=4;g.beginPath();g.moveTo(mxx+Math.cos(a)*r*.4,my+Math.sin(a)*r*.4);g.lineTo(mxx+Math.cos(a)*r,my+Math.sin(a)*r);g.stroke()}
    p.pic('kite-gold',ax,ay,s*2.4,Math.sin(f*2)*.15);p.pic('kite-blue',bx,by,s*2.4,cut?away*1.3+Math.sin(f*4)*.4:-Math.sin(f*2)*.15)
    if(cut){const r=z*3.1*ease(clamp((f-2.95)*3.2))*(1+Math.sin(f*11)*.03);star(p,x+W*.5,my,r,GOLD,f*.1);p.word('Bo kata!',x+W*.5,my,z*1.9*ease(clamp((f-2.95)*3.2))+1,ORANGE)}
    g.globalAlpha=1;p.tie(bx-s*.6,by+s*.7,400)
  }
  v=on(6)
  if(v>0){g.globalAlpha=v;const q=late(700,900),ly=y+H*.56,end=mix(0,w,q);g.strokeStyle='#5c5c5c';g.lineWidth=5;g.beginPath();g.moveTo(0,ly-H*.06);g.lineTo(end,ly+H*.04);g.stroke();g.strokeStyle='#ffffff';g.lineWidth=2;const s=p.still?.6:(time/1500)%1;g.beginPath();g.moveTo(w*s,ly-H*.06+H*.1*s);g.lineTo(w*(s+.08),ly-H*.06+H*.1*(s+.08));g.stroke();g.globalAlpha=v*late(1500);p.word('Wire. Nylon. Chemicals.',cx,ly-H*.2,z*1.4,ORANGE);p.tie(cx-z*4.6,ly-H*.17,1500);g.globalAlpha=1}
  v=on(7)
  if(v>0){
    g.globalAlpha=v;const ly=y+H*.62,sag=(a:number)=>ly+Math.sin(clamp(a/w)*Math.PI)*H*.06;g.strokeStyle=INK;g.lineWidth=3;for(const d of [0,H*.05]){g.beginPath();for(let a=0;a<=w;a+=w/30)g.lineTo(a,sag(a)+d);g.stroke()}
    const year=2012+(p.still?5:Math.min(5,Math.floor(Math.max(0,t-700)/900)));p.word(String(year),cx,y+H*.16,z*2.4,GOLD)
    p.pic('kite-plum',x+W*.8,sag(x+W*.8)+H*.07,Math.min(W,H)*.17,2.4+(p.still?0:Math.sin(time/700)*.07),false,'#b8a98c90');p.tie(x+W*.8-Math.min(W,H)*.06,sag(x+W*.8)+H*.1,1300)
    const c=Math.min(W,H)*.3,hop=p.still?0:Math.max(0,Math.sin(time/1300))**14;p.pic('crow',x+W*.36,sag(x+W*.36)-c*.42-hop*c*.2,c,p.still?0:Math.sin(time/1900)*.05);g.globalAlpha=1
  }
  if(night>0){
    g.globalAlpha=night;const ry=p.wide?h*.9:base+H*.02,rh=p.wide?h*.1:H*.16;g.fillStyle='#2b2b33';g.fillRect(0,ry,w,h-ry);g.fillStyle=GOLD;const run=p.still?0:time/6%80;for(let a=-80;a<w+80;a+=80)g.fillRect(a+run,ry+rh*.62,42,5)
    const bw=Math.min(W*.22,H*.3),n=p.wide?4:3;for(let i=0;i<n;i++){const a=p.still?x+W*(.2+i*.3):((time/4.2*(1+i*.06)+i*(w+bw*2)/n)%(w+bw*2))-bw;p.pic('motorbike',a,ry-bw*.36+(p.still?0:Math.abs(Math.sin(time/90+i))*2),bw)}
    {const s=Math.min(W,H)*.15*late(400,800),a=cx-W*.08+(p.still?0:Math.sin(time/1500)*W*.03),b=y+H*.24+(p.still?0:Math.sin(time/900)*8);kite(g,'guddi',a,b,s,p.still?.1:Math.sin(time/1100)*.16,ORANGE,GOLD,true);p.tie(a,b+s*.98,1000)}
    g.globalAlpha=night*late(900);p.word('1.4 million rods',cx,ry+rh*(p.wide?.62:.8),z*1.05,GOLD);g.globalAlpha=1
  }
  // Today. The same roofs, with bags where the kites were
  v=on(9)
  if(v>0){g.globalAlpha=v;const n=Math.round(clamp(((p.still?9999:t)-600)/4200)*1000);p.word(n>=1000?'1,000+':String(n),cx,y+H*.22,Math.min(W*.17,H*.26),ORANGE);p.tie(cx-Math.min(W*.17,H*.26)*(p.wide?.8:.2),y+H*(p.wide?.25:.36),1400);p.word('Air quality index',cx,y+H*.42,z);g.globalAlpha=v*late(4600);p.word('Over 300 is hazardous',cx,y+H*.51,z*.8);g.globalAlpha=1}
  const bags=on(10)+on(13)*.3
  if(bags>0)for(let i=0;i<15;i++){const q=i<4||on(10)>.02?bags:0;if(i>=4&&on(13)>.5)continue;const u=((p.still?rand(i):time/(15000+rand(i+2)*12000)+rand(i))%1),s=Math.min(W,H)*(.09+rand(i+7)*.13);g.globalAlpha=Math.min(1,q*1.4);p.pic('plastic-bag',u*(w+s*2)-s,base*(.1+rand(i+20)*.66)+(p.still?0:Math.sin(time/700+i)*16),s,p.still?rand(i)-.5:Math.sin(time/620+i*2)*.5,i%2>0)}
  v=on(10)
  if(v>0){g.globalAlpha=v;const n=p.wide?6:4,s=w/n*1.45;for(let i=0;i<n;i++)p.pic('rubbish',(i+.5)*w/n,(p.wide?h:base+H*.5)-s*.12+(1-late(300+i*260,800))*H*.8,s,0,i%2>0);p.word('3.9 million tonnes a year',cx,y+H*.1,z*1.25);{const s=Math.min(W,H)*.34,a=cx+W*.04+(p.still?0:Math.sin(time/1300)*W*.05),b=y+H*.4+(p.still?0:Math.sin(time/830)*H*.04),q=late(500,900);p.pic('plastic-bag',a,mix(base,b,q),s,p.still?.1:Math.sin(time/700)*.22);p.tie(a-s*.18,mix(base,b,q)+s*.42,700)}g.globalAlpha=1}
  v=on(11)
  if(v>0){
    const tall=H*.8,pw=p.pic('smartphone',-9999,0,100)||200,wide=tall*100/pw,sx=cx+W*.06,sy=y+H*.46,sw=wide*.86,sh=tall*.9;g.globalAlpha=v*.5;g.fillStyle='#40e0ff';g.beginPath();g.arc(sx,sy,tall*.62,0,7);g.fill();g.globalAlpha=v;p.pic('smartphone',sx,sy,wide);p.tie(sx-wide*.46,sy+tall*.2,900)
    // Somebody is watching kites on it
    g.save();g.beginPath();g.roundRect(sx-sw/2,sy-sh/2,sw,sh,wide*.07);g.clip();const beat=p.still?0:time/1900,k=Math.floor(beat),go=ease(clamp((beat%1-.62)/.3))
    for(const d of [0,1]){const n=k+d,oy=sy+(d-go)*sh;g.fillStyle=[GOLD,PINK,'#40c9ff',ORANGE,GREEN][n%5];g.fillRect(sx-sw/2,oy-sh/2,sw,sh+1);p.pic(skins[(n*2+1)%5],sx,oy-sh*.06,sw*.66,p.still?0:Math.sin(time/300)*.25);g.fillStyle=INK;for(let i=0;i<3;i++){g.beginPath();g.arc(sx+sw*.38,oy+sh*(.1+i*.1),sw*.055,0,7);g.fill()}g.fillRect(sx-sw*.42,oy+sh*.36,sw*.5,sh*.018);g.fillRect(sx-sw*.42,oy+sh*.4,sw*.34,sh*.018)}
    g.restore();g.globalAlpha=1
  }
  v=on(13)
  if(v>0){g.globalAlpha=v;const ly=y+H*.5;g.strokeStyle=INK;g.lineWidth=3;for(const d of [0,H*.06]){g.beginPath();g.moveTo(0,ly+d);g.quadraticCurveTo(w/2,ly+H*.14+d,w,ly+d);g.stroke()}const s=Math.min(W,H)*.42;g.filter='saturate(.45) brightness(.86)';p.pic('kite',cx,ly+H*.17,s,2.5+(p.still?0:Math.sin(time/900)*.06));g.filter='none';g.globalAlpha=1;p.tie(cx-s*.34,ly+H*.15,900)}
  // Multan, where I grew up, in five Landsat pictures. land-data/README.md says how they were made
  v=on(8)
  if(v>0){
    const c=p.still?11:(t/1000)%17,step=clamp((c-1.4)/2.2,0,years.length-1),n=Math.min(years.length-2,Math.floor(step)),f=ease(clamp((step-n-.45)/.55)),ph=p.wide?H*.94:H*.97,pw=Math.min(W,ph*10/9),px=cx-pw/2,py=y+H*1.02-ph,iw=Math.max(pw,ph*10/9)
    g.globalAlpha=v;p.shape([[px+8,py+8],[px+pw+8,py+8],[px+pw+8,py+ph+8],[px+8,py+ph+8]],INK)
    g.save();g.beginPath();g.rect(px,py,pw,ph);g.clip();g.fillStyle='#8b8a6c';g.fillRect(px,py,pw,ph);const mid=py+ph/2;p.pic(String(years[n]),cx,mid,iw);g.globalAlpha=v*f;p.pic(String(years[n+1]),cx,mid,iw)
    const late2=clamp((c-11)/1)*clamp((16.6-c)*2);if(late2>0&&!p.still){g.globalAlpha=v*late2*(.72+.2*Math.sin(time/260));p.pic('new',cx,mid,iw)}g.restore()
    g.globalAlpha=v;g.lineWidth=5;g.strokeStyle=INK;g.strokeRect(px,py,pw,ph);p.word(late2>.4?'New since 1990':String(years[Math.round(step-n+.0)?n+1:n]),px+pw*.5,py+ph*.09,z*(late2>.4?1.5:2.3),late2>.4?ORANGE:GOLD)
    const ring=clamp((c-8.6)*1.5)*clamp((11-c)*2);if(ring>0||p.still){g.globalAlpha=v*(p.still?1:ring);g.lineWidth=5;g.strokeStyle=GOLD;g.beginPath();g.ellipse(cx+iw*.225,mid-iw*.9*.355,iw*.135,iw*.115,0,0,7);g.stroke()}
    g.globalAlpha=1;if(p.still||(c>8.6&&c<16.6))p.tie(cx+iw*.1,mid-iw*.9*.36,8600)
  }
}
export const basant=(root:HTMLElement,reduce:MediaQueryList)=>reel(root,['cast/kite','cast/string-ball','cast/crow','cast/mustard','cast/motorbike','cast/oil-lamp','cast/sweets','cast/plastic-bag','cast/rubbish','cast/smartphone',...['kite-blue','kite-green','kite-gold','kite-plum','sun','mosque','oldtown','newtown','rooffamily','phonepeople','smoke'].map(n=>'cast/'+n),'multan/new',...years.map(n=>'multan/'+n)],paint,reduce,{hold:{4:5200,7:5200,8:15500,9:5600,10:4200},tap:(a,b)=>{
  let best:Kite|undefined,near=1e9
  for(const k of kites){const d=Math.hypot(k.x-a,k.y-b);if(k.s&&d<Math.max(34,k.s*1.5)&&d<near){near=d;best=k}}
  if(best)best.cut=performance.now()
},cut:(a,b)=>[a,b].includes(8)?'drop':b===3&&a===2||a===3?'push':[a,b].includes(11)?'tear':[a,b].includes(5)||a+b===19?'slide':'fade',shots:{
  0:[[0,1.03,.5,.5],[9000,1.12,.45,.35]],1:[[0,1.12,.5,.15],[5000,1.09,.5,1]],2:[[0,1.02,.5,0],[9000,1.05,.5,0]],3:[[0,1.02,.4,.6],[1300,1.03,.4,.6],[2400,1.09,.75,.8],[9000,1.11,.75,.8]],
  4:[[0,1.03,.5,.4],[2700,1.06,.5,.45],[3050,1.2,.5,.48],[3500,1.14,.52,.46],[9000,1.04,.6,.4]],5:[[0,1.15,.3,.35],[8000,1.03,.55,.5]],6:[[0,1.13,.1,.5],[6000,1.13,.95,.5]],7:[[0,1.02,.5,.5],[8000,1.14,.6,.6]],
  8:[[0,1.02,.5,.5],[8000,1.03,.5,.5],[9000,1.16,.75,.2],[11000,1.16,.75,.2],[12400,1.02,.5,.5]],9:[[0,1.15,.5,.1],[6000,1.03,.5,.5]],12:[[0,1.14,.5,0],[7000,1.06,.5,.9]],13:[[0,1.02,.5,.5],[9000,1.14,.5,.7]]
}})
