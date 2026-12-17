// The Research page, in cut paper. Each collage plays over the plain figure in Thesis.tsx, which stays for screen readers and for anyone without scripts.
// They show how the studies were set up, never what came out of them: the results aren't published yet. Every word and number is already on the page.
// The plants are cut from paper here, and the photograph is the author's own. None of the computer-made cutouts belong on this page.
import {BLUE,GOLD,GREEN,INK,ORANGE,PAPER,PINK,SKY,STRING,clamp,ease,mix,rand,thread} from './paper'
import {line,part,play,type Scene,type Sheet} from './player'
const TAU=Math.PI*2,SAND='#e6d5ab',LILAC='#b4adff',LEAF=['#3f8f4d','#5aa653','#2f7a45']
/** A paper Arabidopsis seen from above. They're all the same, so that no shape hints at a difference between them. */
function rosette(p:Sheet,x:number,y:number,r:number,turn=0){
  if(r<1)return;const {g}=p,n=10;g.save();g.translate(x,y);g.rotate(turn)
  for(const inner of [0,1])for(let i=0;i<n-inner*3;i++){
    const q=r*(inner?.58:.86+rand(i)*.16),wide=q*.23
    g.save();g.rotate(i/(n-inner*3)*TAU+inner*.4+rand(i)*.16);g.beginPath();g.moveTo(0,-q*.04);g.lineTo(q*.42,-q*.045);g.bezierCurveTo(q*.55,-wide*1.1,q*.95,-wide,q,0);g.bezierCurveTo(q*.95,wide,q*.55,wide*1.1,q*.42,q*.045);g.lineTo(0,q*.04);g.closePath()
    g.lineJoin='round';g.lineWidth=Math.max(2,r*.1);g.strokeStyle=PAPER;g.stroke();g.fillStyle=LEAF[(i+inner)%3];g.fill();g.lineWidth=Math.max(1,r*.025);g.strokeStyle='#fffdf38c';g.beginPath();g.moveTo(q*.3,0);g.lineTo(q*.86,0);g.stroke();g.restore()
  }
  g.restore()
}
/** Somebody small who lives on a leaf: a rod, a ball or a branching thread of fungus. */
function microbe({g}:Sheet,x:number,y:number,s:number,i:number){if(i%5===4){g.save();g.translate(x,y);g.rotate(rand(i)*TAU);g.lineCap='round';for(const [c,k] of [[INK,6],[PAPER,3]] as [string,number][]){g.strokeStyle=c;g.lineWidth=k;g.beginPath();g.moveTo(-s*1.5,0);g.quadraticCurveTo(-s*.4,-s*.5,s*1.5,0);g.moveTo(-s*.5,-s*.2);g.lineTo(s*.3,s*.9);g.moveTo(s*.4,-s*.2);g.lineTo(s*1.1,-s);g.stroke()}g.restore();return}g.save();g.translate(x,y);g.rotate(rand(i)*TAU);g.beginPath();if(i%3)g.roundRect(-s,-s*.42,s*2,s*.84,s*.42);else g.arc(0,0,s*.7,0,7);g.fillStyle=[PINK,GOLD,SKY,ORANGE][i%4];g.fill();g.lineWidth=2;g.strokeStyle=INK;g.stroke();g.restore()}
/** A piece of card, a little crooked, with its shadow. */
function card(p:Sheet,x:number,y:number,w:number,h:number,fill:string,seed=1){const c=(i:number)=>(rand(seed*7+i)-.5)*7,q=[[x+c(1),y+c(2)],[x+w+c(3),y+c(4)],[x+w+c(5),y+h+c(6)],[x+c(7),y+h+c(8)]];p.shape(q.map(([a,b])=>[a+5,b+7]),'#00000040');p.shape(q,fill,5,PAPER)}
/** Lands from above, with a bounce. */
const land=(p:Sheet,ms:number)=>{const u=p.still?1:clamp((p.t-ms)/520);return u<=0?0:1+2.2*(u-1)**3+1.2*(u-1)**2}
/** A seed tray of one soil. It's split when it holds the two accessions. */
function tray(p:Sheet,x:number,y:number,s:number,soil:string,seed:number,split=true){card(p,x-s*.5,y-s*.26,s,s*.52,soil,seed);if(split)line(p,[[x,y-s*.23],[x,y+s*.23]],PAPER,3);rosette(p,x-s*.25,y,s*.19,seed);rosette(p,x+s*.25,y,s*.19,seed+2)}
const lab:Record<string,Scene&{size:(w:number,h:number)=>[number,number],shape?:boolean}>={
 // One plant, four suspects
 opener:{art:['photos/weed-1000'],ms:9000,paper:GOLD,size:(w,h)=>[Math.round(540*w/h),540],draw(p){
  const {w,h,t,late}=p,small=w<800,wide=small?880:Math.max(w*.66,900),zoom=1+.05*ease(clamp(t/9000)),cx=w/2+(small?30:0),cy=h/2,leaf=[cx-wide*.031*zoom,cy+wide*.056*zoom-(small?24:0)]
  p.pic('weed-1000',cx,cy-(small?24:0),wide*zoom,small?0:-.012)
  p.ring(leaf[0],leaf[1],wide*.112,wide*.075,late(400,900))
  const spots:[string,number,number,string][]=small?[['Where the plant grows',152,52,PAPER],['The soil',92,446,PAPER],['The weather',w-92,52,PAPER],['The plant’s own genes',w-150,446,PAPER]]:[['Where the plant grows',w*.17,h*.17,PAPER],['The soil',w*.14,h*.82,PAPER],['The weather',w*.85,h*.17,PAPER],['The plant’s own genes',w*.82,h*.82,PAPER]]
  spots.forEach(([s,a,b],i)=>{const ms=1300+i*850,q=Math.atan2(b-leaf[1],a-leaf[0]),end=[leaf[0]+Math.cos(q)*wide*.112,leaf[1]+Math.sin(q)*wide*.075];thread(p.g,[a,b],end,late(ms+250,650),small?4:5,STRING);p.at(late(ms,200),()=>p.word(s,a,b,small?25:34))})
  // They come from all four sides, because which side matters is the question
  for(let i=0;i<28;i++){const u=late(4900+i*95,900),q=rand(i+2)*TAU,r=Math.sqrt(rand(i+31))*wide*.062,[,a,b]=spots[i%4];if(u>0)p.at(u*4,()=>microbe(p,mix(a,leaf[0]+Math.cos(q)*r*1.25,u),mix(b,leaf[1]+Math.sin(q)*r*.55,u),small?8:10,i))}
 }},
 sites:{art:[],ms:7600,paper:SAND,shape:true,size:()=>[640,600],draw(p){
  const {g,late}=p,bend=(u:number)=>{const q=[[276,0],[252,40],[236,76],[222,108],[206,140],[176,150],[168,172],[160,194],[176,214],[198,230],[222,248],[246,268],[262,300]],k=Math.min(3,Math.floor(u*4)),v=u*4-k,m=1-v;return [0,1].map(i=>2*(m**3*q[k*3][i]+3*m*m*v*q[k*3+1][i]+3*m*v*v*q[k*3+2][i]+v**3*q[k*3+3][i]))}
  const river=Array.from({length:41},(_,i)=>bend(i/40));river[0]=[560,-20];river[40]=[536,625]
  // Cobblestones on both banks, with sand between them
  for(let i=0;i<84;i++){const u=(i*.618)%1,[a,b]=bend(u),side=i%2?1:-1,d=44+rand(i)*150,x=a+side*d,y=b+(rand(i+9)-.5)*40,s=10+rand(i+40)*11;p.shape(Array.from({length:6},(_,k)=>[x+Math.cos(k/6*TAU+rand(i))*s*(.85+rand(i*6+k)*.3),y+Math.sin(k/6*TAU+rand(i))*s*(.75+rand(i*6+k+3)*.25)]),['#cbbd9b','#c3b594','#d2c6a6'][i%3],2,'#f3e8c8')}
  const run=part(river,late(200,1700));line(p,run,PAPER,35);line(p,run,BLUE,24);line(p,run,'#8fd3ff',3,[26,40])
  const name=late(1700);p.at(name,()=>{g.save();g.translate(464,432);g.rotate(.8);p.word('Saale',0,0,27,SKY);g.restore()})
  // The four wild populations. A filled marker is one chemotype, an open one is the other.
  const wild:[string,number,number,number,number,number][]=[['JT',346,112,62,0,0],['NG2',332,240,-74,0,1],['SW1',286,344,-74,0,2],['Woe',410,548,-72,0,3]]
  wild.forEach(([s,x,y,dx,dy,k],i)=>{const u=land(p,2000+i*450);if(u<=0)return;const a=x,b=y-(1-u)*240,r=13,open=k%2>0;rosette(p,a,b,39,i);g.beginPath();if(k===0)g.rect(a-r,b-r,r*2,r*2);else if(k===2){g.moveTo(a,b-r*1.3);g.lineTo(a+r*1.3,b);g.lineTo(a,b+r*1.3);g.lineTo(a-r*1.3,b)}else if(k===1){g.moveTo(a-r*1.2,b-r);g.lineTo(a+r*1.2,b-r);g.lineTo(a,b+r*1.1)}else g.arc(a,b,r,0,7);g.closePath();g.fillStyle=open?PAPER:INK;g.lineWidth=9;g.strokeStyle=open?INK:PAPER;g.stroke();g.lineWidth=5;g.strokeStyle=open?PAPER:INK;if(!open)g.stroke();g.fill();if(open){g.lineWidth=4;g.strokeStyle=INK;g.stroke()}p.at(late(2200+i*450,200),()=>p.word(s,x+dx,y+dy,28))})
  // Two gardens, and both soils in each
  const gardens:[string,number,number][]=[['MG',108,206],['CG',318,180]]
  thread(g,[146,206],[280,182],late(5200,800),4.5,STRING)
  gardens.forEach(([s,x,y],i)=>{const u=land(p,4100+i*450);if(u<=0)return;const b=y-(1-u)*240;card(p,x-38,b-17,38,34,ORANGE,i+3);card(p,x,b-17,38,34,BLUE,i+5);p.at(late(4300+i*450,200),()=>p.word(s,i?x+66:x,i?y-6:y-46,28,GOLD))})
  p.at(late(5900),()=>p.word('1.5 km',212,170,24))
  p.at(late(300),()=>{p.shape([[68,86],[80,50],[92,86],[80,77]],INK);p.word('N',80,110,20);line(p,[[48,566],[188,566]],PAPER,10);line(p,[[48,566],[188,566]],INK,5);p.word('about 1 km',118,540,21)})
 }},
 swap:{art:[],ms:11800,shape:true,size:w=>w<620?[520,840]:[1000,620],draw(p){
  const {w,h,g,t,late}=p,small=w<600,s=small?118:150,right=small?382:w*.74,rows=small?[130,400]:[130,330],go=(i:number)=>late(1900+i*350,1500)
  const from=(i:number)=>small?[74,rows[i>>1]+(i%2?38:-38)]:[i%2?270:102,rows[i>>1]+12],to=(i:number)=>{const soil=i>>1,y=rows[i%2?1-soil:soil];return small?[right,y+(soil?54:-32)]:[right+(soil?92:-92),y+10]}
  // Both gardens, then the trays that go into them. From each soil one tray stays with its own garden and one crosses over.
  rows.forEach((y,i)=>{const gw=small?240:380,gh=small?206:156,u=land(p,700+i*250);if(u>0){card(p,right-gw/2,y-gh/2-(1-u)*200,gw,gh,LILAC,i+11);p.at(late(1000+i*250,200),()=>p.word(i?'MG garden':'CG garden',right,y-gh/2+2,small?25:28))}})
  const four=[0,1,2,3]
  four.forEach(i=>{const u=go(i),[x,y]=from(i);if(u<=0)return;p.at(Math.min(1,u*3),()=>{const a=s*.5,b=s*.26;line(p,[[x-a,y-b],[x+a,y-b],[x+a,y+b],[x-a,y+b],[x-a,y-b]],i>>1?SKY:ORANGE,3.5,[9,9])});const [c,d]=to(i);thread(g,[x,y],[mix(x,c,u),mix(y,d,u)],1,4,STRING,-12)})
  four.forEach(i=>{const u=go(i),[x,y]=from(i),[c,d]=to(i),down=land(p,100+i*120);if(down>0)tray(p,mix(x,c,u),mix(y,d,u)-Math.sin(u*Math.PI)*22-(1-down)*260,s,i>>1?BLUE:ORANGE,i+2)})
  rows.forEach((y,i)=>p.at(late(400+i*200,200),()=>p.word(i?'MG soil':'CG soil',small?74:186,y-(small?94:62),small?25:28,i?SKY:ORANGE)))
  // The winter passes along the string. Leaves are taken twice.
  const x0=small?62:110,x1=small?458:w-100,y=small?672:500,days=late(5200,4400),pins:[number,string,string][]=[[0,'28 Nov 2022','Moved'],[79/117,'15 Feb','11 weeks'],[1,'25 Mar','17 weeks']]
  p.at(late(4900),()=>{line(p,[[x0,y],[x1,y]],PAPER,10)});if(days>0)line(p,[[x0,y],[mix(x0,x1,days),y]],STRING,6)
  pins.forEach(([u,day,what],i)=>{if(days+.001<u||t<5000)return;const x=mix(x0,x1,u);p.circle(x,y,13,INK);p.circle(x,y,9,i===1?SKY:i===2?ORANGE:GOLD);const c=clamp(x,small?88:100,w-(small?62:80));p.word(what,c,y-40,small?24:27,i===1?SKY:i===2?ORANGE:GOLD);p.word(day,c,y+38,small?22:25)})
  for(const hit of [7900,9700]){const u=clamp((t-hit)/1100);if(u>0&&u<1&&!p.still)for(const i of four){const [x,b]=to(i);for(const d of [-.25,.25]){g.save();g.globalAlpha=1-u**3;g.translate(x+s*d,b-ease(u)*80);g.rotate(-.6+u);g.beginPath();g.ellipse(0,0,15,7,0,0,7);g.fillStyle=LEAF[1];g.fill();g.lineWidth=3;g.strokeStyle=PAPER;g.stroke();g.restore()}}}
  p.at(late(10400),()=>{if(small){p.word('Two accessions (Col-0, NG2)',w/2,h-92,20);p.word('× two soils × two gardens',w/2,h-58,20);p.word('8 plants per tray half',w/2,h-24,20)}else{p.word('Two accessions (Col-0, NG2) × two soils × two gardens',w/2-110,h-36,23);p.word('8 plants per tray half',w-190,h-36,23)}})
 }},
 chamber:{art:[],ms:10800,paper:GOLD,shape:true,size:w=>w<620?[520,900]:[1000,520],draw(p){
  const {w,g,late}=p,small=w<600
  // Three rooms. The clock in each shows how much of the day the lights are on.
  const rooms:[string,string,number,number,number,number,number][]=small?[['Autumn',LILAC,20,20,480,200,16],['Winter',BLUE,20,236,236,360,8],['Spring',ORANGE,20,612,236,262,16]]:[['Autumn',LILAC,20,24,262,290,16],['Winter',BLUE,298,24,262,290,8],['Spring',ORANGE,576,24,404,290,16]]
  const clock=(x:number,y:number,r:number,hours:number,ms:number)=>{if(late(ms)<=0)return;const u=late(ms,900)*hours/24;p.circle(x,y,r+4,PAPER);p.circle(x,y,r,'#15142c');g.beginPath();g.moveTo(x,y);g.arc(x,y,r,-Math.PI/2,-Math.PI/2+u*TAU);g.closePath();g.fillStyle=GOLD;g.fill();p.circle(x,y,r*.12,PAPER)}
  rooms.forEach(([s,c,x,y,rw,rh,hours],i)=>{const ms=200+i*300,u=land(p,ms);if(u<=0)return;card(p,x,y-(1-u)*300,rw,rh,c,i+21);p.at(late(ms+400,200),()=>p.word(s,x+(small?70:72),y+32,30));clock(x+rw-50,y+56,32,hours,i===2?7200:ms+700)})
  const say=(s:string,x:number,y:number,ms:number)=>p.at(late(ms,200),()=>p.word(s,x,y,small?20:21))
  if(small){say('22 / 18.5 °C',96,100,1500);say('16 h light',92,138,1700);say('2 weeks',84,176,1900);say('5.5 or 3.5 °C by day',138,492,4000);say('8 h light',138,530,4200);say('2 weeks',138,568,4400);say('back to autumn conditions',138,806,7400);say('to the same stage',138,844,7600)}
  else{say('22 / 18.5 °C',100,222,1500);say('16 h light',92,256,1700);say('2 weeks',84,290,1900);say('5.5 or 3.5 °C by day',398,222,4000);say('8 h light',368,256,4200);say('2 weeks',360,290,4400);say('back to autumn conditions',724,256,7400);say('to the same stage',690,290,7600)}
  // One tray goes through winter. The other stays as it was.
  const keep=late(2500,900),x2=small?276:298,y2=small?236:338,w2=small?224:682,h2=small?638:160;if(keep>0){card(p,x2,y2+(1-keep)*500,w2,h2,PAPER,31);p.at(late(3300,200),()=>p.word('Static',x2+(small?66:68),y2+32,30,GOLD));p.at(keep,()=>clock(small?x2+w2-46:x2+w2-62,y2+(small?104:78),small?32:40,16,3300))}
  const a=late(2800,900),b=late(3400,1000),c=late(6800,1000),size=small?132:142
  const [px,py]=small?[mix(mix(336,374,0),138,b),mix(mix(142,412,b),738,c)]:[mix(mix(152,430,b),752,c),160]
  const [qx,qy]=small?[mix(336,388,a),mix(142,500,a)]:[mix(152,430,a),mix(160,442,a)]
  if(a>0)tray(p,qx,qy,size,'#7a4a28',4,false);const down=land(p,900);if(down>0)tray(p,px,py-(1-down)*200,size,'#7a4a28',6,false)
  if(small){say('no winter',388,606,4700);say('same age as winter',388,644,4900)}else{say('no winter',596,424,4700);say('same age as winter',634,462,4900)}
 }},
 // Seven steps, left to right, in the same order as the list underneath
 bench:{art:[],ms:10200,shape:true,size:w=>w<620?[520,530]:[1400,270],draw(p){
  const {w,g,t,late}=p,small=w<600,at=(i:number)=>small?[i<4?68+i*128:132+(i-4)*128,i<4?140:400]:[100+i*200,138],k=small?.68:1,walk=late(300,8200)*6
  for(let i=0;i<6;i++){const [a,b]=at(i),[c,d]=at(i+1);if(walk>i)thread(g,[a,b],[c,d],Math.min(1,walk-i),small?4:5,STRING,small&&i===3?-30:18)}
  const step=(i:number,f:(u:number)=>void)=>{const u=land(p,300+i*1250);if(u<=0)return;const [a,b]=at(i);g.save();g.translate(a,b-(1-u)*260);g.scale(k,k);g.rotate((rand(i+50)-.5)*.07);card(p,-76,-86,152,172,i===5?ORANGE:i%2?SKY:PAPER,i+41);f(late(600+i*1250,1100));g.restore()}
  step(0,u=>{for(let i=0;i<3;i++){g.save();g.translate(-28+i*30,6-i*8);g.rotate(-1.9+i*.35);const q=60*Math.min(1,u*1.4);g.beginPath();g.moveTo(-q,0);g.bezierCurveTo(-q*.3,-q*.5,q*.6,-q*.5,q,0);g.bezierCurveTo(q*.6,q*.5,-q*.3,q*.5,-q,0);g.fillStyle=LEAF[i];g.fill();g.lineWidth=4;g.strokeStyle=INK;g.stroke();line(p,[[-q,0],[q*.7,0]],'#ffffffb0',2.5);g.restore()}})
  step(1,u=>{const n=26,on=Math.round(n*u);for(let i=0;i<on;i+=2){const y=-66+i*5.2,q=i*.42;line(p,[[Math.sin(q)*34,y],[-Math.sin(q)*34,y]],[PINK,GOLD,GREEN,ORANGE][i/2%4],5)}for(const s of [0,Math.PI])line(p,Array.from({length:on},(_,i)=>[Math.sin(i*.42+s)*36,-66+i*5.2]),INK,6)})
  step(2,u=>{for(const s of [-1,1]){const x=s*34,full=mix(54,-2,u);g.save();g.beginPath();g.moveTo(x-20,-50);g.lineTo(x-20,24);g.lineTo(x,62);g.lineTo(x+20,24);g.lineTo(x+20,-50);g.closePath();g.fillStyle='#fff';g.fill();g.save();g.clip();g.fillStyle=s<0?PINK:GREEN;g.fillRect(x-22,full,44,90);g.restore();g.lineWidth=4;g.strokeStyle=INK;g.stroke();g.restore();line(p,[[x-25,-50],[x+25,-50]],INK,8);p.word(s<0?'16S':'ITS',x-17,-22,24,INK,'left')}})
  step(3,u=>{g.save();g.beginPath();g.rect(-62,-70,124,140);g.clip();g.fillStyle='#15142c';g.fillRect(-62,-70,124,140);const beat=Math.floor(t/420);for(let i=0;i<110;i++)if(rand(i+5)<u)p.circle(-58+rand(i)*116,-66+rand(i+300)*132,2+rand(i+9)*2.6,['#ff6bb0',GOLD,'#5ff0a8',SKY][Math.floor(rand(i+beat*13)*4)]);g.restore()})
  step(4,u=>{for(let i=0;i<9;i++){const y=-62+i*15.5;for(let j=0;j<8;j++){const odd=rand(i*8+j+3)>.8,gone=odd&&u>j/8;g.fillStyle=odd&&!gone?ORANGE:INK;g.fillRect(-58+j*14.8,y,11.5,8)}}})
  step(5,u=>{card(p,-69,-50,138,100,PAPER,77);for(let r=0;r<8;r++)for(let c=0;c<12;c++)p.circle(-60.5+c*11,-38.5+r*11,4.3,r===5&&u>.1?'#b9c2ff':BLUE);p.ring(0,16.5,76,16,late(600+5*1250+700,900),INK)})
  step(6,u=>{const bell=Array.from({length:41},(_,i)=>{const x=(i-20)/6.5;return [-62+i*3.1,48-Math.exp(-x*x/2)*100]});line(p,[[-64,50],[64,50]],INK,5);const run=part(bell,u);p.shape([...run,[run.at(-1)![0],48],[-62,48]],'#5fa8ff');line(p,run,INK,5)})
 }},
}
export function mountLab(reduce:MediaQueryList){
  for(const frame of document.querySelectorAll<HTMLElement>('[data-collage]')){
    const {size,shape,...scene}=lab[frame.dataset.collage!]
    // The sheet changes shape with the width, so the frame has to as well
    if(shape){const fit=()=>{const [w,h]=size(frame.clientWidth,0);frame.style.aspectRatio=w+'/'+h};fit();new ResizeObserver(fit).observe(frame)}
    play(frame.parentElement!,frame,scene,reduce,{size,grey:false,button:'replay',alive:'pasted'})
  }
  // The tables and bars are put down a piece at a time. Nothing is hidden if this never runs.
  if(reduce.matches)return
  const groups:[string,string,Keyframe[]][]=[
    ['.bars','.bar-in i',[{transform:'scaleX(0)'},{transform:'none'}]],
    ['.plate','tbody td',[{opacity:0,transform:'translateY(-18px) rotate(-2.5deg) scale(1.12)'},{opacity:1,transform:'none'}]],
  ]
  for(const [box,bits,frames] of groups)for(const el of document.querySelectorAll<HTMLElement>(box)){
    const runs=Array.from(el.querySelectorAll<HTMLElement>(bits),(b,i)=>{const a=b.animate(frames,{duration:420,delay:120+i*(box==='.plate'?55:130),fill:'backwards',easing:'cubic-bezier(.2,.9,.3,1.15)'});a.pause();return a})
    const watch=new IntersectionObserver(([e])=>{if(e.isIntersecting){watch.disconnect();runs.forEach(a=>a.play())}},{threshold:.2});watch.observe(el)
    addEventListener('beforeprint',()=>runs.forEach(a=>a.finish()))
  }
}
