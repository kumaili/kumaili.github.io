import { notes } from './leaves'
import Print from './Print'

export const pairs=[
 ['dig','words','Who hid it?','Me. Both times.','I buried a dinosaur and forgot about it. Years later I wrote down a thought and had to go looking for it in my own notes. Somewhere in Multan and somewhere on my laptop, I’m still conducting excavations.'],
 ['library','shade','Where can you sit all day without buying anything?','A library. Then I run out.','You get a chair, and nobody comes over with a menu. I’d like Multan to have a second place like that, with a tree instead of a ceiling.'],
 ['leaf','home','Who spent the winter here?','I can vouch for myself.','Find me in Jena in November and again in March. Have you proved I was here in January? Good. Now imagine asking the same question about a bacterium.'],
 ['pinwheel','price','What’s missing from both pieces of paper?','The person who made an exception.','A full mark looks the same whether I earned every point or a teacher quietly corrected one. An old invoice can tell me a customer paid less. I still have to ask somebody why.'],
 ['sinai','train','How late can I leave?','The sunrise has a stricter timetable.','Miss the 07:13 and you can argue for a more frequent train. Miss the sunrise on Mount Sinai and you have twenty-four hours to reconsider your choice of footwear.'],
 ['venus','dreams','Where do the pictures go?','Apparently they work nights.','I can describe the desert in enough detail for somebody else to picture it. I can’t do that last bit myself. And then I go to sleep and the whole department comes online.'],
 ['sample','water','What if there’s only one?','Then it’s everybody’s problem.','We know of one planet with anything living on it. Most of Pakistan lives off one set of rivers. I’d look after both as if there weren’t a spare.'],
 ['raven','future','What would survive a thousand years?','Possibly the ring.','Imagine an archaeologist in 3026 finding a raven engraved on a ring. They might work out the alloy, the date and the species. How on earth would they work out that I was thinking about grief?'],
 ['hawkmoth','lahore','How many insects does it take to make a biologist?','Two, in my case.','A fruit fly in Lahore, for one gene. A hawkmoth in Jena, for one decision. I’ve been very well looked after by animals that would fit in a matchbox. The moth would need a bigger matchbox.'],
 ['skull','habitable','How do you study something you can’t open?','Shine a light and read what comes back.','X-rays go through a skull and arrive on the other side changed. Starlight goes past a planet and does the same. Nobody has to break anything.'],
 ['worlds','thesis','How long does a change have to last before it counts?','Ask the ones living through it.','One border lasted forty years and went. The other is still there. For a population one bad spring can be plenty.'],
 ['basant','nile','Who called it progress?','Everybody, at the time.','Egypt got water all year and lost the mud. Lahore got roads and houses and lost the sky. Both got what they’d asked for. The bill came later.'],
 ['genome','kashmir','Who gets to say where you’re from?','The people who live there.','My file says I’m from somewhere near Lahore. I say Multan, and I’m the one who grew up there. Kashmir hasn’t been asked yet.'],
]
export default function TwoThings(){
 return <section className="pairs" id="pairs">
  <nav><a href="#sky">↑ Cover</a><a href="#index">All notes →</a></nav>
  <div className="pairHead"><h2>Two things<span>.</span></h2><p>What do they have in common? <br/>Take a guess. I’ll go second.</p></div>
  {pairs.map(([left,right,q,a,body],i)=><div key={left} className="duo" data-group={i%4}>
    <div className="twins">{[left,right].map(id=>{
      const note=notes.find(n=>n.id===id)!
      return <a key={id} href={'#'+id}><div className="print"><Print art={note.art}/></div><strong>{note.title} →</strong></a>
    })}</div>
    <div className="guess"><small>Pair {String(i+1).padStart(2,'0')} / {pairs.length}</small><h3>{q}</h3>
    <details><summary>My answer</summary><h4>{a}</h4><p>{body}</p></details></div>
  </div>)}
  <div className="deals"><button type="button" className="last">← Previous</button><button type="button" className="nextPair">Another pair →</button></div>
 </section>
}
