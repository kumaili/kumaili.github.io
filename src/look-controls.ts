import {YESTERDAY,foil,total,verdict} from './quote'
import {startCover} from './motion'
import {mountTrail} from './trail'
import {mountBorders} from './maps'
import {mountOrigin} from './origins'
import {basant} from './basant'
import {nile} from './nile'
import {shade} from './shade'
import {mountSmall} from './small'
import {mountBoard} from './board'
export function start(){
  mountTrail()
  const pages = Array.from(document.querySelectorAll<HTMLElement>('.look > [id]'))
  const root=document.querySelector<HTMLElement>('.look')!
  const random=root.querySelector<HTMLAnchorElement>('.random')!
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  startCover(root)
  mountBorders(root,reduce)
  mountOrigin(root,reduce)
  mountSmall(root,reduce)
  const board=mountBoard(root,reduce)
  // Each animated story starts the first time its page is opened
  for(const [id,start] of Object.entries({basant,nile,shade})){
    const page=root.querySelector<HTMLElement>('#'+id)!,watch=new ResizeObserver(()=>{if(page.offsetWidth){watch.disconnect();start(page,reduce)}})
    watch.observe(page)
  }
  const wall=pages.find(p=>p.id==='index')!
  const cards=Array.from(wall.querySelectorAll<HTMLElement>('ol > li'))
  const filters=Array.from(wall.querySelectorAll<HTMLButtonElement>('[data-filter]'))
  const tally=wall.querySelector<HTMLOutputElement>('.tally')!
  const count=()=>{tally.value=cards.filter(c=>!c.hidden).length+' / '+cards.length}
  count()
  function arrange(){
    const filter=filters.find(f=>f.getAttribute('aria-pressed')==='true')!.dataset.filter
    for(const card of cards){
      card.hidden=filter!=='-1'&&card.dataset.group!==filter
      if(!card.hidden&&!reduce.matches) card.animate([{translate:'0 16px',opacity:.25},{translate:'0 0',opacity:1}],{duration:280})
    }
    count()
  }
  // With no pointer to hover, a card turns to colour as it passes the middle of the screen
  if(matchMedia('(hover: none)').matches){
    const seen=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('lit',e.isIntersecting)),{rootMargin:'-38% 0px -38% 0px'})
    cards.forEach(c=>seen.observe(c))
  }
  for(const filter of filters)filter.onclick=()=>{
    for(const f of filters)f.setAttribute('aria-pressed',String(f===filter))
    arrange()
  }
  const quotes=root.querySelector<HTMLElement>('.quotes')!
  const rate=quotes.querySelector<HTMLInputElement>('#foilRate')!
  function price(){
    const now=Number(rate.value)
    const put=(key:string,n:number)=>quotes.querySelectorAll(`[data-${key}]`).forEach(e=>e.textContent=String(n))
    put('rate',now);put('foil',foil(now));put('total',total(now))
    quotes.querySelector('output')!.value=verdict(now)
    quotes.querySelector('button')!.disabled=now===YESTERDAY
  }
  rate.oninput=price
  quotes.querySelector('button')!.onclick=()=>{rate.value=String(YESTERDAY);price();rate.focus()}
  quotes.querySelector<HTMLElement>('.qRate')!.hidden=false
  price()
  const time=root.querySelector<HTMLElement>('#time')!
  const rail=time.querySelector<HTMLElement>('.tRail')!
  const ticks=Array.from(rail.querySelectorAll('button'))
  const stops=Array.from(time.querySelectorAll<HTMLElement>('.ticket'))
  const cues=Array.from(time.querySelectorAll('.cue'))
  const switches=Array.from(time.querySelectorAll<HTMLButtonElement>('.tSwitch button'))
  const advance=time.querySelector<HTMLButtonElement>('.advance')!
  const years=stops.map((_,i)=>i)
  const leaps=[0,4,5,7,15,6,14,13,12,3,16,10,18,1,11,19,2,8,9,17]
  let route=years
  let stop=0
  function visit(n:number){
    stop=n
    const ix=route.indexOf(n)
    stops.forEach((s,i)=>{
      s.hidden=i!==stop
      ticks[i].setAttribute('aria-current',String(i===stop))
    })
    time.querySelector('output')!.value=String(ix+1).padStart(2,'0')+' / '+route.length
    const tick=ticks[n]
    rail.scrollTo({left:tick.offsetLeft-rail.offsetLeft-(rail.clientWidth-tick.offsetWidth)/2,behavior:reduce.matches?'auto':'smooth'})
    advance.textContent=(route===leaps?cues[n].textContent:ix===route.length-1?'Back to the beginning':'Next · '+ticks[route[ix+1]].textContent)+' →'
    if(!reduce.matches && !time.hidden){
      stops[n].animate([{opacity:0,translate:'12px 0'},{opacity:1,translate:'0 0'}],{duration:225})
      stops[n].querySelector('img')!.animate([{rotate:'14deg',scale:.78},{rotate:'-6deg',scale:1}],{duration:390,easing:'ease-out'})
    }
  }
  switches.forEach((button,k)=>button.onclick=()=>{
    route=k===0?years:leaps
    switches.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
    for(const i of route)rail.append(ticks[i])
    visit(stop)
  })
  ticks.forEach((b,i)=>b.onclick=()=>visit(i))
  advance.onclick=()=>visit(route[(route.indexOf(stop)+1)%route.length])
  time.querySelector<HTMLButtonElement>('.rewind')!.onclick=()=>visit(route[(route.indexOf(stop)+route.length-1)%route.length])
  const between=root.querySelector<HTMLElement>('#between')!
  const spots=Array.from(between.querySelectorAll<HTMLElement>('.spot'))
  const pins=Array.from(between.querySelectorAll<SVGElement>('.pin'))
  const lights=pins.map(p=>p.dataset.cards!.split(' ').map(Number))
  const names=Array.from(between.querySelectorAll<HTMLButtonElement>('.bRail button'))
  let spot=0
  function stand(n:number){
    spot=n
    spots.forEach((s,i)=>s.hidden=i!==n)
    pins.forEach((p,i)=>p.classList.toggle('here',lights[i].includes(n)))
    names.forEach((b,i)=>b.setAttribute('aria-current',String(i===n)))
    between.querySelector('output')!.value=between.hidden?'':spots[n].querySelector('h3')!.textContent!
  }
  // Neighbouring places overlap on a small map, so a tap goes to the nearest one.
  pins.forEach(p=>p.addEventListener('click',e=>{
    const {clientX,clientY}=e as MouseEvent
    const away=pins.map(q=>{const r=q.getBoundingClientRect();return Math.hypot(r.x+r.width/2-clientX,r.y+r.height/2-clientY)})
    stand(lights[away.indexOf(Math.min(...away))][0])
    spots[spot].scrollIntoView({block:'nearest',behavior:reduce.matches?'auto':'smooth'})
  }))
  names.forEach((b,i)=>b.onclick=()=>stand(i))
  stand(0)
  const pairs=root.querySelector<HTMLElement>('#pairs')!
  const duos=Array.from(pairs.querySelectorAll<HTMLElement>('.duo'))
  let current=0
  function deal(delta:number){
    current=(current+delta+duos.length)%duos.length
    duos.forEach((d,i)=>d.hidden=i!==current)
    const d=duos[current]
    d.querySelector('details')!.open=false
    if(!reduce.matches) d.querySelectorAll('.twins a').forEach((a,i)=>a.animate(
      [{translate:(i?'-':'')+'28px 8px',opacity:.25},{translate:'0 0',opacity:1}],{duration:285}))
    if(delta){pairs.scrollIntoView();d.querySelector('h3')!.setAttribute('tabindex','-1');d.querySelector('h3')!.focus({preventScroll:true})}
  }
  pairs.querySelector<HTMLButtonElement>('.last')!.onclick=()=>deal(-1)
  pairs.querySelector<HTMLButtonElement>('.nextPair')!.onclick=()=>deal(1)
  deal(0)
  let bookmark=''
  const name=document.title
  let thread=-1
  let cutout:HTMLElement|null=null
  // Going back returns you to where you were on that page. Following a link starts at its top.
  history.scrollRestoration='manual'
  const bar=root.querySelector<HTMLElement>('.bar')!
  const left=new Map<string,number>()
  let here=''
  let followed=false
  window.addEventListener('scroll',()=>{if('#'+here===(location.hash||'#sky'))left.set(here,window.scrollY)},{passive:true})
  root.addEventListener('click',event=>{
    const a=(event.target as Element).closest('a')
    if(!a || event.ctrlKey||event.metaKey||event.shiftKey)return
    if(a.hash&&a.pathname===location.pathname&&a.hash!==location.hash)followed=!a.matches('.detour')
    const open=a.dataset.open
    if(open){if(a.hash==='#time')stop=Number(open);else if(a.hash==='#between')stand(Number(open));else if(a.hash==='#pairs')deal(Number(open)-current);else board.pick(open)}
    thread=Number(a.dataset.thread??-1)
    cutout=a.closest('footer div')?.querySelector('img')??a.querySelector('img')
    if(a.closest('.twins'))bookmark='pairs'
    else if(a.closest('.ticket'))bookmark='time'
    else if(a.closest('.spot'))bookmark='between'
    else if(a.closest('article footer div+div')&&!bookmark)bookmark=a.closest('article')!.id
    else if(a.closest('.detour') || a.hash==='#sky'||a.hash==='#index'||a.hash==='#time'||a.hash==='#between'||a.hash==='#pairs'||a.hash==='#strings')bookmark=''
  })
  function show(){
    const active = pages.find(p=>'#'+p.id===location.hash) ?? pages[0]
    for(const page of pages) page.hidden = page!==active && !(page===wall && active===pages[0])
    if(active===time)visit(stop)
    const back=active.querySelector<HTMLAnchorElement>('.detour')
    if(back){
      back.hidden=!bookmark||bookmark===active.id
      if(!back.hidden){
        back.href='#'+bookmark
        back.textContent='↶ Where was I?  '+(bookmark==='pairs'?'Pair '+(current+1):bookmark==='time'?ticks[stop].textContent:bookmark==='between'?names[spot].textContent:document.getElementById(bookmark)?.getAttribute('aria-label'))
      }
    }
    active.tabIndex=-1
    active.focus({preventScroll:true})
    bar.hidden=active===pages[0]
    document.title=active===pages[0]?name:(active.getAttribute('aria-label')??active.querySelector('h2')!.textContent!.replace(/\.$/,''))+' | '+name
    board.clear()
    if(active===wall&&followed)filters[thread+1].click()
    window.scrollTo(0,followed?0:left.get(active.id)??0)
    // All notes takes you back to the card you came from
    const card=active===wall&&followed&&thread<0&&Array.from(wall.querySelectorAll<HTMLAnchorElement>('ol a')).find(a=>a.hash==='#'+here)
    if(card){card.scrollIntoView({block:'center'});card.focus({preventScroll:true})}
    here=active.id
    followed=false
    if(active===pages[0]){
      const stories=pages.filter(p=>p.matches('article'))
      random.href='#'+stories[Math.floor(Math.random()*stories.length)].id
    }
    if(!reduce.matches){
      active.querySelectorAll(cutout?'h2':'h2,.spread figure').forEach((el,i)=>el.animate([
        {opacity:.15,translate:'0 24px',rotate:'-6deg'},{opacity:1,translate:'0 0',rotate:'0deg'}
      ],{duration:320,delay:i*22,fill:'backwards',easing:'cubic-bezier(.15,.88,.34,1.22)'}))
    }
  }
  // The picture you clicked becomes the picture in the story
  window.addEventListener('hashchange',()=>{
    const to=document.getElementById(location.hash.slice(1))?.querySelector<HTMLElement>('.spread .print'),from=cutout
    if(!to||!from||!followed||reduce.matches||!document.startViewTransition){cutout=null;show();return}
    from.style.viewTransitionName='cutout'
    const move=document.startViewTransition(()=>{from.style.viewTransitionName='';show();to.style.viewTransitionName='cutout';cutout=null})
    move.ready.catch(()=>{/* a second click overtook this one */})
    move.finished.finally(()=>to.style.viewTransitionName='')
  })
  show()
}
