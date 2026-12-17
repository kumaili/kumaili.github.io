// Cards scroll past a fixed stage. Whichever card is nearest the reading line decides the scene, and one button plays them all.
export function teller(cards:HTMLElement[],button:HTMLButtonElement,go:(scene:number)=>void,scene:()=>number,reduce:MediaQueryList){
  const wide=()=>innerWidth>innerHeight&&innerWidth>900
  const follow=()=>{if(!cards[0].offsetWidth)return;const line=innerHeight*(wide()?.6:.88);let best=0;cards.forEach((c,i)=>{if(c.getBoundingClientRect().top<line)best=i});go(best)}
  addEventListener('scroll',follow,{passive:true})
  let timer=0
  const last=cards.length-1,halt=()=>{clearTimeout(timer);timer=0;button.textContent=scene()>=last?'↻ Again':'▶ Play the story'}
  const show=(i:number)=>{
    const c=cards[i].getBoundingClientRect(),top=wide()?Math.max(90,(innerHeight-c.height)/2):innerHeight-c.height-18
    scrollBy({top:c.top-top,behavior:reduce.matches?'instant':'smooth'})
    timer=window.setTimeout(()=>{if(i<last)show(i+1);else halt()},2600+cards[i].textContent!.length*42)
  }
  button.onclick=()=>{if(timer){halt();return}button.textContent='❚❚ Pause';show(scene()>=last?0:scene()===0?1:scene())}
  const touched=()=>{if(timer)halt()}
  addEventListener('wheel',touched,{passive:true});addEventListener('touchmove',touched,{passive:true});addEventListener('hashchange',touched)
  addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)&&e.target!==button)touched()})
  return follow
}
