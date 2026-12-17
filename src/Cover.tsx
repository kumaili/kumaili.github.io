import type {CSSProperties} from 'react'
import {person} from './content'
import {notes} from './leaves'
import {relics,sets,slim,wide} from './relics'
const burst='M'+Array.from({length:32},(_,i)=>{const a=i*Math.PI/16,r=i%2?96:139;return Math.round(r*Math.cos(a))+' '+Math.round(r*Math.sin(a))}).join('L')+'Z'
const title=(id:string)=>notes.find(n=>n.id===id)?.title??'Meanwhile. The timeline.'
// The threads on the cover are the Next and Tangent links between the stories. The microphone opens the timeline.
const near=(id:string)=>{const n=notes.findIndex(x=>x.id===id);return n<0?'dig price':notes[(n+1)%notes.length].id+' '+notes[n].side}
export default function Cover(){
 return <section className="lsky" id="sky">
<a className="leap" href="#index">Skip to all {notes.length} stories</a>
<header><a className="sig" href="#sky"><b>✳</b>{person.name}</a><span lang="ur" dir="rtl">{person.urdu}</span><nav aria-label="Portfolio"><a className="chron" href="#time">Timeline</a><a href="/work/">Work</a><a href="/research/">Research</a><a href="/about/">About</a><a href="/cv/">CV</a></nav></header>
<div className="cosmos">
<div className="sun"/><div className="ring"/><canvas className="web" aria-hidden="true"/>
<h1 aria-label="Ordered chaos"><svg viewBox="0 0 1000 600" aria-hidden="true" preserveAspectRatio="none">
<text className="ordered" x="0" y="268" textLength="1000" lengthAdjust="spacingAndGlyphs">ORDERED</text>
<text className="chaos" x="0" y="567" textLength="729" lengthAdjust="spacingAndGlyphs">CHAOS</text>
<g transform="translate(881 435)"><path className="burst" fill="#ff512a" d={burst}/><path d="M-91 0Q0 -111 91 0Q0 111 -91 0" stroke="currentColor" strokeWidth="8" fill="#fffdf4"/><g className="pupil"><circle r="38"/><circle cx="10" cy="-13" r="10" fill="white"/></g></g></svg></h1>
{relics.map(({art,id,outline},i)=>{
 const slot=sets[0].indexOf(i),w=wide[Math.max(0,slot)],s=slim[Math.max(0,slot)]
 return <div className="relic" key={art} data-near={near(id)} hidden={slot<0} style={{'--wx':w[0]+'%','--wy':w[1]+'%','--ww':w[2]+'%','--wr':w[3]+'deg','--sx':s[0]+'%','--sy':s[1]+'%','--sw':s[2]+'%','--sr':s[3]+'deg'} as CSSProperties}>
 <a href={'#'+id} draggable={false} aria-label={title(id)} style={{clipPath:`polygon(${outline})`}}><img src={`/${art}.webp`} width="362" height="362" alt="" draggable={false} loading={slot<0?'lazy':undefined}/></a></div>})}
<span className="pick">Pick an object to read its story</span>
</div>
<div className="opening"><p>I’m a scientist in Jena. I study life on leaves. For fun, I fix things I broke myself. <a href={'mailto:'+person.email}>Write to me</a></p>
<div className="ways"><a href="#index">All {notes.length} stories <b>↓</b></a><a href="#strings">Strings →</a><a href="#between">In between →</a><a href="#pairs">Two things →</a><a className="random" href="#dig">Surprise me ⤨</a></div></div>
<div className="dial" hidden><div className="sweep"><button type="button" className="toOrder">Order</button><input type="range" min="0" max="100" defaultValue="44" aria-label="From order to chaos"/><button type="button" className="toChaos">Chaos</button></div><output/>
<div className="knobs"><button type="button" className="deal">Change objects</button><button type="button" className="pause">Pause</button><button type="button" className="reset">Reset</button><button type="button" className="why">The maths</button></div></div>
<dialog className="maths" aria-labelledby="mathsTitle"><h2 id="mathsTitle">One ten-thousandth</h2>
<p>Two populations start at <b>0.4000</b> and <b>0.4001</b>. Each generation follows the same rule.</p>
<p><strong>Next = r × now × (1 − now)</strong></p>
<canvas width="900" height="260" role="img" aria-label="The two populations over 64 generations"/>
<p className="gap" aria-live="polite"/>
<p>On the cover, each object follows a different step of this sequence. The gap between the two populations is what bends the lettering.</p>
<form method="dialog"><button type="button" className="compare">Try chaos</button><button>Back to the cover</button></form></dialog>
</section>}
