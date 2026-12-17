// The pictures beside the shorter stories. Each one starts as the still it used to be, plays once, and stops.
// Every word on them is already in leaves.ts, nearly always in the same story. Add no new words, names or numbers here.
import {GOLD,INK,ORANGE,PAPER,PINK,SKY,STRING,clamp,ease,mix,rand,thread} from './paper'
import {along,line,part,play,type Scene,type Sheet} from './player'
/** Every picture is drawn on a sheet 500 wide and 400 tall, whatever its size on the page. */
const W=500,H=400
const TAU=Math.PI*2,SOIL='#7a4a28'
const stars=({g}:Sheet,n:number,low=H)=>{for(let i=0;i<n;i++){const r=.7+rand(i+3)*1.7;g.fillStyle=i%7?'#fff':GOLD;g.beginPath();g.arc(rand(i)*W,rand(i+60)*low,r,0,7);g.fill()}}
const ground=(p:Sheet,y:number,colour:string)=>p.shape([[-20,y+8],[120,y-4],[290,y+5],[W+20,y-7],[W+20,H+20],[-20,H+20]],colour,4,PAPER)
const river=[[387,127],[354,137],[338,155],[315,166],[304,186],[278,199],[263,214],[253,235],[234,244],[226,260],[193,268],[179,291],[155,302],[140,315]]
const swings=Array.from({length:30},(_,i)=>[138+i*11.8,i===22?74:222+(rand(i+4)-.5)*84])

/** A frame much wider than a card gets a sheet of its own shape. */
const across=(wide:number,tall:number):[number,number]=>{const w=Math.max(640,H*wide/tall);return wide>800?[w,w*tall/wide]:[W,H]}
// "Two lines" across the page: a country at either side, and the words on the strip in between
function sides(p:Sheet){const {g,w,h,late,tone}=p,side=w*.255,go=late(4100,3000),top=late(700,900),low=late(1500,900),right=w-side/2-8,left=side/2+8,foot=h-16
  p.shape([[10,12],[side,8],[side-3,foot],[8,foot-4]],tone,4,PAPER);p.shape([[w-side,9],[w-10,12],[w-8,foot-4],[w-side+3,foot]],'#cfe3dc',4,PAPER)
  const cut=(x:number,u:number)=>{const q=part(Array.from({length:12},(_,i)=>[x+(rand(i+Math.round(x))-.5)*10,mix(10,foot-4,i/11)]),u);if(u>0){line(p,q,PAPER,12);line(p,q,ORANGE,6.5)}}
  cut(left+side*.2,top);p.stand('multan',left-side*.04,foot-12,side*.82,-999)
  // The train takes the line down as it goes over it
  const train=mix(w+90,w-side-90,go);p.at(1-late(5000,1400),()=>{cut(right-side*.2,low);for(let i=0;i<5;i++)p.at(low,()=>p.circle(right-side*.2,34+i*34,4.5,INK))});p.stand('jena',right+side*.08,foot-12,side*.74,-999)
  if(go>0&&go<1){g.save();g.beginPath();g.rect(w-side+2,0,side-12,h);g.clip();p.pic('railcar',train,h*.42,side*.95,0,true);g.restore()}
  p.at(late(1500),()=>p.word('It’s still there',left,58,19,ORANGE));p.at(late(2400),()=>p.word('About forty years',right,58,18,go>.6?GOLD:INK))}

