// "Eight degrees." One piece of land northeast of Multan, before and after it was cleared. The words are in Tales.tsx, the sums in land-data.
import {GOLD,INK,ORANGE,PAPER,clamp,ease,mix,rand,reel,type Pen} from './reel'
import {dark,gap,nights,outline} from './multan.json'
const skies=['#e7dabb','#d8cba6','#dcd3b4','#e6dcbd','#e2cfa6','#e7dabb','#20223a','#25273f','#b9c4c4','#d3c8ae','#c4d1cf','#e7dabb'].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)))
const NIGHT='#1c2250b8'
/** Where the bottom row of buildings stands, and how wide one strip of them is. */
const street=(p:Pen)=>({b:p.wide?p.h*1.01:p.y+p.H*1.1,s:p.wide?p.w*.52:p.w*1.15})
// Rows of real houses, one in front of the other, all the way down behind the card
function city(p:Pen,lift=0,tint?:string,rows=3){
  const {b,s}=street(p),tall=s*.5
  p.strip('newtown',b-tall*.42-lift,s*.8,s*.3,tint);let y=b-lift;for(let i=0;i<rows&&y-tall<p.h;i++){p.strip('oldtown',y,s*(1+i*.12),s*i*.37,tint);y+=tall*.8}
}
// One moon for every year of nights. Higher is warmer. Missing years are missing.
function moons(p:Pen,v:number){
  const {g,x,y,W,H,z,late,still,time}=p,at=(yr:number)=>x+W*(.05+(yr-1985)/40*.9),up=(d:number)=>y+H*.4-d*H*.14,r=Math.min(W*.05,H*.085)*(p.wide?1:1.3);g.globalAlpha=v
  if(p.wide)city(p,-p.h*.2,NIGHT,1);else city(p,0,NIGHT)
  {const c=Math.min(W*.3,H*.34);p.stand('charpai',x+W*.8,p.wide?p.h*.93:y+H*1.06,c,500)}
  g.strokeStyle=PAPER;g.lineWidth=2.5;g.setLineDash([3,9]);g.beginPath();g.moveTo(x,up(0));g.lineTo(x+W,up(0));g.stroke();g.setLineDash([])
  nights.forEach(([yr,d],i)=>{const q=late(300+i*130,500);if(q<=0)return;g.globalAlpha=v*clamp(q*2);p.pic('moon',at(yr),mix(y+H*.8,up(d),q)+(still?0:Math.sin(time/700+i)*2),r)})
  g.globalAlpha=v;for(const yr of [1985,2005,2025])p.word(String(yr),at(yr),y+H*.7,z*.8);p.word('Nights at the airport',x+W*(p.wide?.2:.26),y+H*(p.wide?.05:.1),z*.8)
  g.globalAlpha=v*late(1200);p.word('No readings',at(2017),up(-.9),z*.6);g.globalAlpha=v;g.lineCap='round'
  const q=late(5000,1400);if(q>0){g.strokeStyle=ORANGE;g.lineWidth=z*.3;g.beginPath();g.moveTo(at(1985),up(-.75));g.lineTo(mix(at(1985),at(2025),q),mix(up(-.75),up(1.3),q));g.stroke()}g.globalAlpha=v*late(6200);p.word('+2 degrees',at(2006),up(1.7),z*1.6,ORANGE);p.tie(at(1985),up(-.75),5200);g.globalAlpha=1
}
// A satellite picture pinned to the page, with the project's edge drawn on in marker. Returns where things are.
function sheet(p:Pen,v:number,names:[string,number][],drawn:number){
  const {g,x,y,W,H,z}=p,s=Math.min(W,H*1.0*820/700),q=s*700/820,x0=x+W/2-s/2,y0=y+H*.5-q/2,e=[[x0-7,y0-7],[x0+s+7,y0-5],[x0+s+5,y0+q+7],[x0-5,y0+q+6]];g.save();g.globalAlpha=v;g.shadowColor='#000000a0';g.shadowBlur=24;g.shadowOffsetY=10;p.shape(e,PAPER,14,PAPER);g.restore()
  for(const [n,a] of names)if(a>.004){g.globalAlpha=v*a;p.pic(n,x0+s/2,y0+q/2,s)}
  if(drawn>0){g.globalAlpha=v;g.save();g.lineCap=g.lineJoin='round';const n=outline.length,m=drawn*(n-1);for(const [c,wide] of [[PAPER,z*.42],[ORANGE,z*.22]] as [string,number][]){g.strokeStyle=c;g.lineWidth=wide;g.beginPath();for(let i=0;i<=Math.floor(m);i++)g.lineTo(x0+outline[i][0]*s,y0+outline[i][1]*q);const k=Math.floor(m),f=m-k;if(k<n-1&&f>0)g.lineTo(x0+mix(outline[k][0],outline[k+1][0],f)*s,y0+mix(outline[k][1],outline[k+1][1],f)*q);g.stroke()}g.restore()}
  return {x0,y0,s,q}
}
/** The westernmost point of the outline, where the string is pinned. */
const west=outline.reduce((a,b)=>b[0]<a[0]?b:a)
function land(p:Pen,v:number){
  const {g,z}=p,late:Pen['late']=p.scene===1?p.late:()=>1,f=late(5200,1500),{x0,y0,s,q}=sheet(p,v,[['site-2009',1],['site-2026',f]],late(900,3600));if(p.scene===1)p.tie(x0+west[0]*s,y0+west[1]*q,3400)
 ;g.globalAlpha=v;p.word(f<.5?'2009':'2026',x0+s*.14,y0+q*.91,z*1.9,GOLD);p.word('Multan is down here',x0+s*.5,y0+q*.95,z*.7)
  g.globalAlpha=v*late(7000);p.word('11 km across',x0+s*.85,y0+q*.95,z*.7);g.globalAlpha=1
}
// How much of the orchard inside the line was still green each early summer, per cent
const left=[89,93,74,66,46,34,38,30,19,11,10,10,9,10]
function greens(p:Pen,v:number){
  const {g,z,t,still}=p,m=still?13:clamp((t-900)/8200)*13,i=Math.min(12,Math.floor(m)),f=ease(clamp((m-i)*2-.6)),{x0,y0,s,q}=sheet(p,v,[[`green-${2013+i}`,1],[`green-${2014+i}`,f]],1),n=i+(f>.5?1:0)
  g.globalAlpha=v;p.word(String(2013+n),x0+s*.14,y0+q*.91,z*1.9,GOLD);p.word(`${left[n]}% of the thick orchard left`,x0+s*.62,y0+q*.92,z*1.05,left[n]<50?ORANGE:PAPER);g.globalAlpha=1;if(p.scene===2)p.tie(x0+s*.62-z*6.4,y0+q*.92-z*.1,600)
}
// The cleared land against farmland that was just as green. The dotted line is the farmland.
function chart(p:Pen,v:number,list:number[][],from:number,to:number,night:boolean){
  const {g,h,x,y,W,H,z,late,still,time}=p,base=y+H*(p.wide?.66:.7),at=(yr:number)=>x+W*(.04+(yr-2000)/25*.84),up=(d:number)=>base-d*H*.145,ink=night?PAPER:INK;g.globalAlpha=v
  if(night)city(p,p.wide?-h*.24:-H*.1,NIGHT,1);else{const gr=p.wide?h*1.0:y+H*1.12;p.strip('orchard',gr,p.wide?p.w*.5:p.w)}
  g.lineCap=g.lineJoin='round';g.strokeStyle=ink;g.lineWidth=z*.12;g.setLineDash([2,z*.5]);g.beginPath();g.moveTo(at(1999.5),base);g.lineTo(at(2026),base);g.stroke();g.setLineDash([])
  p.word('Farmland that stayed',at(2006),base+H*.115,z*.8)
  const m=mix(from,to,late(600,to>14?4200:3600)),pts:number[][]=[];for(let i=0;i<=Math.floor(m);i++)pts.push([at(list[i][0]),up(list[i][1])]);{const k=Math.floor(m),f=m-k;if(k<list.length-1)pts.push([mix(at(list[k][0]),at(list[k+1][0]),f),mix(up(list[k][1]),up(list[k+1][1]),f)])}
  for(const [c,wide] of [[PAPER,z*.62],[ORANGE,z*.32]] as [string,number][]){g.strokeStyle=c;g.lineWidth=wide;g.beginPath();for(const [a,b] of pts)g.lineTo(a,b);g.stroke()}
  const [a,b]=pts[pts.length-1];p.pic(night?'moon':'sun',a,b,Math.min(W*.13,H*.2),night||still?0:time/9000);if(to<14) p.tie(pts[0][0],pts[0][1],1000)
  g.globalAlpha=v;for(const yr of [2000,2013,2025])p.word(String(yr),at(yr),base+H*.19,z*.8)
  g.globalAlpha=v;p.word('The cleared land',at(2005.5),up(.95),z*.95,ORANGE)
  if(to>14){g.globalAlpha=v*late(1200);p.word('Clearing',at(2014.2),up(night?1.75:2.2),z*.85,GOLD);g.globalAlpha=v*late(5000);p.word(night?'+1 degree':'+3 degrees',at(2014),up(night?2.9:4.1),z*1.9,ORANGE);if(p.wide)p.tie(at(2014)-z*4.2,up(night?2.9:4.1)+z*.8,5300);else p.tie(a,b+H*.05,5300)}
  else{g.globalAlpha=v;p.ring(at(2006.5),base,W*.31,H*.07,late(4600,900),GOLD)}
  g.globalAlpha=1
}
// Thick orchard on the left, the rest on the right, and one bulldozer
function halves(p:Pen,v:number){
  const {g,w,h,x,y,W,H,z,late,still,time}=p,ground=p.wide?h*.78:y+H*.84,mid=x+W*.5,run=still?1:late(1800,5200),bx=mix(x+W*1.35,x-W*.35,run),gone=(a:number)=>still||a>bx,s=Math.min(W*.26,H*.42);g.globalAlpha=v
  p.depth(.15,()=>p.pic('sun',x+W*.6,y+H*.17,Math.min(W,H)*.28,still?0:time/20000));p.shape([[-w,ground],[w*2,ground],[w*2,h*1.2],[-w,h*1.2]],'#d2a26c',4)
  for(let i=0;i<4;i++){const a=x+W*(.06+i*.12);if(!gone(a))p.stand('neem',a,ground+H*.02,s,200+i*130,i%2>0)}
  const rows=26;for(let i=0;i<rows;i++){const a=x+W*(.56+i/rows*.42);if(gone(a))continue;const k=H*(.1+rand(i)*.035),sway=still?0:Math.sin(time/500+i)*3;g.lineCap='round';for(const [c,wide] of [[PAPER,z*.4],['#7f9a3a',z*.2]] as [string,number][]){g.strokeStyle=c;g.lineWidth=wide;g.beginPath();g.moveTo(a,ground);g.quadraticCurveTo(a,ground-k*.6,a+sway,ground-k);g.stroke()}}
  if(!still&&run<1)p.pic('bulldozer',bx,ground-s*.3,s*1.25)
  g.globalAlpha=v;p.word('Thick orchard',x+W*.23,ground+H*.08,z*1.05);p.word('The rest',x+W*.77,ground+H*.08,z*1.05);g.strokeStyle=PAPER;g.lineWidth=4;g.setLineDash([8,10]);g.beginPath();g.moveTo(mid,ground);g.lineTo(mid,h*1.1);g.stroke();g.setLineDash([])
  for(let i=0;i<4;i++){const a=x+W*(.06+i*.12);if(gone(a)){g.fillStyle='#6b4423';g.strokeStyle=PAPER;g.lineWidth=4;g.beginPath();g.rect(a-s*.06,ground-H*.035,s*.12,H*.045);g.stroke();g.fill()}}
  // How much hotter each side got, as two strips of paper pulled up out of the ground
  for(const [a,d,ms,c] of [[.77,3,6000,GOLD],[.23,6,6700,ORANGE]] as [number,number,number,string][]){const k=ease(late(ms,1300))*H*.095*d;if(k<2)continue;const l=x+W*a-W*.07,m=l+W*.14;g.globalAlpha=v;p.shape([[l,ground],[l+3,ground-k],[m-2,ground-k-4],[m+2,ground]],c,4,PAPER);g.globalAlpha=v*late(ms+900);p.word(`+${d} degrees`,x+W*a,ground-k-H*.06,z*(d>3?1.7:1.35),c);if(d>3)p.tie(l,ground-k*.55,7300)}
  g.globalAlpha=1
}
// The same rain on the bare part as on the green parts
function rain(p:Pen,v:number){
  const {g,w,h,x,y,W,H,z,late,still,time}=p,ground=p.wide?h*.8:y+H*.9,a0=x+W*.3,a1=x+W*.7;g.globalAlpha=v;p.strip('orchard',ground+H*.02,p.wide?w*.42:w*.9)
  p.shape([[-w,ground],[w*2,ground],[w*2,h*1.2],[-w,h*1.2]],'#a98457',4);p.shape([[a0,ground-H*.34],[a1,ground-H*.35],[a1+W*.02,ground+H*.09],[a0-W*.02,ground+H*.08]],'#d9b184',4,PAPER)
  for(let i=0;i<90;i++){const u=still?rand(i):(time/1100+rand(i))%1,a=x+W*(rand(i+40)*1.1-.05),b=mix(y+H*.22,ground+H*.02,u);g.globalAlpha=v*.95;p.pic('droplet',a,b,z*.62)}
  g.globalAlpha=v;for(let i=0;i<4;i++)p.pic('smoke',x+W*(.02+i*.32)+(still?0:Math.sin(time/2600+i)*W*.03),y+H*(.12+(i%2)*.05),W*.46,0,i%2>0,'#6f7c86c0')
  g.globalAlpha=v*late(1200);p.word('Cleared land',(a0+a1)/2,ground+H*.02,z*.9);g.globalAlpha=v*late(2400);p.word('Before 97%',x+W*.3,y+H*.46,z*1.5);p.tie(x+W*.3-z*(p.wide?3.9:1),y+H*.46+z*.8,2700);g.globalAlpha=v*late(3400);p.word('After 98%',x+W*.72,y+H*.46,z*1.5,GOLD);g.globalAlpha=v*late(4200);p.word('of the rain around it',x+W*.5,y+H*.58,z*.85);g.globalAlpha=1
}
// Ground heat on two typical May mornings. Blue is cooler than the middle of the city.
function heat(p:Pen,v:number){
  const {g,x,y,W,H,z,t,still}=p,c=still?99:t/1000,ph=p.wide?H*.94:H*.97,pw=Math.min(W,ph*10/9),cx=x+W/2,px=cx-pw/2,py=y+H*1.02-ph,iw=Math.max(pw,ph*10/9),mid=py+ph/2,ih=iw*.9;g.globalAlpha=v
  p.shape([[px+8,py+8],[px+pw+8,py+8],[px+pw+8,py+ph+8],[px+8,py+ph+8]],INK);g.save();g.beginPath();g.rect(px,py,pw,ph);g.clip();g.fillStyle='#8b8a6c';g.fillRect(px,py,pw,ph)
  const zoom=ease(clamp((c-.3)/1.8)),k=1+zoom*.9,ox=Math.max(cx-iw*.2*k*zoom,px+pw-iw*k/2),oy=Math.min(mid+ih*.3*k*zoom,py+ih*k/2),f=ease(clamp((c-4.2)/1.8));p.pic('heat-1995',ox,oy,iw*k);g.globalAlpha=v*f;p.pic('heat-2026',ox,oy,iw*k)
  g.restore();g.globalAlpha=v;g.lineWidth=5;g.strokeStyle=INK;g.strokeRect(px,py,pw,ph)
  g.globalAlpha=v*clamp((c-1.8)*2);g.save();g.beginPath();g.rect(px,py,pw,ph);g.clip();g.lineJoin='round';for(const [col,wide] of [[INK,z*.36],[PAPER,z*.2]] as [string,number][]){g.strokeStyle=col;g.lineWidth=wide;g.beginPath();p.tie(ox+iw*k*((.205+west[0]*.122)/.36-.5),oy+ih*k*(west[1]*.09/.28-.5),3600);outline.slice(0,Math.ceil(outline.length*clamp((c-2)/1.6))).forEach(([a,b])=>g.lineTo(ox+iw*k*((.205+a*.122)/.36-.5),oy+ih*k*(b*.09/.28-.5)));g.stroke()}g.restore();p.word(c<5?'May 1995':'May 2026',cx,py+ph*.8,z*1.9,GOLD)
  g.globalAlpha=v*clamp((c-3)*2);const bw=pw*.5,ax=cx-bw/2,ay=py+ph*.93,q=g.createLinearGradient(ax,0,ax+bw,0);q.addColorStop(0,'#1226a0');q.addColorStop(.35,'#2f7bff');q.addColorStop(.58,'#78e2eb');q.addColorStop(.72,'#ffe25a');q.addColorStop(.86,'#ff6e2a');q.addColorStop(1,'#780c14');g.fillStyle=q;g.beginPath();g.rect(ax,ay,bw,ph*.03);g.fill();g.lineWidth=3;g.stroke();p.word('Cooler',ax,ay,z*.75);p.word('Hotter',ax+bw,ay,z*.75);g.globalAlpha=1
}
function well(p:Pen,v:number){
  const {g,w,h,x,y,W,H,z,t,still,time,late}=p,top=y+H*.34,u=still?1:ease(clamp((t-900)/5600)),lv=(m:number)=>top+m/18*H*.62,deep=lv(mix(8,13,u));g.globalAlpha=v
  p.shape([[0,top],[w,top],[w,h],[0,h]],'#c98a4b',4);for(const [a,c] of [[.2,'#b97a3f'],[.52,'#a86c37'],[.82,'#93602f']] as [number,string][]){g.fillStyle=c;g.fillRect(0,top+(H*.66)*a,w,h)}
  g.fillStyle='#2f5f86';g.globalAlpha=v*.92;g.beginPath();g.moveTo(0,h);for(let a=0;a<=w+14;a+=14)g.lineTo(a,deep+(still?0:Math.sin(a/50+time/600)*3));g.lineTo(w,h);g.fill();g.globalAlpha=v;g.lineWidth=3;g.strokeStyle=INK;g.stroke()
  for(let i=0;i<5;i++){const a=x+W*(.08+i*.15),s=H*(.3+rand(i)*.06);p.stand('neem',a,top+s*.03,s*1.05,200+i*150,i%2>0);g.strokeStyle='#5b3517';g.lineWidth=4;g.lineCap='round';for(const k of [-1,0,1]){g.beginPath();g.moveTo(a,top);g.quadraticCurveTo(a+k*s*.12,top+H*.1,a+k*s*.28,top+H*(.17+rand(i*3+k+1)*.07));g.stroke()}}
  const px=x+W*.84,pw=Math.min(W*.2,H*.26);g.fillStyle='#4b4742';g.beginPath();g.rect(px-W*.012,top-4,W*.02,lv(17)-top);g.fill();g.stroke();p.stand('handpump',px+pw*.15,top+6,pw,500);if(!still)for(let i=0;i<5;i++){const m=(time/700+i/5)%1;g.globalAlpha=v;p.pic('droplet',px-pw*.36,top-pw*.8+m*pw*.75,pw*.07)}
  for(const m of [5,10,15]){g.fillStyle=PAPER;g.fillRect(x+W*(p.wide?.905:.955),lv(m)-1,W*(p.wide?.02:.03),3);p.word(`${m} m`,x+W*(p.wide?.928:.93),lv(m),z*.7)}
  p.word(String(Math.round(mix(2002,2014,u))),x+W*.45,top+H*.28,z*1.7);p.tie(x+W*.16,deep,1500);g.globalAlpha=v*late(6000);p.word('3 to 6 metres down',x+W*.45,top+H*.38,z);g.globalAlpha=1
}
function acre(p:Pen,v:number){
  const {g,w,h,x,y,W,H,z,late,time,still}=p,ground=p.wide?h*.8:y+H*.96,cx=x+W/2;g.globalAlpha=v;p.depth(.15,()=>p.pic('sun',x+W*.86,y+H*.16,Math.min(W,H)*.34,still?0:time/20000))
  p.shape([[-w,ground],[w*2,ground],[w*2,h*1.2],[-w,h*1.2]],'#d2a26c',0);g.lineWidth=5;g.strokeStyle=PAPER;g.beginPath();g.moveTo(-w,ground);g.lineTo(w*2,ground);g.stroke()
  const cool=late(2600,1800);g.globalAlpha=v*cool*.75;g.fillStyle='#4d6b73';g.beginPath();g.ellipse(cx,ground+H*.05,W*.5*cool,H*.07,0,0,7);g.fill();g.globalAlpha=v
  for(let r=0;r<2;r++)for(let i=0;i<5-r;i++)p.stand('neem',cx+(i-(4-r)/2)*W*.2,ground+r*H*.06,H*(.46+rand(i+r*9)*.1),300+i*260+r*800,(i+r)%2>0)
  p.stand('charpai',cx-W*.16,ground+H*.13,Math.min(W*.3,H*.36),3000);p.stand('rooffamily',cx+W*.18,ground+H*.12,Math.min(W*.28,H*.36),3500)
  g.globalAlpha=v*late(4200);p.word('Shade',x+W*.36,y+H*(p.wide?.13:.16),z*1.6,GOLD);g.globalAlpha=v;p.arrow(x+W*.38,y+H*.2,cx-W*.08,y+H*.4,late(4600,900));g.globalAlpha=1;p.tie(cx-W*.42,ground+H*.05,3600)
}
function opening(p:Pen,v:number){
  const {g,h,x,y,W,H,z,time,still,late}=p,{b}=street(p),s=Math.min(W,H);g.globalAlpha=v;p.depth(.2,()=>p.pic('sun',x+W*.5,y+H*.36,s*.78,still?0:time/26000));city(p)
  p.stand('multan',x+W*.5,b-(p.wide?h*.02:H*.02),Math.min(W*.56,H*.74),250);for(const [a,q,ms] of [[.08,.5,500],[.92,.56,650],[.26,.36,800],[.76,.34,900]])p.stand('neem',x+W*a,b+(p.wide?0:H*.06),H*q,ms,a>.5)
  g.globalAlpha=v;p.ring(x+W*.9,b-H*.34,W*.13,H*.2,late(1900,1000));g.globalAlpha=v*late(2700);p.word('8 degrees cooler',x+W*.72,y+H*.1,z*1.3,GOLD);p.tie(x+W*.72-z*(p.wide?4.4:1),y+H*.1+z*.7,3000);g.globalAlpha=1
}
function paint(p:Pen){
  p.dots(`rgb(${[0,1,2].map(k=>Math.round(skies.reduce((a,c,i)=>a+c[k]*p.on(i),0)))})`)
  const layer=(v:number,f:(p:Pen,v:number)=>void)=>{if(v>.004)f(p,v)}
  layer(p.on(0),opening);layer(p.on(1),land);layer(p.on(2),greens);const same=p.scene===4;layer(same?0:p.on(3),(q,v)=>chart(q,v,gap,0,13,false));layer(same?p.on(3,4):p.on(4),(q,v)=>chart(q,v,gap,13,25,false));layer(p.on(5),halves);layer(p.on(6),(q,v)=>chart(q,v,dark,13,25,true));layer(p.on(7),moons);layer(p.on(8),rain);layer(p.on(9),heat);layer(p.on(10),well);layer(p.on(11),acre)
}
const pictures=['sun','oldtown','newtown','charpai','droplet','bulldozer','handpump','smoke','orchard','rooffamily'].map(n=>'cast/'+n).concat(['site-2009','site-2026','heat-1995','heat-2026',...left.map((_,i)=>`green-${2013+i}`)].map(n=>'multan/'+n))
export const shade=(root:HTMLElement,reduce:MediaQueryList)=>reel(root,['relics/multan','relics/moon','relics/neem',...pictures],paint,reduce,{
  hold:{1:7800,2:10400,3:5600,4:6600,5:9000,6:6200,7:8000,8:6000,9:7600,10:7600,11:7200},
  // 1 and 2 are the same sheet and 3 and 4 the same line, so those carry on without a cut
  cut:(a,b)=>{const n=Math.min(a,b);return n===1||(a===3&&b===4)?'fade':n===0||n===8?'drop':n===4||n===9?'push':n===5||n===7||n===10?'tear':'slide'},
  shots:{0:[[0,1.16,.5,.8],[4200,1.03,.5,.5],[9000,1.06,.6,.4]],3:[[0,1.06,.1,.7],[5000,1.03,.5,.6]],4:[[0,1.03,.5,.6],[4600,1.03,.5,.6],[7000,1.08,.7,.1]],5:[[0,1.09,.9,.8],[7200,1.06,.1,.6]],6:[[0,1.02,.5,.5],[8000,1.07,.7,.2]],9:[[0,1.02,.5,.5],[9000,1.02,.5,.5]],10:[[0,1.12,.5,0],[6500,1.06,.5,.9]],11:[[0,1.16,.5,.5],[6500,1.02,.5,.6]]}})
