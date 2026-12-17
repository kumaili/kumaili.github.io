import TwoThings,{pairs} from './TwoThings'
import Meanwhile,{stops} from './Meanwhile'
import Between,{spots} from './Between'
import Origin from './Origin'
import Quotes from './Quotes'
import Tale,{Above,tales} from './Tales'
import Borders from './Borders'
import Cover from './Cover'
import Bar from './Bar'
import Credits from './Credits'
import {notes,threads,margins} from './leaves'
import Print from './Print'
import Strings from './Strings'
import Snap,{type SnapName} from './Snap'
const seen:Record<string,SnapName>={library:'dot',hawkmoth:'moths',leaf:'rosette',sinai:'eclipse',raven:'crow'}
// A second picture beside the deeper part of a story
const props:Record<string,string>={library:'clips/chair',hawkmoth:'relics/datura',sinai:'relics/frozen',pinwheel:'relics/textbooks',worlds:'relics/stone',basant:'relics/string-ball',nile:'relics/nilometer'}
/** Three stories laid out their own way: the sky over the words, the words between two places, and a picture with no card round it. */
const lay:Record<string,string>={venus:'laySky',worlds:'layStrip',pinwheel:'layLoose'}
const picture=(id:string)=>notes.find(n=>n.id===id)!.art
/** The other places a story turns up. look-controls.ts opens the right stop, place or pair. */
const also=(id:string)=>[
 ...stops.flatMap((s,i)=>s[4]===id?[['time',i,'Timeline',s[0]]]:[]),
 ...spots.flatMap((s,i)=>s.note===id?[['between',i,'In between',s.name]]:[]),
 ...pairs.flatMap((p,i)=>p[0]===id||p[1]===id?[['pairs',i,'Two things',p[2]]]:[]),
] as [string,number,string,string][]
export default function Look(){
return <main className="look" id="main">
<Cover/>
<Bar at="/#index"/>
<section id="index" className="noteWall" aria-label="All notes">
<nav><a href="#sky">↑ Back to cover</a><a href="#time">Timeline →</a><a href="#strings">Strings →</a><a href="#between">In between →</a><a href="#pairs">Two things →</a><a href="#origin">Where from? →</a></nav>
<div className="choices" aria-label="Filter by thread">{['Everything',...threads].map((name,k)=><button type="button" key={name} data-filter={k-1} aria-pressed={k===0}>{name}</button>)}<output className="tally"/></div>
<ol>{notes.map(({id,art,title,thread})=><li key={id} data-group={thread}><a href={'#'+id}><div className="print"><Print art={art}/></div><strong>{title}</strong></a></li>)}</ol>
</section>
{notes.map(({id,thread,title,art,caption,text,more,facts,next,side,jump,url,action},i)=><article className="lbook" key={id} id={id} aria-label={title} data-group={thread}>
<nav><a href="#sky">↑ Cover</a><a href="#index" data-thread={thread}><span>{threads[thread]} · </span>{i+1} / {notes.length}</a><a href="#index">☷ All notes</a></nav>
<a className="detour" hidden/>
{tales[id]&&id!=='shade'?<Tale id={id} title={title}/>:<div className={'spread '+(lay[id]??'')}><div>{lay[id]?<><div className="layTop"><small>{threads[thread]}</small><h2>{title}</h2></div><div className="layWords">{text.split('\n').map((p,j)=><p key={j}>{p}</p>)}</div></>:<><small>{threads[thread]}</small><h2>{title}</h2>
{text.split('\n').map((p,j)=><p key={j}>{p}</p>)}</>}
<aside className="aside"><b>{margins[id][0]}</b><p>{margins[id][1]}</p></aside>
{url&&<a href={url+'?from='+id} className="lmore">{action} →</a>}{id==='home'&&<a href="#origin" className="lmore">Sit down →</a>}{id==='genome'&&<a href="#origin" className="lmore">Watch the story →</a>}</div>
<div className="looks"><figure><div className="print"><Print art={art}/></div><figcaption>{caption}</figcaption></figure>{seen[id]&&<Snap name={seen[id]}/>}</div></div>}
<div className="further"><div><h3>{more[0]}</h3>{props[id]&&<div className="prop"><Print art={props[id]}/></div>}{tales[id]&&id!=='shade'&&<aside className="aside"><b>{margins[id][0]}</b><p>{margins[id][1]}</p></aside>}</div><div>{more.slice(1).map(p=><p key={p}>{p}</p>)}</div></div>
{id==='basant'&&<Above/>}{id==='shade'&&<Tale id="shade" title="Eight degrees" second/>}
{facts.length>0&&<section className="ledger"><h3>For the record</h3><ul>{facts.map(([fact,source,link])=><li key={fact}><p>{fact}</p>{link?<a href={link}>{source} ↗</a>:<small>{source}</small>}</li>)}</ul>{(id==='worlds'||id==='kashmir'||id==='shade'||id==='basant'||id==='nile')&&<Credits of={id}/>}</section>}
{id==='price'&&<Quotes/>}{id==='worlds'&&<Borders of={['germany','pakistan','punjab']}/>}{id==='kashmir'&&<Borders of={['kashmir']}/>}
<ul className="also" aria-label="Also in">{also(id).map(([page,n,place,what])=><li key={page+n}><a href={'#'+page} data-open={n}><small>{place}</small>{what}</a></li>)}<li><a href="#strings" data-open={id}><small>Strings</small>{title}</a></li></ul>
<footer><div><small>Next</small><a href={'#'+notes[(i+1)%notes.length].id}>{next} →</a><Print art={notes[(i+1)%notes.length].art} quiet/></div><div><small>Tangent</small><a href={'#'+side}>{jump} →</a><Print art={picture(side)} quiet/></div></footer>
</article>)}<Strings/><Meanwhile/><Between/><TwoThings/><Origin/></main>}
