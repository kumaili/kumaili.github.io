// Plays one short collage on a canvas: once when it comes into view, then it stops. small.ts has the ones beside the stories, lab.ts the ones on the Research page.
import {BLUE,GOLD,clamp,ease,mix,paper,type Tools} from './paper'
export type Sheet=Tools&{
  g:CanvasRenderingContext2D,t:number,still:boolean,time:number
  /** The size of the sheet everything is placed on, whatever its size on the page. */
  w:number,h:number
  /** 0 to 1, starting at ms. */
  late:(ms:number,long?:number)=>number
  /** The yellow, orange, green or lilac of this story's thread. */
  tone:string
  circle:(x:number,y:number,r:number,colour?:string)=>void
  /** Draws with everything at this opacity. */
  at:(alpha:number,draw:()=>void)=>void
}
export type Scene={art:string[],ms:number,draw:(p:Sheet)=>void
  /** The colour of the sheet, or 'none' for a cutout lying straight on the page. */
  paper?:string
  /** The sheet for a frame this wide and tall. */
  size?:(wide:number,tall:number)=>[number,number]}
export const line=({g}:Sheet,points:number[][],colour:string,wide:number,dash:number[]=[])=>{g.save();g.lineCap=g.lineJoin='round';g.setLineDash(dash);g.strokeStyle=colour;g.lineWidth=wide;g.beginPath();points.forEach(([a,b])=>g.lineTo(a,b));g.stroke();g.restore()}
/** The first part of a line, as far as u. */
export const part=(points:number[][],u:number)=>{const m=clamp(u)*(points.length-1),k=Math.floor(m),out=points.slice(0,k+1);if(k<points.length-1)out.push([mix(points[k][0],points[k+1][0],m-k),mix(points[k][1],points[k+1][1],m-k)]);return out}
/** A value that goes from stop to stop: [ms, value]. */
export const along=(t:number,stops:[number,number][])=>{let i=0;while(i<stops.length-1&&t>=stops[i+1][0])i++;const [a,v]=stops[i],[b,u]=stops[Math.min(i+1,stops.length-1)];return b>a?mix(v,u,ease(clamp((t-a)/(b-a)))):v}

type Look={
  size?:Scene['size']
  /** Cutouts stay grey until somebody points at them. */
  grey?:boolean
  /** Class names for the button, and for the frame once it can play. */
  button?:string,alive?:string
}
export function play(figure:HTMLElement,frame:HTMLElement,scene:Scene,reduce:MediaQueryList,{size=scene.size??(()=>[500,400]),grey=true,button:name='again',alive='alive'}:Look={}){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')!,button=document.createElement('button')
  canvas.setAttribute('aria-hidden','true');button.type='button';button.className=name
  frame.append(canvas);frame.after(button)
  const tone=getComputedStyle(figure).getPropertyValue('--tone').trim()||GOLD,hover=matchMedia('(hover: none)')
  let t=0,last=0,id=0,seen=false,paused=false
  const draw=()=>{if(!id)id=requestAnimationFrame(tick)},colour=()=>!grey||hover.matches||figure.matches(':hover,:focus-within')
  const desk=paper(g,scene.art,draw,()=>!colour())
  const running=()=>seen&&!paused&&!reduce.matches&&!document.hidden&&t<scene.ms&&desk.ready()
  const tick=(now:number)=>{
    id=0;if(!desk.ready())return
    // The still picture stays until every cutout is here, and for good if one is missing
    frame.classList.add(alive);const go=running();if(go&&last&&now-last<38){draw();return}
    if(go)t=Math.min(scene.ms,t+(last?Math.min(90,now-last):0));last=go?now:0
    const b=frame.getBoundingClientRect(),wide=frame.clientWidth;if(!b.width)return
    const [w,h]=size(wide,frame.clientHeight),k=wide/w*Math.min(devicePixelRatio||1,2),cw=Math.round(w*k),ch=Math.round(h*k);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    const still=reduce.matches,at=still?scene.ms:t;g.setTransform(k,0,0,k,0,0);g.globalAlpha=1
    const tools=desk.tools({w,h,at:at+1,t:at,still,wide:false,z:24,key:''})
    const sheet:Sheet={...tools,g,w,h,t:at,still,time:at,tone,late:(ms,long=600)=>ease(clamp((at-ms)/long)),
      circle(x,y,r,c=tone){g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,7);g.fill()},
      at(a,f){if(a<.01)return;const had=g.globalAlpha;g.globalAlpha=had*clamp(a);f();g.globalAlpha=had}}
    if(scene.paper==='none'){g.clearRect(0,0,w,h);scene.draw(sheet)}else{tools.dots(scene.paper??BLUE);scene.draw(sheet);desk.finish({w,h,at,still},false)}
    label();if(running())draw()
  }
  const about=figure.closest('figure')?.querySelector('figcaption b')?.textContent??''
  const label=()=>{const s=t>=scene.ms?'↻ Again':paused?'▶ Play':'❚❚ Pause';if(button.textContent!==s){button.textContent=s;button.setAttribute('aria-label',(s.split(' ')[1]+' '+about).trim())}button.hidden=reduce.matches||!desk.ready()}
  const press=()=>{if(reduce.matches)return;if(t>=scene.ms){t=0;paused=false}else paused=!paused;draw();label()}
  button.onclick=press;frame.onclick=press
  for(const e of ['pointerenter','pointerleave','focusin','focusout'])figure.addEventListener(e,draw)
  reduce.addEventListener('change',draw);document.addEventListener('visibilitychange',draw)
  new ResizeObserver(draw).observe(frame)
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;draw()},{threshold:.45}).observe(frame)
  void document.fonts.load('40px Anton').then(draw)
  label()
}
