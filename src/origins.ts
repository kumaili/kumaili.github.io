import {teller} from './teller'
// "Where are you from?" as one animated story. The same 2,504 dots play every part.
type Place={path:string,w:number,h:number}
type People={groups:[string,number,number,number][],people:number[][],me:number[],world:Place,near:Place,rivers:string}
type Dot=[x:number,y:number,r:number,red:number,green:number,blue:number,alpha:number]
type XY=[number,number]
const INK='#12110f',PAPER='#f9f5e8'
const GREEN=[128,218,176],ORANGE=[255,104,59],YELLOW=[255,218,36],CREAM=[249,245,232],LILAC=[214,196,255],PINK=[255,166,212]
// In the modern crowd only South Asia has a colour. Yellow and green already mean something else.
const PEACH=[255,190,150],continents=[CREAM,CREAM,CREAM,ORANGE,CREAM]
const PLACES=1024,DEEP=10
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v))
const ease=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
const noise=(i:number)=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)}
const bell=(i:number)=>(noise(i)+noise(i+.37)+noise(i+.71)-1.5)/1.5

// Rough homes as [longitude, latitude, spread]. They stand for areas, not finds or routes.
const cousins=[[64.5,30,1.7],[66.8,28.4,1.5],[67.2,31.2,1.5],[69.4,32.6,1.3],[66,26.6,1.1]]
const southerners=[[77,23,2.6],[78,17,2.4],[81.5,23.5,2.6],[76.5,27,1.8],[77.5,12.5,1.5]]
const cities=[[68.1,27.3,1],[72.9,30.6,1.1],[76.1,29.3,1],[70.6,28.9,1],[71.8,23.8,.9],[68.6,25.5,.8]]
const everywhere=[[71.5,30.2,2.6],[74.3,31.5,2.4],[77,28.6,3],[81,26.5,3],[73.6,24.6,2.6],[78,22,3.8],[69,27,1.9],[84.5,24.2,2.8],[77.5,16,3],[72.5,33.4,1.7]]
const steppe=[[60,52.5,3.2],[64,50.5,3],[56,51.5,2.6]]
// What the camera looks at in each map scene: longitude, latitude, degrees across
const views:Record<number,[number,number,number]>={1:[67.5,24,42],2:[71.5,27.8,17],3:[67,38.5,46],4:[76.5,23.5,31],7:[71.5,29.6,13]}

