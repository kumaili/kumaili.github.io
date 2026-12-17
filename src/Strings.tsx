import type {CSSProperties} from 'react'
import {tangle} from './board'
import {notes} from './leaves'
import Print from './Print'
// Without JavaScript the objects stay where this puts them
const links=notes.map((n,i)=>[i,notes.findIndex(x=>x.id===n.side)]),still=tangle(notes.length,links,1300,540)
export default function Strings(){
 return <section id="strings" className="strings">
 <nav><a href="#sky">↑ Cover</a><a href="#time">Timeline →</a><a href="#index">All notes →</a></nav>
 <div className="sHead"><h2>Strings<span>.</span></h2><p className="sHint">Pick an object to see where it leads</p><ul className="sKey"><li>Next</li><li>Tangent</li><li hidden>My trail</li></ul><button type="button" className="sAgain">↻ Again</button></div>
 <div className="sBoard"><canvas aria-hidden="true"/>
 {notes.map(({id,art,title},i)=><a key={id} href={'#'+id} aria-label={title} style={{'--x':still.loose[i][0]/13+'%','--y':still.loose[i][1]/5.4+'%'} as CSSProperties}><Print art={art} quiet/></a>)}
 <canvas className="sOver" aria-hidden="true"/></div>
 <div className="sCard"/>
 </section>
}
