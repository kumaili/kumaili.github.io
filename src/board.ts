// The board with all the stories on it, tied together the way the links at the foot of each story tie them.
import {GOLD,PAPER,STRING,clamp,ease,mix,rand,thread} from './paper'
import {read} from './trail'
type Spot=[number,number]
/** Where everything lies, in order and then pulled about by the tangents. Links are pairs of places in the list. */
export function tangle(n:number,links:number[][],W:number,H:number){
  const size=Math.min(150,Math.sqrt(W*H/n)*.68),cols=Math.max(1,Math.round(Math.sqrt(n*W/H))),rows=Math.ceil(n/cols),edge=size*.56+12
  const tidy:Spot[]=Array.from({length:n},(_,i)=>{const r=Math.floor(i/cols),c=i%cols;return [(W*((r%2?cols-1-c:c)+.5))/cols,(H*(r+.5))/rows]})
  const loose=tidy.map(([x,y],i):Spot=>[x+(rand(i+2)-.5)*size*1.6,y+(rand(i+40)-.5)*size*1.6])
  for(let pass=0;pass<420;pass++){
    // Once the strings have pulled, spread the tangle over the whole board
    if(pass===300)for(const k of [0,1]){const all=loose.map(p=>p[k]),lo=Math.min(...all),hi=Math.max(...all),full=(k?H:W)-edge*2,rank=all.slice().sort((a,b)=>a-b);for(const p of loose)p[k]=edge+mix((p[k]-lo)/(hi-lo||1),rank.indexOf(p[k])/(n-1),.6)*full}
    for(const [a,b] of links){const p=loose[a],q=loose[b],dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)||1,f=pass<300?(d-size*1.7)/d*.006:0;p[0]+=dx*f;p[1]+=dy*f;q[0]-=dx*f;q[1]-=dy*f}
    for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const p=loose[a],q=loose[b],dx=q[0]-p[0]||.1,dy=q[1]-p[1]||.1,d=Math.hypot(dx,dy),least=size*1.13;if(d<least){const f=(least-d)/d*.5;p[0]-=dx*f;p[1]-=dy*f;q[0]+=dx*f;q[1]+=dy*f}}
    for(const p of loose){p[0]=clamp(p[0],edge,W-edge);p[1]=clamp(p[1],edge,H-edge)}
  }
  return {size,tidy,loose}
}
const STEP=130,DRAWN=1500
export function mountBoard(root:HTMLElement,reduce:MediaQueryList){
  const page=root.querySelector<HTMLElement>('#strings')!,board=page.querySelector<HTMLElement>('.sBoard')!,card=page.querySelector<HTMLElement>('.sCard')!,again=page.querySelector<HTMLButtonElement>('.sAgain')!
  const items=Array.from(board.querySelectorAll<HTMLAnchorElement>('a')),ids=items.map(a=>a.hash.slice(1))
  const [under,over]=Array.from(board.querySelectorAll('canvas'),c=>c.getContext('2d')!)
  // The links are read from the foot of each story, so the board can't disagree with them
  const ends=ids.map(id=>Array.from(root.querySelectorAll<HTMLAnchorElement>(`#${id} footer a`)))
  const next=ends.map(([a],i)=>[i,ids.indexOf(a.hash.slice(1))]),side=ends.map(([,a],i)=>[i,ids.indexOf(a.hash.slice(1))])
  const END=DRAWN+side.length*STEP+900
  let W=0,H=0,size=0,tidy:Spot[]=[],loose:Spot[]=[],t=reduce.matches?END:0,last=0,id=0,hot=-1,picked=0
  const wake=()=>{if(!id&&W)id=requestAnimationFrame(draw)}
  function measure(){
    W=board.clientWidth;H=board.clientHeight;if(!W)return
    const d=Math.min(devicePixelRatio||1,2)
    for(const g of [under,over]){g.canvas.width=W*d;g.canvas.height=H*d;g.setTransform(d,0,0,d,0,0)}
    ;({size,tidy,loose}=tangle(ids.length,side,W,H));board.classList.add('tied');for(const a of items)a.style.width=size+'px'
    wake()
  }
  function draw(now:number){
    id=0;if(!page.offsetWidth){last=0;return}
    if(t<END)t=Math.min(END,t+(last?Math.min(60,now-last):0));last=now
    const pull=ease(clamp((t-DRAWN)/(END-DRAWN))),at=tidy.map((p,i):Spot=>[mix(p[0],loose[i][0],pull),mix(p[1],loose[i][1],pull)])
    items.forEach((a,i)=>a.style.transform=`translate(${at[i][0]}px,${at[i][1]}px) translate(-50%,-50%) rotate(${(rand(i+7)-.5)*26*pull}deg)`)
    under.clearRect(0,0,W,H);over.clearRect(0,0,W,H)
    const wide=Math.max(2,size*.026),mine=read().slice(-6).map(s=>ids.indexOf(s)).filter(i=>i>=0)
    under.globalAlpha=hot<0?1:.22
    next.forEach(([a,b],i)=>thread(under,at[a],at[b],clamp((t/DRAWN)*next.length-i),wide,PAPER))
    side.forEach(([a,b],i)=>thread(under,at[a],at[b],ease(clamp((t-DRAWN-i*STEP)/480)),wide,STRING,(i%2?1:-1)*size*.16))
    if(t>=END)mine.slice(1).forEach((b,i)=>thread(under,at[mine[i]],at[b],1,wide*1.5,GOLD,size*.1))
    const lit=hot<0?0:ease(clamp((now-picked)/380)),sway=reduce.matches?0:Math.sin((now-picked)/260)*size*.09*Math.max(0,1-(now-picked)/2600)
    if(hot>=0)for(const [links,colour,off] of [[next,PAPER,0],[side,STRING,size*.16]] as [number[][],string,number][])for(const [a,b] of links)if(a===hot||b===hot)thread(over,at[a],at[b],a===hot?lit:1,wide*(a===hot?1.9:1.1),colour,off*(a%2?1:-1)+sway)
    if(t<END||hot>=0&&!reduce.matches&&now-picked<2700)wake();else last=0
  }
  function pick(i:number){
    if(i===hot)return
    hot=i;picked=performance.now()
    items.forEach((a,k)=>{a.classList.toggle('on',k===i);a.classList.toggle('far',i>=0&&k!==i&&![...next,...side].some(([x,y])=>x===i&&y===k||y===i&&x===k))})
    if(i<0)card.replaceChildren()
    else{
      const title=document.createElement('a');title.href='#'+ids[i];title.textContent=root.querySelector('#'+ids[i])!.getAttribute('aria-label')
      card.replaceChildren(title,...ends[i].map((a,k)=>{const p=document.createElement('p'),s=document.createElement('small'),to=document.createElement('a');s.textContent=k?'Tangent':'Next';to.href=a.hash;to.textContent=a.textContent;p.append(s,to);return p}))
    }
    wake()
  }
  let touch=false
  items.forEach((a,i)=>{
    a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')pick(i)})
    a.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse'})
    a.addEventListener('focus',()=>{if(!touch)pick(i)})
    // On a touch screen the first tap shows the strings and the second one follows
    a.addEventListener('click',e=>{if(touch&&hot!==i){e.preventDefault();e.stopPropagation();pick(i)}touch=false})
  })
  again.onclick=()=>{pick(-1);t=0;last=0;wake()};again.hidden=reduce.matches
  reduce.addEventListener('change',()=>{t=END;again.hidden=reduce.matches;wake()})
  new ResizeObserver(measure).observe(board)
  return {pick:(story:string)=>{t=END;pick(ids.indexOf(story))},clear:()=>{items.forEach((a,i)=>a.classList.toggle('opened',read().includes(ids[i])));page.querySelector<HTMLElement>('.sKey li:last-child')!.hidden=read().length<2;wake()}}
}
