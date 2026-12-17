// Cards scroll past a fixed stage. Whichever card is nearest the reading line decides the scene, and one button plays them all.
// The string down the side has a knot for every card. It shows how far along you are, and each knot is a way there.
export function teller(cards:HTMLElement[],button:HTMLButtonElement,go:(scene:number)=>void,scene:()=>number,reduce:MediaQueryList,hold:Record<number,number>={}){
  const wide=()=>innerWidth>innerHeight&&innerWidth>900,last=cards.length-1
  const rail=document.createElement('nav'),knots=cards.map((c,i)=>{
    const b=document.createElement('button'),name=document.createElement('span');b.type='button'
    name.textContent=c.querySelector('h2,h3')?.textContent??String(i+1);b.append(name);b.onclick=()=>{halt();place(i,Math.abs(i-scene())>1)};return b
  })
  rail.className='knots';rail.setAttribute('aria-label','Scenes in this story');rail.append(...knots);button.after(rail)
  const mark=(n:number)=>{rail.style.setProperty('--done',String(n/last));cards.forEach((c,i)=>c.classList.toggle('now',i===n));knots.forEach((b,i)=>{b.classList.toggle('past',i<n);if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})}
  const follow=()=>{if(!cards[0].offsetWidth)return;const line=innerHeight*(wide()?.6:.88);let best=0;cards.forEach((c,i)=>{if(c.getBoundingClientRect().top<line)best=i});go(best);mark(best)}
  addEventListener('scroll',follow,{passive:true})
  let timer=0
  const halt=()=>{clearTimeout(timer);timer=0;button.textContent=scene()>=last?'↻ Again':'▶ Play the story'}
  const place=(i:number,jump=false)=>{
    const c=cards[i].getBoundingClientRect(),top=wide()?Math.max(90,(innerHeight-c.height)/2):innerHeight-c.height-18
    scrollBy({top:c.top-top,behavior:jump||reduce.matches?'instant':'smooth'})
  }
  // Long enough to read the card, and long enough for the picture to finish what it's doing
  const show=(i:number)=>{
    place(i)
    timer=window.setTimeout(()=>{if(i<last)show(i+1);else halt()},Math.max(2600+cards[i].textContent!.length*42,(hold[i]??0)+700))
  }
  button.onclick=()=>{if(timer){halt();return}button.textContent='❚❚ Pause';show(scene()>=last?0:scene()===0?1:scene())}
  const touched=()=>{if(timer)halt()}
  addEventListener('wheel',touched,{passive:true});addEventListener('touchmove',touched,{passive:true});addEventListener('hashchange',touched)
  addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)&&e.target!==button)touched()})
  return follow
}
