import borders from './data/borders.json'

// Each map has steps. A shape, line or label lists what it looks like at every step.
// Shapes: whole | one | two | three | four (a colour) | hatch. Lines and dots: on | off. move: where a piece slides to.
type Shape={part:string,looks:string[],move?:[number,number][],name?:[string[],number,number]}
type Step=[when:string,title:string,copy:string]
type Chart={head:string,sub:string,label:string,steps:Step[],shapes:Shape[],lines?:Record<string,string[]>,rivers?:string[],crowd?:string[],dots:[string,number,number][]}
const none:[number,number]=[0,0]
export const charts:Record<string,Chart>={
 germany:{head:'Germany tore, and went back together.',sub:'Press a year, or let it run.',label:'Map of Germany. It is one country, then two from 1949 with Jena in the eastern one, then one again from 1990.',
  steps:[
   ['Before','One country','Before the war it was bigger than this. The outline is today’s, so that you can see what happens inside it.'],
   ['1949','Two countries','The Federal Republic is founded in May and the German Democratic Republic in October. Jena is in the second one. The hatched parts are Berlin, which is split as well, and the Saarland, which joins the west in 1957.'],
   ['1961','A wall','The line between them is about 1,400 kilometres long and has been closed since 1952. Berlin is still the way round it. In August 1961 that closes too.'],
   ['1990','One country','The Wall opens on 9 November 1989. By 3 October 1990 there’s one Germany again. I moved to Jena 27 years later.']],
  shapes:[
   {part:'west',looks:['whole','one','one','whole'],move:[none,[-9,2],[-15,3],none],name:[['','West','West',''],282,435]},
   {part:'saar',looks:['whole','hatch','one','whole'],move:[none,[-9,2],[-15,3],none]},
   {part:'east',looks:['whole','two','two','whole'],move:[none,[9,-2],[15,-3],none],name:[['','East','East',''],432,258]},
   {part:'berlin',looks:['whole','hatch','hatch','whole'],move:[none,[9,-2],[15,-3],none]}],
  lines:{border:['off','off','on','off']},dots:[['Jena',12,22],['Berlin',12,-10],['Bonn',12,6]]},
 pakistan:{head:'Pakistan came in two pieces.',sub:'The hatched part is Kashmir. It has its own map, in the next story.',label:'Map of South Asia. British India, then India with Pakistan on both sides of it from 1947, then India, Pakistan and Bangladesh from 1971.',
  steps:[
   ['Before','British India','Run from Delhi, directly or through hundreds of princes. The outlines are today’s.'],
   ['1947','Two countries, three pieces','Pakistan on 14 August, India on 15 August. Pakistan has a western half and an eastern half, with about 1,600 kilometres of India in between.'],
   ['1971','Three countries','East Pakistan declares independence on 26 March. The war ends on 16 December. The eastern half is Bangladesh now.']],
  shapes:[
   {part:'india',looks:['whole','one','one'],name:[['','India','India'],318,290]},
   {part:'pakistan',looks:['whole','three','three'],move:[none,[-12,-2],[-12,-2]],name:[['','Pakistan','Pakistan'],92,240]},
   {part:'bangladesh',looks:['whole','three','four'],move:[none,[9,7],[9,7]],name:[['','Pakistan','Bangladesh'],520,345]},
   {part:'kashmir',looks:['whole','hatch','hatch']}],
  dots:[['Multan',12,18],['Delhi',12,6],['Dhaka',12,-12]]},
 punjab:{head:'Five weeks to cut Punjab.',sub:'The two Punjabs, with Haryana, in today’s outlines.',label:'Map of Punjab. It is whole in July 1947. A line appears on 17 August 1947 between Lahore and Amritsar, people cross it both ways, and the rivers run across it.',
  steps:[
   ['8 July 1947','One Punjab','Cyril Radcliffe lands in India. He has never been there before. He has about five weeks to divide Punjab and Bengal.'],
   ['15 August','Nobody’s been told','Both countries are independent now. The line is finished. It hasn’t been published.'],
   ['17 August','The line','Two days late, there it is. Lahore is in Pakistan and Amritsar is in India. They’re about fifty kilometres apart.'],
   ['After','People cross it','Across the subcontinent 12 to 20 million people are uprooted, and between 200,000 and 2 million are killed. My grandfather was one of the people who crossed.'],
   ['The rivers','So does the water','A treaty in 1960 gave three rivers to India and three to Pakistan. India suspended it in 2025. The rivers go where they went before.']],
  shapes:[
   {part:'west',looks:['whole','whole','three','three','three'],move:[none,none,[-10,2],[-10,2],none],name:[['','','Pakistan','Pakistan','Pakistan'],165,395]},
   {part:'east',looks:['whole','whole','one','one','one'],move:[none,none,[10,-2],[10,-2],none],name:[['','','India','India','India'],500,330]}],
  lines:{line:['off','off','on','on','on']},rivers:['off','off','off','off','on'],crowd:['off','off','off','on','off'],
  dots:[['Lahore',-12,-12],['Amritsar',12,-10],['Multan',12,18]]},
 kashmir:{head:'Who holds what.',sub:'Who holds which part today. Not who ought to.',label:'Map of the former kingdom of Jammu and Kashmir. One piece in 1947. A ceasefire line splits it between Pakistan and India in 1949. China holds a third part after 1962. The line is renamed the Line of Control in 1972.',
  steps:[
   ['1947','One kingdom','At Partition the ruler of Jammu and Kashmir has to choose a country. He waits. In October, with fighting already under way, he signs for India.'],
   ['1949','A ceasefire','The fighting stops on 1 January. By July there’s a line on the map. The United Nations has already called for a vote. Nobody has agreed a border for the hatched part.'],
   ['1963','A third piece','China holds Aksai Chin after its war with India in 1962. The year after, Pakistan and China agree a border that leaves a valley in the north on China’s side.'],
   ['1972','A new name','India and Pakistan agree to call it the Line of Control. It’s roughly the old ceasefire line. There still hasn’t been a vote.']],
  shapes:[
   {part:'china',looks:['whole','hatch','two','two'],move:[none,[7,4],[17,-3],[17,-3]],name:[['','','China','China'],535,200]},
   {part:'valley',looks:['whole','three','two','two'],move:[none,[-8,-6],[17,-3],[17,-3]]},
   {part:'pakistan',looks:['whole','three','three','three'],move:[none,[-8,-6],[-8,-6],[-8,-6]],name:[['','Pakistan','Pakistan','Pakistan'],195,140]},
   {part:'india',looks:['whole','one','one','one'],move:[none,[7,4],[7,4],[7,4]],name:[['','India','India','India'],375,385]}],
  lines:{line:['off','on','on','on']},dots:[['Srinagar',12,20],['Shimshal',12,-8],['Leh',12,20]]},
}
// People walking over the line, both ways. Drawn marks, not data.
const walkers=Array.from({length:18},(_,i)=>({y:150+i*37%190,x:i*53%70,east:i%2===0,wait:i*31%24/10}))
export default function Borders({of}:{of:string[]}){
 return <>{of.map(id=>{
  const c=charts[id],m=borders[id as keyof typeof borders] as {width:number,height:number,land:string,parts:Record<string,string>,lines:Record<string,string>,rivers:Record<string,string>,dots:Record<string,number[]>},end=c.steps.length-1
  const at=(looks:string[])=>({'data-looks':looks.join(' '),'data-now':looks[end]})
  const slide=(move?:[number,number][])=>move&&{'data-move':move.map(p=>p.join()).join(' '),style:{transform:`translate(${move[end][0]}px,${move[end][1]}px)`}}
  return <section className="torn" key={id} data-map={id} aria-label={c.head}>
   <div className="tornHead"><h3>{c.head}</h3><p>{c.sub}</p></div>
   <div className="tornBody">
    <svg viewBox={`0 0 ${m.width} ${m.height}`} role="img" aria-label={c.label}>
     <defs><pattern id={'hatch-'+id} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#f9f5e8"/><rect width="4" height="10" fill="#12110f"/></pattern></defs>
     <path className="around" d={m.land}/>
     {c.shapes.map(s=><g key={s.part} className="scrap" {...slide(s.move)}><path d={m.parts[s.part]} className="paper" {...at(s.looks)} style={{'--hatch':`url(#hatch-${id})`} as React.CSSProperties}/></g>)}
     {c.rivers&&<g className="streamsOf" {...at(c.rivers)}>{Object.entries(m.rivers).map(([n,d])=><path key={n} d={d} pathLength="1"/>)}</g>}
     {c.lines&&Object.entries(c.lines).map(([n,looks])=><g key={n} className="seam" {...at(looks)}><path d={m.lines[n]} pathLength="1"/></g>)}
     {c.crowd&&<g className="crowd" {...at(c.crowd)}>{walkers.map((w,i)=><circle key={i} r="5" cx={m.dots.Lahore[0]-45+w.x+(w.east?0:60)} cy={w.y} className={w.east?'eastward':'westward'} style={{animationDelay:`-${w.wait}s`}}/>)}</g>}
     {c.dots.map(([n,dx,dy])=>{const [x,y]=m.dots[n];return <g key={n} className="town" transform={`translate(${x} ${y})`}><circle r="6"/><text x={dx} y={dy} textAnchor={dx<0?'end':'start'}>{n}</text></g>})}
     {c.shapes.map(s=>s.name&&<g key={s.part} className="owner">{[...new Set(s.name[0])].filter(Boolean).map(n=><text key={n} x={s.name![1]} y={s.name![2]} {...at(s.name![0].map(x=>x===n?'on':'off'))}>{n}</text>)}</g>)}
    </svg>
    <div className="tornSide">
     <div className="eras" hidden><button type="button" className="run" aria-label={'Play: '+c.head}>▶ Play</button>{c.steps.map(([when])=><button type="button" key={when} data-step>{when}</button>)}</div>
     <ol>{c.steps.map(([when,title,copy])=><li key={when}><b>{when}</b><h4>{title}</h4><p>{copy}</p></li>)}</ol>
    </div>
   </div>
  </section>})}
  <p className="credits">Map shapes from <a href="https://www.naturalearthdata.com/">Natural Earth</a>, public domain, simplified. Dates and numbers from Wikipedia: {(of.includes('kashmir')?[['Kashmir conflict','Kashmir_conflict'],['Karachi Agreement','Karachi_Agreement'],['Sino-Pakistan Agreement','Sino-Pakistan_Agreement'],['Line of Control','Line_of_Control']]:[['Inner German border','Inner_German_border'],['Saarland','Saarland'],['Berlin Wall','Berlin_Wall'],['Partition of India','Partition_of_India'],['Radcliffe Line','Radcliffe_Line'],['Bangladesh Liberation War','Bangladesh_Liberation_War'],['Indus Waters Treaty','Indus_Waters_Treaty']]).map(([n,u],i)=><span key={u}>{i>0&&', '}<a href={'https://en.wikipedia.org/wiki/'+u}>{n}</a></span>)}.</p>
 </>
}