function word(g:CanvasRenderingContext2D,s:string,x:number,y:number,size:number,align:CanvasTextAlign='center'){
  g.font=`${size}px Anton,sans-serif`;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round'
  g.strokeStyle=PAPER;g.lineWidth=size*.26;g.strokeText(s.toUpperCase(),x,y);g.fillStyle=INK;g.fillText(s.toUpperCase(),x,y)
}
// The eye from the cover marks me
function star(g:CanvasRenderingContext2D,x:number,y:number,r:number){
  if(r<1)return
  g.beginPath();for(let i=0;i<32;i++){const a=i*Math.PI/16-Math.PI/2,q=i%2?r*.68:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()
  g.fillStyle='#f54a24';g.strokeStyle=INK;g.lineWidth=2;g.fill();g.stroke()
  g.beginPath();g.moveTo(x-r*.52,y);g.quadraticCurveTo(x,y-r*.56,x+r*.52,y);g.quadraticCurveTo(x,y+r*.56,x-r*.52,y);g.fillStyle=PAPER;g.fill();g.stroke()
  g.beginPath();g.arc(x,y,r*.2,0,7);g.fillStyle=INK;g.fill()
}
function wheel(g:CanvasRenderingContext2D,x:number,y:number,r:number,turn:number){
  g.save();g.translate(x,y);g.rotate(turn);g.lineCap='round'
  for(const [c,l] of [[INK,r*.34],[PAPER,r*.16]] as [string,number][]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.beginPath();for(let i=0;i<5;i++){const a=i*Math.PI/5;g.moveTo(Math.cos(a)*r,Math.sin(a)*r);g.lineTo(-Math.cos(a)*r,-Math.sin(a)*r)}g.stroke()}
  g.fillStyle=INK;g.beginPath();g.arc(0,0,r*.24,0,7);g.fill();g.restore()
}
// A little stack of bricks for a city
function bricks(g:CanvasRenderingContext2D,x:number,y:number,s:number){
  g.fillStyle=PAPER;g.strokeStyle=INK;g.lineWidth=Math.max(1.5,s*.12)
  for(const [row,n] of [[0,4],[1,3],[2,2]])for(let i=0;i<n;i++){g.beginPath();g.rect(x+(i-n/2)*s,y-(row+1)*s*.55,s,s*.55);g.fill();g.stroke()}
}

function tell(page:HTMLElement,data:People,reduce:MediaQueryList){
  const tale=page.querySelector<HTMLElement>('.tale')!,stage=page.querySelector<HTMLElement>('.theatre')!,canvas=stage.querySelector('canvas')!,button=stage.querySelector('button')!
  const cards=Array.from(tale.querySelectorAll<HTMLElement>('article')),g=canvas.getContext('2d')!,n=data.people.length
  const near=new Path2D(data.near.path),rivers=new Path2D(data.rivers),world=new Path2D(data.world.path)
  const picture=(name:string)=>{const i=new Image();i.onload=()=>wake();i.src=`/relics/${name}.webp`;return i}
  const neem=picture('neem'),dinosaur=picture('stegosaurus')
  // The first 1,024 dots are the old story and then the outer ring of the family tree. 40, 25 and 35 in a hundred.
  const kind=data.people.map((_,i)=>{const v=(i*61)%100;return v<40?0:v<65?1:2}),tint=[GREEN,YELLOW,ORANGE]
  const seats=new Map<number,number>(),seat=data.people.map(([c])=>{const s=seats.get(c)||0;seats.set(c,s+1);return s})
  const ring=data.people.flatMap((p,i)=>p[4]?[i]:[]).sort((a,b)=>data.people[a][0]-data.people[b][0]),chair=new Map(ring.map((p,i)=>[p,i]))
  let w=0,h=0,scene=0,since=-1e6,frame=0,cam:[number,number,number]=[67,27,60],camFrom=cam,now:Dot[]=[],from:Dot[]=[]
  const letters=new Map<string,XY[]>()
  // Where the action happens: beside the words on a wide screen, above them on a tall one
  const area=()=>w>h&&w>900?{x:w*.385,y:h*.06,w:w*.585,h:h*.88}:{x:w*.04,y:70,w:w*.92,h:h*.54-70}
  const unit=(span:number)=>area().w/(span*10)
  const geo=(lon:number,lat:number,c=cam):XY=>{const a=area(),k=unit(c[2]);return [a.x+a.w/2+(lon-c[0])*10*k,a.y+a.h/2+(c[1]-lat)*11.6*k]}
  const home=(i:number,list:number[][])=>{const [lon,lat,s]=list[Math.floor(noise(i+900)*list.length)];return [lon+bell(i+50)*s,lat+bell(i+170)*s*.85]}
  const spell=(text:string)=>{
    const key=text+w+'x'+h,old=letters.get(key);if(old)return old
    const a=area(),c=document.createElement('canvas'),s=200,q=c.getContext('2d',{willReadFrequently:true})!
    q.font=`${s}px Anton,sans-serif`;c.width=Math.ceil(q.measureText(text).width)+20;c.height=s*1.4;q.font=`${s}px Anton,sans-serif`;q.textBaseline='middle';q.fillText(text,10,s*.7)
    const px=q.getImageData(0,0,c.width,c.height).data,hits:XY[]=[];let x0=1e9,x1=0,y0=1e9,y1=0
    for(let y=0;y<c.height;y+=1)for(let x=0;x<c.width;x+=1)if(px[(y*c.width+x)*4+3]>120){hits.push([x,y]);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    const k=Math.min(a.w*.96/(x1-x0),a.h*.86/(y1-y0)),ox=a.x+(a.w-(x1-x0)*k)/2,oy=a.y+(a.h-(y1-y0)*k)/2
    // Shuffled, so that the letters fill evenly
    const out=data.people.map((_,i)=>{const [x,y]=hits[Math.floor((((i*1571)%n)+noise(i))*hits.length/n)]||[0,0];return [ox+(x-x0+noise(i+9))*k,oy+(y-y0+noise(i+5))*k] as XY})
    letters.set(key,out);return out
  }
  // The family tree is a fan. I'm at the bottom and every ring doubles.
  const fan=()=>{const a=area(),r=Math.min(a.w*.49,a.h*.9);return {x:a.x+a.w/2,y:a.y+a.h*.5+r*.5,r}}
  const branch=(k:number,i:number):XY=>{
    const f=fan(),a=Math.PI*(1-(i+.5)/2**k),fit=k===DEEP?(i%4)*.022:k===9?(i%2)*.018:0,r=k?f.r*(.13+.87*Math.pow(k/DEEP,.85)-fit):0
    return [f.x+Math.cos(a)*r,f.y-Math.sin(a)*r]
  }
  const node=(i:number):[number,number]=>{if(i<PLACES)return [DEEP,i];const j=i-PLACES+1,k=Math.floor(Math.log2(j));return [k,j-2**k]}
  // Once a branch has faded, everybody behind it has too. The chance is for each ring given the one before.
  const none=(k:number)=>k>1?Math.exp(-(22+33*(k-1))/2**(k-1)):0
  const lost=(k:number,i:number):boolean=>k>1&&(lost(k-1,i>>1)||noise(i*3+k*31)<(none(k)-none(k-1))/(1-none(k-1)))
  const atlas=(x:number,y:number):XY=>{const a=area(),m=data.world,k=Math.min(a.w/m.w,a.h/m.h);return [a.x+(a.w-m.w*k)/2+x*k,a.y+(a.h-m.h*k)/2+y*k]}
  // Three real measures of difference, seen from an angle that keeps the Americas apart from South Asia
  const alike=([a,b,c]:number[]):XY=>{const r=area(),y=a*.85+c*.6;return [r.x+r.w*.5+(b-12)/262*r.w,r.y+r.h*.08+(y+112)/285*r.h*.9]}
  const circle=()=>{const a=area();return {x:a.x+a.w/2,y:a.y+a.h/2,r:Math.min(a.w,a.h)*.37}}

  const part=(i:number,s:number,c=cam):Dot=>{
    const base=clamp(Math.min(w,h)*.0034,1.7,4),put=([x,y]:XY,r:number,t:number[],a=1):Dot=>[x,y,r,t[0],t[1],t[2],a],gone=now[i]?.slice(0,2) as XY|undefined
    const [group,...spot]=data.people[i],k=kind[i]
    if(s===0)return put(spell('?')[i],base*1.15,tint[k])
    if(s<5){
      const r=base*1.5
      if(i>=PLACES)return put(gone||[w/2,h/2],r*.2,CREAM,0)
      let at:number[]
      if(s===1)at=home(i,k===0?cousins:southerners)
      else if(s===2)at=noise(i+31)<.78?home(i,cities):home(i,k===0?cousins:southerners)
      else if(s===3)at=k===1?(()=>{const u=noise(i+77);return u<.35?home(i,steppe):[62+u*8+bell(i)*2.2,55-u*21+bell(i+8)*2]})():home(i,cities)
      else at=home(i,everywhere)
      const hidden=k===1&&s<3
      return put(geo(at[0],at[1],c),hidden?r*.4:r,tint[k],hidden?0:1)
    }
    if(s===5||s===6){
      if(i>=PLACES*2-1)return put(gone||[w/2,h/2],base*.2,CREAM,0)
      const [gen,j]=node(i),dad=j===0,mum=j===2**gen-1,f=fan(),size=gen===DEEP?f.r*.0062:clamp(f.r*.055/Math.sqrt(2**gen)*1.9,f.r*.0075,f.r*.04)
      if(s===6&&gen&&(dad||mum))return put(branch(gen,j),size*1.25,dad?LILAC:PINK)
      return put(branch(gen,j),size,CREAM,lost(gen,j)?.28:s===6?.42:1)
    }
    if(s===7)return put(geo(71.47,30.2,c),base*1.2,tint[k],0)
    if(s===8){const [,cont,x,y]=data.groups[group],a=area(),r=Math.sqrt(seat[i]+.5)*a.w*.0026,q=seat[i]*2.39996,[cx,cy]=atlas(x,y);return put([cx+Math.cos(q)*r,cy+Math.sin(q)*r],clamp(a.w*.003,1.5,4),continents[cont])}
    if(s===9)return put(alike(spot),clamp(area().w*.0036,1.7,4.4),continents[data.groups[group][1]])
    if(s===10){
      const o=circle();if(!chair.has(i)){const p=alike(spot);return put([o.x+(p[0]-o.x)*3.2,o.y+(p[1]-o.y)*3.2],base,continents[data.groups[group][1]],0)}
      const q=(chair.get(i)!-17.5)/20*Math.PI*2-Math.PI/2;return put([o.x+Math.cos(q)*o.r,o.y+Math.sin(q)*o.r],o.r*.085,group===18?PEACH:ORANGE)
    }
    return put(spell('MULTAN')[i],base*1.1,tint[k])
  }
  const wait=(i:number,s:number)=>{
    if(s===5)return i<PLACES?noise(i)*500:900+(DEEP-node(i)[0])*170
    if(s===7)return noise(i)*1500
    if(s===3&&kind[i]===1)return noise(i+77)*1900
    return noise(i)*600
  }
  const paint=(time:number)=>{
    const t=reduce.matches?1e6:time-since,still=reduce.matches
    if(views[scene]){const u=ease(clamp(t/1700)),v=views[scene];cam=[0,1,2].map(i=>camFrom[i]+(v[i]-camFrom[i])*u) as typeof cam}
    const a=area(),size=clamp(a.w*.034,17,34),inMap=!!views[scene],faded=clamp(t/700)
    const ground=inMap?(views[lastScene]?1:faded):views[lastScene]?1-faded:0
    if(ground>0){
      const k=unit(cam[2]),[x,y]=geo(0,78);g.save();g.globalAlpha=ground;g.translate(x,y);g.scale(k,k);g.fillStyle='#8f9bff';g.fill(near)
      g.strokeStyle='#314aff';g.lineWidth=clamp(3.4/k,.6,5);g.lineJoin='round';g.stroke(rivers);g.restore()
    }
    const globe=scene===8?faded:lastScene===8?1-faded:0
    if(globe>0){const [x,y]=atlas(0,0),k=Math.min(a.w/data.world.w,a.h/data.world.h);g.save();g.globalAlpha=globe;g.translate(x,y);g.scale(k,k);g.fillStyle='#8f9bff';g.fill(world);g.restore()}
    const late=(ms:number,d=500)=>still?1:ease(clamp((t-ms)/d))
    // Scenery behind the dots
    if(scene===1&&neem.complete&&neem.naturalWidth){const [x,y]=geo(86.5,18),q=a.w*.16*late(700);if(q>1)g.drawImage(neem,x-q/2,y-q,q,q*neem.naturalHeight/neem.naturalWidth)}
    if(scene===6){const f=fan();for(const [side,c] of [[0,'#d6c4ff'],[1,'#ffa6d4']] as [number,string][]){
      const run=late(500,2200)*DEEP;for(const [l,s] of [[f.r*.034,INK],[f.r*.02,c]] as [number,string][]){g.beginPath();g.moveTo(f.x,f.y);for(let k=1;k<=DEEP;k++){const u=clamp(run-k+1);if(u<=0)break;const p=branch(k-1,side?2**(k-1)-1:0),q=branch(k,side?2**k-1:0);g.lineTo(p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u)}g.lineWidth=l;g.lineCap='round';g.strokeStyle=s;g.stroke()}}}
    const hub=circle()
    if(scene===10){const u=late(1500,700);g.strokeStyle=INK;g.lineWidth=3;for(let k=0;k<20;k++){const q=(k-17.5)/20*Math.PI*2-Math.PI/2;g.beginPath();g.moveTo(hub.x,hub.y);g.lineTo(hub.x+Math.cos(q)*hub.r*u,hub.y+Math.sin(q)*hub.r*u);g.stroke()}}
    // Dots drift for a few seconds after they arrive, then settle
    const restless=still||!(scene>0&&scene<5)?0:clamp(1-(t-2500)/5000)*a.w*(scene===4?.016:.006)
    now=data.people.map((_,i)=>{
      const b=part(i,scene),u=ease(clamp((t-wait(i,scene))/(scene===7?1300:1250))),f=from[i]||b,arc=Math.sin(u*Math.PI)*(noise(i+3)-.5)*a.w*.12
      const d=f.map((v,q)=>v+(b[q]-v)*u) as Dot
      d[0]+=arc+Math.sin(time/700+i)*restless*u;d[1]+=-Math.abs(arc)*.4+Math.cos(time/830+i*1.7)*restless*u
      if(scene===7)d[6]=u>.97?0:Math.max(f[6],.0)
      return d
    })
    const outline=scene<5&&scene>0||scene===10
    for(const [x,y,r,red,green,blue,alpha] of now){
      if(alpha<.03||r<.2)continue
      g.globalAlpha=alpha;g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=`rgb(${red|0},${green|0},${blue|0})`;g.fill()
      if(outline&&r>2.2){g.lineWidth=scene===10?3:1.1;g.strokeStyle=INK;g.stroke()}
    }
    g.globalAlpha=1
    const label=(s:string,[x,y]:XY,ms:number,k=1,align:CanvasTextAlign='center')=>{const u=late(ms,350);if(u>.02){g.globalAlpha=clamp(u);const z=size*k,half=s.length*z*.23;word(g,s,align==='center'?clamp(x,half+8,w-half-8):x,clamp(y,z,h-z),z,align);g.globalAlpha=1}}
    if(scene===1){label('Cousins of the early Iranians',geo(65,36.4),1300);label('Already in South Asia',geo(78,8.6),1300)}
    if(scene===2){for(const [lon,lat] of cities.slice(0,3)){const [x,y]=geo(lon,lat+1.1);bricks(g,x,y,size*.62*late(900))}label('Mohenjo-daro',geo(66.6,25.9),1500,.85);label('Harappa',geo(72.9,33.3),1500,.85);label('Rakhigarhi',geo(77.4,31.9),1500,.85)}
    if(scene===3){const turn=still?0:Math.min(t,7000)/420,u=still?1:ease(clamp((t-300)/700));for(const [q,lon] of [[1.15,52],[.9,49.2]]){const [x,y]=geo(lon,49);wheel(g,x,y,size*q*u,turn)}label('The steppe',geo(61,57.2),900)}
    if(scene===4){const p=[geo(64,18),geo(64,15.4),geo(64,12.8)];['40 green','25 yellow','35 orange'].forEach((s,i)=>label(s,p[i],2600+i*350,1.05))}
    if(scene===5||scene===6){const f=fan();star(g,f.x,f.y,size*1.15*late(scene===5?2900:0,400))
      if(scene===5){label('1,024',[f.x,f.y-f.r-size*1.1],700);label('Me',[f.x,f.y+size*2],3000,.9)}
      else{label('Father’s line',[f.x-f.r*.82,f.y+size*1.5],2400,.95);label('Mother’s line',[f.x+f.r*.82,f.y+size*1.5],2400,.95)}}
    if(scene===7){
      const [x,y]=geo(71.47,30.2),pop=still?1:clamp((t-2300)/500),beat=pop+Math.sin(pop*Math.PI)*.7
      if(dinosaur.complete&&dinosaur.naturalWidth){const u=late(3100,700),q=a.w*.24;g.save();g.beginPath();g.rect(x+size*2,0,q*1.4,y+size*2.6);g.clip();g.drawImage(dinosaur,x+size*2.6,y+size*2.6-q*.62*u,q,q*dinosaur.naturalHeight/dinosaur.naturalWidth);g.restore();if(u>.02){g.strokeStyle=INK;g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x+size*2.2,y+size*2.6);g.lineTo(x+size*2.6+q*1.04,y+size*2.6);g.stroke()}}
      star(g,x,y,size*2.1*beat);label('Multan',[x,y-size*3.2],2700,1.3)
    }
    if(scene===8){const at=(i:number)=>atlas(data.groups[i][2],data.groups[i][3]);const p=at(18),q=at(20);label('Houston',[p[0],p[1]+size*1.5],1700,.8);label('Britain',[q[0],q[1]+size*1.4],1700,.8)}
    if(scene===9){
      const mid=(c:number):XY=>{let x=0,y=0,k=0;data.people.forEach(([q],i)=>{if(data.groups[q][1]===c){x+=now[i][0];y+=now[i][1];k++}});return [x/k,y/k]},up=size*1.7
      const p=[0,1,2,3,4].map(mid);label('Africa',[p[0][0]-size*3.2,p[0][1]],1500);label('Europe',[p[1][0],p[1][1]+up],1500);label('East Asia',[p[2][0],p[2][1]+up],1500);label('South Asia',[p[3][0]+size,p[3][1]-up],1500);label('The Americas',[p[4][0],p[4][1]+up*1.6],1500)
      const [x,y]=alike(data.me);star(g,x,y,size*1.05*late(2300,400))
    }
    if(scene===10){const s=lastScene===9&&!still?late(0,900):1,[x,y]=alike(data.me);star(g,x+(hub.x-x)*s,y+(hub.y-y)*s,size*(1.05+s*.75));label('4 Gujaratis',[hub.x,hub.y-hub.r*1.2],1900);label('16 from Lahore',[hub.x,hub.y+hub.r*1.21],1900)}
    return !still&&t<(scene>0&&scene<5?7600:scene===5||scene===7?4600:3400)
  }
  let lastScene=0
  const loop=(time:number)=>{frame=0;if(!w)return;const d=canvas.width/w;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);if(paint(time))wake()}
  function wake(){if(!frame&&w&&!document.hidden)frame=requestAnimationFrame(loop)}
  const go=(s:number)=>{if(s===scene&&since>0)return;from=now;camFrom=cam;if(views[s]&&!views[scene]){cam=camFrom=[views[s][0],views[s][1],views[s][2]*1.35]}lastScene=scene;scene=s;since=performance.now();canvas.dataset.scene=String(s);wake()}

  tale.classList.add('live');stage.hidden=false
  const size=()=>{const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(r.width===w&&r.height===h)return;w=r.width;h=r.height;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);now=[];from=[];follow();wake()}
  document.addEventListener('visibilitychange',wake)
  const follow=teller(cards,button,go,()=>scene,reduce);since=-1e6
  new ResizeObserver(size).observe(canvas);size()
}

export function mountOrigin(root:HTMLElement,reduce:MediaQueryList){
  const page=root.querySelector<HTMLElement>('#origin')
  if(!page)return
  // The crowd is only fetched when somebody opens the page
  let asked=false
  const open=async()=>{
    if(asked||page.hidden||!page.offsetWidth)return
    asked=true
    try{
      const [data]=await Promise.all([fetch('/data/people.json').then(r=>{if(!r.ok)throw Error(String(r.status));return r.json() as Promise<People>}),document.fonts.load('40px Anton')])
      tell(page,data,reduce)
    }catch{asked=false}
  }
  new ResizeObserver(open).observe(page);open()
}