const scenes:Record<string,Scene>={
 venus:{art:['clips/fox','relics/fennec','relics/moon'],ms:6800,size:across,draw(p){const {g,w,late,tone}=p,down=late(700,3700),big=w>W,from=big?w*.42:0,moon=big?w*.64:262
  p.at(.15+.85*down,()=>{for(let i=0;i<w*.3;i++){g.fillStyle=i%7?'#fff':GOLD;g.beginPath();g.arc(rand(i)*w,rand(i+60)*330,.7+rand(i+3)*1.7,0,7);g.fill()}})
  // On the wide sheet the Milky Way keeps to the right, clear of the title
  p.at(down**2,()=>{for(let i=0;i<(big?700:420);i++){const u=rand(i+9),o=(rand(i+200)+rand(i+400)+rand(i+600)-1.5)*88;g.fillStyle=i%3?'#ffffffc0':i%2?'#ffd9a0c0':'#c9d4ffc0';g.beginPath();g.arc(from+60+u*(w-from-100)+o*.62,-10+u*330-o*.78,.5+rand(i+31)*1.3,0,7);g.fill()}})
  const vx=big?w*.5:78;p.at(1-down*.5,()=>p.circle(vx,66,7,GOLD));p.at(late(250)*(1-late(3400)),()=>p.word('Venus',vx,96,20))
  p.pic('moon',moon,mix(172,520,down),mix(292,250,down));p.shape([[-20,330],[w*.24,318],[w*.58,327],[w+20,315],[w+20,H+20],[-20,H+20]],tone,4,PAPER)
  p.stand('fox',w-116,388,158,-999);p.stand('fennec',big?w*.5:112,388,92,2500,true);p.at(late(4700),()=>p.word('The Milky Way',big?w*.72:236,206,31,GOLD))}},
 dreams:{art:['clips/eye'],ms:7600,draw(p){const {g,t,late,time,tone}=p,shut=ease(clamp((t-3300)/380)),inks=[GOLD,ORANGE,PINK,SKY,PAPER,tone]
  p.at(shut*.8,()=>{g.fillStyle='#15142c';g.fillRect(0,0,W,H)});p.circle(250,200,158,tone)
  // What the dreams are about isn't in the story, so they're only colours here
  for(let i=0;i<34;i++){const up=late(3700+i*70,800),a=i*2.4,r=(120+rand(i)*150)*up;if(up>0){g.save();g.translate(250+Math.cos(a+time/9000)*r*1.15,200+Math.sin(a+time/9000)*r*.86);g.rotate(a+time/2600);const q=(9+rand(i+8)*22)*up;p.shape(i%3?[[-q,-q*.6],[q,-q*.8],[q*.7,q],[-q*.8,q*.7]]:[[0,-q],[q,q*.8],[-q,q*.7]],inks[i%6],3,PAPER);g.restore()}}
  ;(['Moon','Venus','The foxes'] as const).forEach((s,i)=>p.at(late(500+i*600,300)*(1-shut),()=>p.word(s,[88,410,404][i],[88,96,312][i],27)))
  g.save();g.translate(250,204);g.scale(1,Math.max(.09,1-shut*.91));p.pic('eye',0,0,262);g.restore()
  p.word(shut<.5?'Awake':'Asleep',250,366,30,shut<.5?INK:GOLD)}},
 library:{art:['relics/record','relics/earth'],ms:6900,draw(p){const {late,tone}=p,v=late(700,3900)
  p.at(v,()=>{stars(p,90);for(const [a,q] of [[110,.14],[255,.2],[372,.34]])p.at(q*v,()=>p.shape([[a,-10],[a+46,-10],[a+16,H+10],[a-44,H+10]],GOLD))})
  p.at(1-v,()=>p.circle(250,200,158,tone));if(v>0){const s=mix(340,7,v);p.at(clamp(v*9),()=>p.pic('earth',mix(250,372,v),mix(200,228,v),s))}
  p.pic('record',mix(250,118,v),mix(200,292,v),mix(262,168,v),-v*.5);p.ring(372,228,27,27,late(4700,800));p.at(late(5400),()=>p.word('Pale Blue Dot',358,300,28,GOLD))}},
 habitable:{art:['relics/earth','cast/sun','cast/smoke'],ms:8200,draw(p){const {g,t,time,late,tone}=p,r=along(t,[[0,486],[1500,486],[2900,178],[4300,178],[5700,292]]),a=-.16+Math.sin(time/5200)*.02,x=-44+Math.cos(a)*r,y=206+Math.sin(a)*r,cold=clamp((r-410)/50),hot=clamp((246-r)/40)
  for(const [q,c] of [[640,'#dff1ff3a'],[412,tone],[256,'#ff512a']] as [number,string][])p.circle(-44,206,q,c);p.pic('sun',-44,206,270,time/24000)
  if(hot>0)for(let i=0;i<4;i++){const m=(time/1700+i/4)%1;p.at(hot*Math.sin(m*Math.PI)*.9,()=>p.pic('smoke',x+(i-1.5)*20,y-40-m*70,64+m*50,m,i%2>0))}
  p.pic('earth',x,y,104);if(cold>0)p.at(cold*.85,()=>{g.beginPath();g.arc(x,y,52,0,7);g.fillStyle='#f3fbff';g.fill()});if(hot>0)p.at(hot*.5,()=>p.circle(x,y,52,ORANGE))
  p.at(cold,()=>p.word('It freezes',420,310,25));p.at(hot,()=>p.word('It boils off',150,322,25,ORANGE))
  p.ring(x,y,76,74,late(5900,800));p.at(late(6600),()=>p.word('The habitable zone',318,330,28,GOLD))}},
 sample:{art:['relics/galaxy','relics/earth'],ms:7000,draw(p){const {t,late,time,tone}=p;p.circle(250,200,158,tone);p.pic('galaxy',250,194,mix(330,432,late(300,4200)),time/60000)
  for(let i=0;i<9;i++){const q=clamp((t-900-i*370)/260)*clamp((1900+i*370-t)/300);if(q>0)p.at(q,()=>{const a=80+rand(i+2)*340,b=66+rand(i+21)*250;p.g.save();p.g.setLineDash([7,8]);p.g.strokeStyle=PAPER;p.g.lineWidth=3.5;p.g.beginPath();p.g.arc(a,b,22,0,7);p.g.stroke();p.g.restore()})}
  const d=late(4400,650);if(d>0)p.at(clamp(d*3),()=>p.pic('earth',366,276,mix(190,48,d)));p.ring(366,276,42,42,late(5100,800));p.at(late(5800),()=>p.word('We’ve got one',352,346,30,GOLD))}},
 sinai:{art:['clips/sandal'],ms:8600,draw(p){const {g,t,late,tone}=p,up=late(5500,2300),path=[[26,352],[96,322],[176,250],[250,196],[316,126],[366,84]]
  p.at(up*.55,()=>{g.fillStyle='#ff9a4d';g.fillRect(0,0,W,H)});p.at(1-up*.8,()=>stars(p,110,300))
  for(let i=0;i<11;i++){const q=clamp((t-900-i*390)/480);if(q>0&&q<1){const a=rand(i+5)*430+60,b=rand(i+14)*110;p.at(Math.sin(q*Math.PI),()=>line(p,[[a-q*120,b+q*74],[a-q*120+54*(1-q*.5),b+q*74-33*(1-q*.5)]],'#fff',3))}}
  p.circle(378,mix(272,84,up),104,tone);p.shape([[-20,H+10],[-20,372],[96,338],[176,268],[250,214],[316,144],[378,94],[430,140],[520,206],[520,H+10]],up>.5?'#8d5a3d':'#2c2946',5,PAPER)
  const n=Math.floor(clamp((t-300)/5000)*12);for(const k of [n-1,n]){if(k<0)continue;const [a,b]=part(path,k/12).at(-1)!,q=k===n?clamp((t-300-k*417)/220):1;p.pic('sandal',a+(k%2?12:-8),b-Math.sin(q*Math.PI)*16,84,-.15,k%2>0)}
  p.at(late(1700)*(1-late(5200)),()=>p.word('The Perseids',126,56,27));p.at(late(7000),()=>p.word('The sunrise',360,322,30,GOLD))}},
 future:{art:['clips/glass','relics/ring','relics/stegosaurus','clips/sandal','desk/tape'],ms:7800,draw(p){const {t,late,tone}=p,u=late(700,5600);p.circle(250,178,150,tone)
  ground(p,322,SOIL);['ring','tape','sandal','stegosaurus'].forEach((n,i)=>{const q=clamp((t-1100-i*1050)/900);if(q>0)p.pic(n,[70,152,362,438][i],mix(-60,368+(i%2)*4,q*q),[62,60,66,82][i],[.5,-.7,1.9,-.3][i],false,q>.96?'#4a2a1288':undefined)})
  const flips=u*4,k=Math.floor(flips),f=ease(clamp((flips-k)*1.9-.9));p.pic('glass',250,176,164,(k+f)*Math.PI)
  p.word(String(Math.round(mix(2026,3026,u))),250,352,46,u>=1?GOLD:INK)}},
 leaf:{art:['desk/leaf'],ms:7600,draw(p){const {g,time,late,tone}=p,snow=late(900,1700),melt=late(4300,1500),spring=melt>.35;p.circle(250,200,158,tone);p.pic('leaf',250,200,300,-.04)
  const tints=[ORANGE,SKY,PINK,GOLD];for(let i=0;i<46;i++){const q=rand(i)*TAU,r=Math.sqrt(rand(i+70))*92;g.beginPath();g.ellipse(250+Math.cos(q)*r,178+Math.sin(q)*r*.92,7.5,5,q,0,7);g.fillStyle=tints[i%4];g.fill();g.lineWidth=2;g.strokeStyle=INK;g.stroke()}
  // Nobody sees what happens under the snow. That's the question the story leaves open.
  if(snow>0&&melt<1){const top=mix(H+30,40,snow)+melt*(H+20);p.shape([[-20,top+46],[70,top+14],[160,top+30],[250,top],[345,top+24],[430,top+8],[W+20,top+40],[W+20,H+30],[-20,H+30]],'#f3f8fc',5,PAPER)}
  if(melt<1)for(let i=0;i<70;i++){const m=(time/4200+rand(i))%1;p.at((1-melt)*.95,()=>p.circle(rand(i+12)*W+Math.sin(m*9+i)*12,m*430-15,1.8+rand(i+4)*3,i%3||snow<.6?'#fff':'#c9dcec'))}
  p.word(spring?'March':'January',82,42,30,spring?GOLD:PAPER)}},
 hawkmoth:{art:['relics/hawkmoth','relics/datura'],ms:7200,draw(p){const {g,t,time,late,tone}=p;p.circle(250,200,158,tone)
  const l=late(500,800);if(l>0){g.save();g.translate(112,mix(560,262,l));g.rotate(-.18);const q=[[0,112],[-46,74],[-66,14],[-52,-52],[0,-118],[50,-54],[64,14],[44,74]];p.shape(q,'#5f9a4e',9,PAPER);p.shape(q,'#5f9a4e');line(p,[[0,130],[0,-96]],PAPER,4);for(let i=-2;i<3;i++)for(const s of [-1,1])line(p,[[0,i*32+20],[s*40,i*30-8]],'#fffdf3a0',2.5);g.restore();p.pic('datura',388,mix(600,262,l),262)}
  const x=along(t,[[0,250],[700,250],[1700,118],[2700,118],[4100,372]]),y=along(t,[[0,200],[700,200],[1700,158],[2700,150],[3400,66],[4300,170]]),s=along(t,[[0,290],[700,290],[1700,176]]),fly=t>600&&t<4400?.82+.18*Math.sin(time/34):1
  g.save();g.translate(x,y+(t<4300?Math.sin(time/150)*4:0));g.scale(fly,1);p.pic('hawkmoth',0,0,s,Math.sin(time/500)*.05);g.restore();p.ring(392,268,106,104,late(4700,900));p.at(late(5600),()=>p.word('She went for the beetles',292,368,28,GOLD))}},
 thesis:{art:['relics/thermometer'],ms:7400,draw(p){const {late,tone}=p,v=late(500,900),m=late(1500,3400);p.circle(mix(250,66,v),200,mix(158,62,v),tone);p.at(v,()=>line(p,[[130,222],[486,222]],PAPER,4,[3,11]))
  const run=part(swings,m);if(m>0){line(p,run,PAPER,13);line(p,run,ORANGE,7)}p.pic('thermometer',mix(250,66,v),200,mix(296,236,v));if(m>0&&m<1){const [a,b]=run.at(-1)!;p.circle(a,b,10,ORANGE)}
  p.at(late(1300),()=>p.word('An average over thirty years',308,318,24));p.at(late(5000),()=>p.word('One odd year',284,48,31,ORANGE));p.arrow(346,62,388,78,late(5400,600))}},
 skull:{art:['relics/skull','relics/carton'],ms:8600,draw(p){const {g,t,late,tone}=p,apart=late(2300,900),join=late(4100,1300),move=late(2300,1500),box=late(5700,700),n=15;p.circle(250,200,158,tone)
  if(box>0)p.at(box,()=>p.pic('carton',110,318,158));const into=late(6500,1000),x=mix(250,110,move),y=mix(200,158,move)+into*140,s=mix(290,172,move)*(1-into*.45);if(into<1)p.at(1-into**3,()=>p.pic('skull',x,y,s))
  if(apart>0){const cx=mix(250,346,move),wide=mix(290,262,move),q=wide/n;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*10*apart*(1-join),lift=Math.sin(i*.9)*13*apart*(1-join),left=cx-wide/2+i*q+o;g.save();g.beginPath();g.rect(left,0,q+.7,H);g.clip();p.pic('skull',cx+o,206+lift,wide,0,false,'#58b7ff8c');g.restore();p.at(apart*(1-join),()=>line(p,[[left,206+lift-70],[left,206+lift+70]],PAPER,1.6))}}
  const scan=clamp((t-500)/1600);if(scan>0&&scan<1){const a=mix(94,406,scan);p.at(.35,()=>{g.fillStyle=ORANGE;g.fillRect(94,52,a-94,296)});line(p,[[a,40],[a,360]],ORANGE,6)}
  p.at(late(2900)*(1-join),()=>p.word('Very thin slices',330,366,26));p.at(late(7400),()=>p.word('Back in its box',118,60,25,GOLD))}},
 genome:{art:['desk/film'],ms:6600,draw(p){const {g,time,late,tone}=p;g.save();g.font='700 21px "Space Mono",monospace';g.textAlign='center';g.fillStyle='#ffffff8c';for(let c=0;c<20;c++)for(let r=0;r<17;r++){const y=((r*26+time*(.018+rand(c)*.035))%442)-24;g.fillText('ACGT'[Math.floor(rand(c*31+r)*4)],14+c*25,y)}g.restore()
  p.circle(250,188,150,tone);p.pic('film',250,166,290,-.05);p.at(late(2100),()=>p.word('Somewhere near Lahore',250,306,29));p.at(late(4000),()=>p.word('It never says Multan',250,358,31,GOLD))}},
 dig:{art:['relics/stegosaurus'],ms:7200,draw(p){const {g,t,time,late,tone}=p,down=late(600,1000),out=clamp((t-4700)/700),over=1+2.4*(out-1)**3+1.4*(out-1)**2;p.circle(250,196,158,tone)
  if(down<1)p.pic('stegosaurus',250,mix(196,360,down),262,-down*.5);if(out>0)p.pic('stegosaurus',384,mix(380,190,over),222,mix(-.9,-.1,out),true);ground(p,274,SOIL)
  for(let i=0;i<22;i++){g.fillStyle=i%2?'#5d3519':'#9a6339';g.beginPath();g.ellipse(rand(i+6)*W,300+rand(i+51)*90,3+rand(i)*5,2+rand(i)*3,0,0,7);g.fill()}
  ;[[84,322],[190,352],[278,316]].forEach(([a,b],i)=>{const q=late(1900+i*800,420);if(q>0){g.fillStyle='#3a200e';g.beginPath();g.ellipse(a,b,38*q,14*q,0,0,7);g.fill();g.lineWidth=3;g.strokeStyle=PAPER;g.stroke();g.fillStyle='#9a6339';g.beginPath();g.ellipse(a+46*q,b+4,20*q,11*q,0,Math.PI,0);g.fill()}
   const m=(t-1900-i*800)/600;if(m>0&&m<1)for(let k=0;k<7;k++)p.circle(a+(rand(k+i*9)-.5)*110*m,b-Math.sin(m*Math.PI)*(40+rand(k)*50),3+rand(k+3)*3,'#9a6339')})
  if(out>0){g.fillStyle='#3a200e';g.beginPath();g.ellipse(384,290,92,13,0,0,7);g.fill()}p.at(late(5600),()=>p.word('A dinosaur',124+Math.sin(time/900),66,33,ORANGE))}},
 shade:{art:['relics/neem','cast/sun','cast/charpai'],ms:8000,draw(p){const {g,t,tone}=p,day=(d:number)=>ease(clamp((t-500-d)/6800)),sun=day(0),x=mix(54,446,sun),y=196-Math.sin(Math.PI*(.12+.76*sun))*140,fall=(u:number)=>250+(250-mix(54,446,u))*.62
  p.at(.9,()=>p.circle(250,206,158,tone));p.pic('sun',x,y,92,t/9000);ground(p,318,'#d9a869');p.at(.62,()=>{g.fillStyle='#2f4d54';g.beginPath();g.ellipse(mix(250,fall(sun),.8),350,118,26,0,0,7);g.fill()})
  p.stand('neem',250,344,304,-999);const late=day(620),hop=sun-late>.015?Math.abs(Math.sin(t/120))*7:0;p.pic('charpai',fall(late),350-hop,124,0,late>.5)}},
 water:{art:['relics/rivers','cast/crowd','cast/droplet','cast/smoke'],ms:8600,draw(p){const {time,late,tone}=p,run=late(2500,2300);p.circle(250,200,158,tone);p.pic('rivers',250,200,332)
  p.at(late(1500)*(1-late(5600)),()=>{for(let i=0;i<14;i++){const m=(time/800+rand(i))%1;p.pic('droplet',360+rand(i+4)*110,92+m*70,8)}for(let i=0;i<2;i++)p.pic('smoke',372+i*62+Math.sin(time/1500+i)*8,72+i*14,130,0,i>0,'#f1f4f6b0')})
  if(run>0){const q=part(river,run);line(p,q,PAPER,17);line(p,q,'#2f6fd0',10);for(let i=0;i<7;i++){const m=((time/5200+i/7)%1)*run,[a,b]=part(river,m).at(-1)!;p.circle(a,b,3,'#fff')}}
  ;[.22,.42,.6,.78,.97].forEach((u,i)=>{const q=late(5000+i*330,500),[a,b]=part(river,u).at(-1)!;if(q>0)p.pic('crowd',a+(i%2?30:-34),b-12,84*q,0,i%2>0)})
  p.at(late(600),()=>p.word('First the mountains',128,44,25));p.at(late(6700),()=>p.word('Then everybody else',352,366,27,GOLD))}},
 worlds:{art:['relics/multan','relics/jena','relics/railcar'],ms:8600,size:across,draw(p){if(p.w>W){sides(p);return}const {g,late,tone}=p,go=late(4100,3000),train=mix(W+110,-120,go),mid=258
  p.shape([[16,20],[484,14],[482,190],[18,186]],tone,5,PAPER);p.shape([[18,212],[482,208],[486,384],[14,388]],'#cfe3dc',5,PAPER);p.stand('multan',122,182,158,-999);p.stand('jena',122,380,164,-999)
  const top=late(700,900),low=late(1500,900),cut=(y0:number,y1:number,u:number)=>{const q=part(Array.from({length:9},(_,i)=>[mid+(rand(i+y0)-.5)*13,mix(y0,y1,i/8)]),u);if(u>0){line(p,q,PAPER,15);line(p,q,ORANGE,8)}};cut(24,182,top);if(train>mid)cut(218,378,low)
  p.at(low*(1-go),()=>{for(let i=0;i<4;i++)if(train>mid)p.circle(mid,236+i*42,6,INK)});g.save();g.beginPath();g.rect(16,206,470,182);g.clip();if(go>0&&go<1)p.pic('railcar',train,318,178,0,true);g.restore()
  p.at(late(1500),()=>p.word('It’s still there',376,104,28,ORANGE));p.at(late(2400),()=>p.word('About forty years',378,296,26,go>.6?GOLD:INK))}},
 kashmir:{art:['relics/shikara','cast/smoke','relics/raven'],ms:7800,draw(p){const {g,time,late,tone}=p,lineAt=332,x=mix(236,lineAt,late(2600,3600));p.circle(250,190,158,tone)
  p.at(.96,()=>{g.beginPath();g.moveTo(-10,H+10);for(let a=-10;a<=W+10;a+=12)g.lineTo(a,290+Math.sin(a/38+time/560)*5);g.lineTo(W+10,H+10);g.closePath();g.fillStyle='#3d7f9b';g.fill();g.lineWidth=4;g.strokeStyle=PAPER;g.stroke()})
  const u=late(600,1500),way=Array.from({length:16},(_,i)=>[lineAt+Math.sin(i*1.2)*8,-6+i*28]);if(u>0){line(p,part(way,u),PAPER,12,[15,19]);line(p,part(way,u),ORANGE,7,[15,19])}
  p.pic('smoke',mix(40,470,late(2200,5000)),92,176,0,false,'#f6f3e9c0');p.pic('raven',mix(580,182,late(3400,2600)),96-Math.sin(late(3400,2600)*Math.PI)*34,92,.08);p.pic('shikara',x,226+Math.sin(time/700)*4,236,Math.sin(time/1100)*.025)
  p.at(late(1500),()=>p.word('The Line of Control',352,28,24));p.at(late(4600),()=>p.word('Water',84,352,28,GOLD));p.at(late(5300),()=>p.word('Air',66,60,28,GOLD))}},
 home:{art:['relics/parcel'],ms:5600,draw(p){const {t,tone}=p,hits=[1100,3600],k=hits.filter(h=>t>=h).length,since=k?t-hits[k-1]:9999,knock=since<420?Math.sin(since/420*Math.PI):0
  p.circle(250,200,158,tone);p.pic('parcel',250,206+knock*7,336*(1+knock*.018),-.02-knock*.02)
  if(k>0)p.word('Jena',326,200,36);if(k>1)p.word('Home',276,268,54,GOLD)}},
 raven:{art:['relics/ring','relics/raven'],ms:7200,draw(p){const {g,t,late,tone}=p,v=late(500,900),land=late(900,800),busy=t>2000&&t<6200,peck=busy?Math.max(0,Math.sin(t/150)):0,deep=late(2100,3900);p.circle(mix(250,112,v),mix(200,116,v),mix(158,88,v),tone)
  p.pic('ring',mix(250,112,v),mix(200,116,v),mix(286,158,v));ground(p,320,SOIL);g.fillStyle='#33200f';g.beginPath();g.ellipse(212,342,66*deep,20*deep,0,0,7);g.fill();g.fillStyle='#9a6339';g.beginPath();g.ellipse(116,344,50*deep,27*deep,0,Math.PI,0);g.fill()
  if(busy)for(let i=0;i<12;i++){const m=(t/620+i/12)%1;p.circle(214-m*(60+rand(i)*70),330-Math.sin(m*Math.PI)*(40+rand(i+5)*60),2.5+rand(i+8)*4,'#9a6339')}
  if(land>0)p.pic('raven',mix(560,334,land),mix(20,228,land)+peck*10,264,-.3*(1-land)-peck*.2)}},
 words:{art:['desk/tape'],ms:8000,draw(p){const {g,late,tone}=p,v=late(500,900);p.circle(250,200,158,tone);p.pic('tape',250,mix(200,204,v),mix(300,226,v),-.06)
  const bits:[string,number,number,number][]=[['Halfway through one thought',136,46,20],['Another turns up',388,92,23],['Spray and pray',402,212,24],['Write a book',390,330,26],['Start a podcast',112,352,24],['Why do I write in fragments',124,154,18]]
  bits.forEach(([,a,b],i)=>{if(i){const [,x,y]=bits[i-1];thread(g,[x,y],[a,b],late(1200+i*850,620),4,STRING)}});bits.forEach(([s,a,b,z],i)=>p.at(late(800+i*850,250),()=>p.word(s,a,b,z,i%3===1?GOLD:PAPER)))}},
 pinwheel:{art:['clips/pinwheel'],ms:6000,paper:'none',size:()=>[440,440],draw(p){const u=clamp((p.t-250)/5200),q=26*(1-(1-u)**2.6),wide=336,a=wide*.031,b=-wide*.014
  // It turns on its own pin, which isn't quite in the middle of the picture
  p.pic('pinwheel',220-a*Math.cos(q)+b*Math.sin(q),220-a*Math.sin(q)-b*Math.cos(q),wide,q)}},
 lahore:{art:['relics/fly'],ms:7400,draw(p){const {g,late,tone}=p,o=(late(900,900)-late(4700,800))*74;for(const s of [-1,1]){g.save();g.translate(s*o,0);g.beginPath();g.rect(s<0?-140:250,-20,390,H+40);g.clip();p.circle(250,200,158,s<0?tone:o>1?ORANGE:tone);p.pic('fly',250,200,306);g.restore()}
  p.at(clamp(o/40),()=>{line(p,[[250,10],[250,390]],PAPER,5,[10,12])});p.at(late(1700)*(1-late(5000,400)),()=>{p.word('Biology',104,356,29);p.word('Political science',382,356,27)})}},
 train:{art:['relics/railcar'],ms:8200,draw(p){const {g,t,time,late,tone}=p,first=ease(clamp((t-1100)/3000)),second=ease(clamp((t-5300)/1500)),sun=late(600,6000);p.circle(250,mix(250,190,sun),138,tone);ground(p,312,'#e9ecef')
  for(const y of [330,346])line(p,[[-10,y],[510,y]],INK,4);for(let i=0;i<22;i++)line(p,[[i*25-8,328],[i*25-14,350]],'#6b4a2f',5)
  ;['Erfurt','Weimar','Jena'].forEach((s,i)=>{const a=86+i*164;line(p,[[a,384],[a,366]],INK,4);p.word(s,a,370,23)})
  const x=t<5300?mix(112,690,first):mix(-180,250,second);p.pic('railcar',x,252+(first>0&&first<1||second>0&&second<1?Math.sin(time/45)*1.5:0),232)
  for(let i=0;i<46;i++){const m=(time/5200+rand(i))%1;p.circle(rand(i+12)*W+Math.sin(m*8+i)*9,m*420-10,1.5+rand(i+4)*2.4,'#fff')}
  g.save();p.word(t<5100?'07:13':'Ten minutes',250,64,t<5100?50:40,t<5100?PAPER:GOLD);g.restore();p.at(late(6500),()=>p.word('Breakfast at home',250,126,26))}},
 price:{art:['desk/box'],ms:7400,draw(p){const {g,late,tone}=p,v=late(500,900),cx=mix(250,154,v),s=mix(300,290,v),at=(a:number,b:number)=>[cx+(a-.5)*s,200+(b-.5)*s],wipe=late(1500,900),off=late(3700,900);p.circle(cx,200,158,tone);p.pic('box',cx,200,s)
  if(wipe>0&&off<1)p.at((1-off)*.93,()=>{const [a,b,c,d]=[at(.35,.2),at(.67,.31),at(.52,.79),at(.2,.68)];p.shape([a,[mix(a[0],b[0],wipe),mix(a[1],b[1],wipe)],[mix(d[0],c[0],wipe),mix(d[1],c[1],wipe)],d],GOLD,3,PAPER)})
  if(off>0){const [a,b]=at(.424,.513);p.at(off,()=>{g.beginPath();g.ellipse(a,b,s*.126,s*.13,.3,0,7);g.fillStyle=GOLD;g.fill();g.lineWidth=3;g.strokeStyle=INK;g.stroke()})}
  p.at(late(1900),()=>p.word('The whole face',386,126,27));p.at(late(4200),()=>p.word('Just the lettering',384,236,27,GOLD));p.ring(384,236,112,44,late(5000,900))}},
}

/** Each picture is set up the first time its story is opened. */
export function mountSmall(root:HTMLElement,reduce:MediaQueryList){
  for(const [id,scene] of Object.entries(scenes)){
    const page=root.querySelector<HTMLElement>('#'+id)!,figure=page.querySelector<HTMLElement>('.spread figure')!
    const watch=new ResizeObserver(()=>{if(page.offsetWidth){watch.disconnect();play(figure,figure.querySelector<HTMLElement>('.print')!,scene,reduce)}});watch.observe(page)
  }
}
