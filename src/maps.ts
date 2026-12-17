// Runs the border maps. Without this script the last step and every caption are shown.
export function mountBorders(root:HTMLElement,reduce:MediaQueryList){
  for(const map of root.querySelectorAll<HTMLElement>('[data-map]')){
    const marks=Array.from(map.querySelectorAll<SVGElement>('[data-looks]')),scraps=Array.from(map.querySelectorAll<SVGElement>('[data-move]'))
    const steps=Array.from(map.querySelectorAll<HTMLButtonElement>('[data-step]')),notes=Array.from(map.querySelectorAll<HTMLElement>('ol>li'))
    const run=map.querySelector<HTMLButtonElement>('.run'),list=map.querySelector('ol'),bar=map.querySelector<HTMLElement>('.eras')
    if(!run||!list||!bar)continue
    let now=0,timer=0,started=false
    const show=(n:number)=>{
      now=n
      for(const m of marks)m.dataset.now=m.dataset.looks!.split(' ')[n]
      for(const s of scraps){const [x,y]=s.dataset.move!.split(' ')[n].split(',');s.style.transform=`translate(${x}px,${y}px)`}
      steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
      notes.forEach((li,i)=>li.classList.toggle('past',i!==n))
    }
    const label=(t:string)=>{run.textContent=t;run.setAttribute('aria-label',t.split(' ')[1]+': '+map.getAttribute('aria-label'))}
    const stop=()=>{clearTimeout(timer);timer=0;label(now===steps.length-1?'↻ Again':'▶ Play');list.setAttribute('aria-live','polite')}
    // Time to read the caption before it changes
    const tick=()=>{timer=window.setTimeout(()=>{if(now<steps.length-1){show(now+1);if(now<steps.length-1){tick();return}}stop()},1800+notes[now].textContent!.length*28)}
    const play=()=>{if(now===steps.length-1)show(0);list.removeAttribute('aria-live');label('❚❚ Pause');tick()}
    run.onclick=()=>{started=true;if(timer)stop();else play()}
    steps.forEach((b,i)=>b.onclick=()=>{started=true;show(i);stop()})
    bar.hidden=false
    map.classList.add('live')
    show(0);stop()
    new IntersectionObserver(([e])=>{
      if(e.isIntersecting&&!started&&!reduce.matches){started=true;play()}
      else if(!e.isIntersecting&&timer)stop()
    },{threshold:.55}).observe(map.querySelector('svg')!)
  }
}
