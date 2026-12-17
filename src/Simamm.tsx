import data from './box.json'
import {faces,tone,type Panel} from './fold'
// The Simamm page: one invented order followed through the real app's own geometry (tools/make_box.py).
const {box,kinds}=data,n=(v:number)=>v.toLocaleString('en-GB')
const scenes:[string,string,string][]=[
 ['Step 1','Draw it flat',`Type the inside size and the app works out every panel and flap. Black lines are cut and blue lines are creased. Flat, this one is ${Math.round(box.w)} by ${Math.round(box.h)} mm.`],
 ['Step 2','Fold it up','It folds the drawing along its own creases. If two flaps run into each other, it shows up here and not on the factory floor.'],
 ['Step 3','Ten to a sheet',`It tries different ways of laying the shape on a sheet of board. The best it found on 28 by 40 inches is ten boxes. They cover ${Math.round(box.sheet.used*100)} percent of it.`],
 ['Step 4','A thousand to a carton',`The boxes travel flat. A packed carton weighs just under ${Math.ceil(box.carton.kg)} kilos, and 18 is the limit it’s set to.`],
 ['Step 5',`${n(box.load.cartons)} cartons to a container`,`That’s ${n(box.load.boxes)} burger boxes in one 40-foot container, cut from ${n(box.load.sheets)} sheets.`],
 ['Step 6','Then the price','Board, printing, die cutting, pasting, freight. Each rate has a source and a date. The rates belong to Simamm, so there are no real prices here.'],
]
export function Mini({panels,part=1,yaw=-.62,tip=.98}:{panels:Panel[],part?:number,yaw?:number,tip?:number}){
 const f=faces(panels,part,yaw,tip),flat=f.flatMap(v=>v.at),x=flat.map(v=>v[0]),y=flat.map(v=>v[1]),x0=Math.min(...x),y0=Math.min(...y),w=Math.max(...x)-x0,h=Math.max(...y)-y0,m=Math.max(w,h)*1.12
 return <svg viewBox={[x0+w/2-m/2,y0+h/2-m/2,m,m].map(v=>v.toFixed(1)).join(' ')} aria-hidden="true">{f.map(v=><polygon key={v.i} points={v.at.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')} fill={tone(v,panels[v.i].hole!=null)}/>)}</svg>
}
export default function Simamm(){
 return <>
 <section className="parcel" data-parcel>
  <div className="bench" hidden><canvas role="img" aria-label="An animated drawing of one box on its way from a flat sheet to a full container. The words beside it say what happens."/><button type="button" className="runner">▶ Play the story</button></div>
  <div className="steps">
   <article><h2>Burger boxes, 110 × 110 × 66 mm. One container. How much?</h2><p>That’s the kind of question a packaging factory gets. Simamm prints and makes boxes in Multan, and I built the app that answers it. This order is invented. The shapes and counts are what the app works out.</p></article>
   {scenes.map(([when,title,copy])=><article key={when}><small>{when}</small><h3>{title}</h3><p>{copy}</p></article>)}
  </div>
 </section>
 <section className="proof">
  <div><h2 className="big">10,193 out of 10,202</h2><p>The factory had years of old costings in Excel. I ran 10,202 of them through the app’s arithmetic, and 10,193 came out within half a percent. The nine orange dots are the ones that didn’t.</p><p className="soft">Where the orange dots sit is made up. This checks the sums, not today’s rates. I only used costings whose own sums had held up in an earlier check, and left out the other 3,341.</p></div>
  <canvas data-proof role="img" aria-label="10,202 dots, one for each old costing. Nine are orange."/>
 </section>
 <section className="kinds">
  <h2 className="big">Twelve of the 24 shapes it knows</h2>
  <ul>{kinds.map(k=><li key={k.t} data-kind={k.t}><Mini panels={k.panels as Panel[]}/><b>{k.name}</b><span>{Object.values(k.dims).join(' × ')} mm</span></li>)}</ul>
 </section>
 <section className="screens">
  <h2 className="big">The app itself</h2>
  <figure><picture><source media="(max-width: 700px)" srcSet="/previews/simamm-box-close.webp" width="1000" height="605"/><img src="/previews/simamm-box-1600.webp" srcSet="/previews/simamm-box-800.webp 800w, /previews/simamm-box-1600.webp 1600w" sizes="100vw" width="1600" height="800" loading="lazy" alt="The app showing a burger box: its size on the left, the flat drawing with cuts and creases in the middle, and the folded box in 3D on the right."/></picture><figcaption>Change a size and the drawing, the folded box and the sheet are worked out again. This is a test copy with no customers in it.</figcaption></figure>
 </section>
 </>
}
