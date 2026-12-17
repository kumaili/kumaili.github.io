import {STRING} from './paper'
import {sets,slim,wide} from './relics'

const START=44
const mix=(a:number,b:number,k:number)=>a+(b-a)*k
const limit=(x:number,a:number,b:number)=>Math.max(a,Math.min(x,b))
const scatter=(n:number)=>.5+.5*Math.sin(127.9*n+12.4)
type Relic={node:HTMLElement,a:HTMLAnchorElement,id:string,near:string[],x:number,y:number,vx:number,vy:number,angle:number,w:number,dragged:boolean}

/** Moves the cover. Every object follows its own step of the logistic map; the slider sets its growth rate. */
export function startCover(root:HTMLElement){
  const sky=root.querySelector<HTMLElement>('#sky')!
  const get=<T extends Element=HTMLElement>(s:string)=>sky.querySelector<T>(s)!
  const stage=get('.cosmos'),web=get<HTMLCanvasElement>('.web'),ink=web.getContext('2d')!
  const range=get<HTMLInputElement>('.dial input'),phase=get<HTMLOutputElement>('.dial output'),pick=get('.pick')
  const ordered=get<SVGElement>('.ordered'),chaosWord=get<SVGElement>('.chaos'),burst=get<SVGElement>('.burst'),pupil=get<SVGElement>('.pupil'),sun=get('.sun')
  const pause=get<HTMLButtonElement>('.pause'),maths=get<HTMLDialogElement>('.maths'),compare=get<HTMLButtonElement>('.compare')
  const narrowScreen=matchMedia('(max-width:740px),(max-aspect-ratio:4/5)')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const invitation=pick.textContent!
  const all:Relic[]=Array.from(sky.querySelectorAll<HTMLElement>('.relic'),node=>{
    const a=node.querySelector('a')!
    return {node,a,id:a.hash.slice(1),near:node.dataset.near!.split(' '),x:0,y:0,vx:0,vy:0,angle:0,w:0,dragged:false}
  })
  let W=0,H=0,set=0,turn=0,amount=START/100,rate=0,elapsed=0,rest=0,last=0,frame=0
  let px=-999,py=-999,still=reduce.matches,onScreen=true
  let active:Relic[]=[],links:[Relic,Relic][]=[],hot:Relic|null=null
  let drag:{p:Relic,id:number,x:number,y:number,dx:number,dy:number,fromX:number,fromY:number,angle:number}|null=null
  // Two populations that start one ten-thousandth apart
  let paths:[number,number][]=[]

  function model(){
    amount=range.valueAsNumber/100
    rate=2.85+1.15*amount
    let a=.4,b=.4001
    paths=[]
    for(let i=0;i<=640;i++){paths.push([a,b]);a=rate*a*(1-a);b=rate*b*(1-b)}
    phase.value=amount===0?'Aligned':amount<.3?'Rhythm':amount<.63?'Branching':amount<.9?'Scatter':'Free fall'
    range.setAttribute('aria-valuetext',phase.value+', '+range.value+'%')
    root.style.setProperty('--c',String(amount))
  }
  function wake(){if(!frame&&onScreen&&!document.hidden&&W)frame=requestAnimationFrame(draw)}
  function measure(){
    W=stage.clientWidth;H=stage.clientHeight
    if(!W)return
    const d=Math.min(devicePixelRatio,2)
    web.width=W*d;web.height=H*d;ink.setTransform(d,0,0,d,0,0)
    for(const p of active)p.w=0
    wake()
  }
  function focus(p:Relic|null){
    hot=p
    pick.classList.toggle('on',!!p)
    pick.textContent=p?p.a.getAttribute('aria-label')!+' →':invitation
    for(const o of all)o.node.classList.toggle('hot',o===p)
    wake()
  }
  function choose(){
    focus(null)
    active=sets[set].map(i=>all[i])
    links=[]
    active.forEach((p,i)=>active.slice(i+1).forEach(o=>{if(p.near.includes(o.id)||o.near.includes(p.id))links.push([p,o])}))
    for(const p of all){p.node.hidden=!active.includes(p);p.w=0}
  }
  function draw(now:number){
    frame=0
    if(!W||!H)return
    const dt=limit((now-last)/16.67,.25,2)
    last=now
    if(!still&&!drag&&amount>0){elapsed+=dt*16.67;rest+=dt*16.67}
    const narrow=narrowScreen.matches
    const spread=Math.min(1,amount/.44),chaos=Math.max(0,(amount-.44)/.56),settle=chaos*limit((rest-5600)/2800,0,1)
    const k=Math.floor(elapsed/330)%512
    let t=elapsed/330%1
    t=t*t*(3-2*t)
    const sample=(i:number,path=0)=>mix(paths[k+i][path],paths[k+i+1][path],t)
    const gap=sample(0)-sample(0,1)
    chaosWord.setAttribute('transform',`translate(${gap*19*amount} 0) rotate(${gap*6*amount} 350 420)`)
    ordered.setAttribute('transform',`rotate(${-1.3*spread+gap*amount*2} 500 150)`)
    burst.setAttribute('transform',`rotate(${sample(0)*amount*75})`)
    pupil.setAttribute('transform',px<0||still?'':`translate(${limit((px/W-.7)*86,-29,29)} ${limit((py/H-.6)*54,-14,14)})`)
    sun.style.transform=`scale(${.62+spread*.38+chaos*gap*.18})`
    const slots=narrow?slim:wide
    // On a short, wide screen the objects get smaller, so they don't crowd the title
    const squat=narrow?1:Math.min(1,H/W/.42)
    active.forEach((p,i)=>{
      const [u,v,size,tilt]=slots[i]
      const cell=(narrow?[3,0,4,1,2,6,5,7]:[5,0,3,1,4,2,6,7])[i]
      const ox=narrow?12.5+25*(cell%4):cell<4?10:90,oy=narrow?cell<4?13:82:14+cell%4*23
      const w=W*mix(narrow?18:9.5,size,spread)*(1-chaos*.17)/100*squat
      const a=sample(i*7),b=sample(i*7,1),theta=(i+turn)*Math.PI/4
      let x=mix(ox,u,spread)+chaos*((a-.55)*26+12*(scatter(i+turn)-.5))
      let y=mix(oy,v,spread)+chaos*((b-.55)*32+16*(scatter(i*2+turn)-.5))
      // Keep the lettering readable
      if(narrow){y=limit(y,3,95);if(y>25&&y<70)y=y<48?24:71}
      else if(x>23&&x<77&&y>20&&y<80){if(i===0||i===7)x=78;else if(i<4)x=22;else y=y<50?18:81}
      const ring=turn%2&&!narrow
      x=mix(x,ring?50+42*Math.cos(theta):ox,settle)
      y=mix(y,ring?50+42*Math.sin(theta):narrow?oy+Math.sin(theta)*6:oy,settle)
      let tx=x*W/100,ty=y*H/100
      const dx=tx-px,dy=ty-py,d=Math.hypot(dx,dy)||1
      if(!still&&!hot&&!drag&&px>=0){const force=Math.max(0,1-d/(W*.23))**2*(i%2?-.18:.32)*spread*w;tx+=dx/d*force;ty+=dy/d*force}
      let angle=tilt*spread+chaos*((a-b)*44+Math.sin(i+turn)*14)
      if(drag?.p===p){tx=drag.x;ty=drag.y;angle=drag.angle}
      else if(hot===p&&p.w){tx=p.x;ty=p.y;angle=p.angle}
      tx=limit(tx,w*.48,W-w*.48);ty=limit(ty,w*.47,H-w*.48)
      if(!p.w||still||!amount||drag?.p===p||hot===p){p.x=tx;p.y=ty;p.vx=p.vy=0;p.angle=angle;p.w=w;return}
      const pull=i===0?.025:.043
      p.vx=(p.vx+(tx-p.x)*pull*dt)*.81**dt;p.vy=(p.vy+(ty-p.y)*pull*dt)*.81**dt
      p.x=limit(p.x+p.vx*dt,.4*w,W-.4*w);p.y=limit(p.y+p.vy*dt,.4*w,H-.4*w)
      p.angle=mix(p.angle,angle,.14*dt);p.w=mix(p.w,w,.15*dt)
    })
    // Keep every object reachable as the paths cross
    for(let pass=0;pass<6;pass++){
      active.forEach((a,i)=>active.slice(i+1).forEach(b=>{
        const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,min=(a.w+b.w)*.432
        if(d>=min)return
        const share=a===hot?0:b===hot?1:b.w/(a.w+b.w),push=(min-d)/d
        a.x-=dx*push*share;a.y-=dy*push*share;b.x+=dx*push*(1-share);b.y+=dy*push*(1-share)
      }))
      for(const p of active){
        p.x=limit(p.x,p.w*.46,W-p.w*.46);p.y=limit(p.y,p.w*.46,H-p.w*.46)
        if(narrow&&p!==drag?.p)p.y=p.y<H*.5?Math.min(p.y,H*.31-p.w*.35):Math.max(p.y,H*.665+p.w*.35)
      }
    }
    for(const p of active){
      p.node.style.width=p.w.toFixed(1)+'px'
      p.node.style.transform=`translate(${p.x}px,${p.y}px) translate(-50%,-50%) rotate(${p.angle}deg) scale(${p===hot?1.09:1})`
    }
    ink.clearRect(0,0,W,H)
    links.forEach(([a,b],i)=>{
      const lit=a===hot||b===hot,cx=(a.x+b.x)/2+gap*W*.12*amount,cy=(a.y+b.y)/2+H*.11*spread*(i%2?1:-1)
      const string=(colour:string,wide:number,dash:number[])=>{ink.strokeStyle=colour;ink.lineWidth=wide;ink.setLineDash(dash);ink.beginPath();ink.moveTo(a.x,a.y);ink.quadraticCurveTo(cx,cy,b.x,b.y);ink.stroke()}
      // Two strands of kite string, the same one that runs through the stories
      ink.globalAlpha=lit?1:.3+.3*amount
      string(STRING,lit?5:1.8,[]);string('#ffffff80',lit?1.6:.7,lit?[5,7]:[3,5])
      ink.globalAlpha=1
      if(!lit)return
      const far=a===hot?b:a
      ink.setLineDash([]);ink.strokeStyle=STRING;ink.lineWidth=4
      ink.beginPath();ink.arc(far.x,far.y,far.w*.5,0,Math.PI*2);ink.stroke()
    })
    if(!still&&amount>0)wake()
  }

  const point=(e:PointerEvent)=>{const b=stage.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'&&!drag)return
    [px,py]=point(e);rest=0
    if(drag?.id===e.pointerId){
      if(Math.hypot(px-drag.fromX,py-drag.fromY)>6)drag.p.dragged=true
      if(drag.p.dragged){drag.x=px+drag.dx;drag.y=py+drag.dy}
    }
    wake()
  })
  stage.addEventListener('pointerleave',()=>{px=py=-999;wake()})
  for(const p of all){
    p.a.addEventListener('pointerenter',e=>{if(!drag&&e.pointerType!=='touch')focus(p)})
    p.a.addEventListener('pointerleave',()=>{if(!drag&&hot===p)focus(null)})
    p.a.addEventListener('focus',()=>focus(p))
    p.a.addEventListener('blur',()=>{if(hot===p)focus(null)})
    p.a.addEventListener('pointerdown',e=>{
      if(drag||e.button||e.ctrlKey||e.metaKey)return
      const [x,y]=point(e)
      p.dragged=false
      focus(p)
      p.a.setPointerCapture(e.pointerId)
      drag={p,id:e.pointerId,x:p.x,y:p.y,dx:p.x-x,dy:p.y-y,fromX:x,fromY:y,angle:p.angle}
      p.node.classList.add('held')
    })
    const drop=(e:PointerEvent)=>{
      if(drag?.p!==p||drag.id!==e.pointerId)return
      drag=null
      p.node.classList.remove('held')
      if(e.pointerType==='touch')px=py=-999
      rest=0
      focus(null)
    }
    for(const name of ['pointerup','pointercancel','lostpointercapture'] as const)p.a.addEventListener(name,drop)
    // Letting go of a dragged object is not a click on it
    p.a.addEventListener('click',e=>{if(p.dragged&&e.detail){e.preventDefault();e.stopPropagation()}p.dragged=false})
  }

  function update(value:number){
    range.value=String(value)
    rest=0
    focus(null)
    model()
    if(!amount)for(const p of active)p.w=0
    wake()
  }
  function hold(on:boolean){still=on;pause.textContent=still?'Play':'Pause';wake()}
  function explain(){
    const c=maths.querySelector('canvas')!.getContext('2d')!
    c.clearRect(0,0,900,260)
    for(const i of [0,1]){
      c.beginPath();c.strokeStyle=i?'#8eece0':'#ffda24';c.lineWidth=i?3:6;c.setLineDash(i?[9,5]:[])
      for(let n=0;n<=64;n++)c.lineTo(12+n*13.65,244-paths[n][i]*228)
      c.stroke()
    }
    maths.querySelector('.gap')!.textContent=`At r = ${rate.toFixed(3)}, the gap after 64 generations is ${Math.abs(paths[64][0]-paths[64][1]).toFixed(5)}.`
    compare.textContent=amount>.7?'Try order':'Try chaos'
  }
  range.addEventListener('input',()=>update(range.valueAsNumber))
  get('.toOrder').addEventListener('click',()=>update(0))
  get('.toChaos').addEventListener('click',()=>update(100))
  pause.addEventListener('click',()=>hold(!still))
  get('.deal').addEventListener('click',()=>{set=(set+1)%sets.length;turn++;choose();wake()})
  get('.reset').addEventListener('click',()=>{set=turn=elapsed=0;px=py=-999;choose();update(START);hold(reduce.matches)})
  get('.why').addEventListener('click',()=>{explain();maths.showModal()})
  compare.addEventListener('click',()=>{update(amount>.7?0:96);explain()})
  reduce.addEventListener('change',()=>hold(reduce.matches))
  document.addEventListener('visibilitychange',wake)
  new ResizeObserver(measure).observe(stage)
  new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;wake()}).observe(stage)
  get('.dial').hidden=false
  stage.classList.add('moving')
  choose()
  update(START)
  hold(still)
}
