import {notes} from './leaves'
import Print from './Print'

// Each memory names the association that leads to the following stop in the second route.
const stops=[
 ['First word','Multan','Look up.','My mother would point out the moon while she fed me. Apparently I took an interest in astronomy before I took an interest in conversation.','dreams','Wait for the moon to set','clips/moon'],
 ['Childhood','Multan','A short career in archaeology.','I supplied the specimens, buried them and lost the site records. The excavation was a tremendous success.','dig','Look inside somebody else’s find'],
 ['Grade 7','Pakistan','One small mistake.','A geography teacher corrected it and let me keep the marks. I wonder if he remembers. I went on thinking about geography.','pinwheel','Switch sides of the classroom'],
 ['2012','Lahore','Two departments.','I went to LUMS to study biology. I also did a minor in political science. Imagine trying to decide what to do about a polluted river with only one of those departments in the room.','lahore','See what the sky was missing'],
 ['2013','Egypt','Six months, one sky.','I went to Cairo to work on HIV awareness. I stayed for six months. Somewhere in the middle I found out what the sky looks like when the moon gets out of the way.','venus','Turn the music up'],
 ['Also 2013','Cairo · On the Nile','Pick the loudest boat.','We went out on one of the music boats in Cairo. There was a Nile cruise as well.','nile','Take the flip-flops somewhere colder'],
 ['2015','Lahore · As I remember it','Any habitable planets?','I had a biology seminar to give and the freedom to choose the subject. So we left the planet for a bit.','habitable','Come back down to a pavement'],
 ['2016','Shimshal · Karakoram','The wrong shoes for a glacier.','I graduated, twisted my ankle and went on a glacier trek. In flip-flops, again.','sinai','Cross the mountains to the south','relics/frozen'],
 ['2016–17','University College Lahore','Stand up and say it.','I taught Introduction to Communication: academic writing, public speaking, how to build an argument and who you’re building it for. I also organised debate competitions between colleges.','lahore','Now try it on a six-year-old'],
 ['Also 2016–17','Multan · Pixel Publications','Explain it to a six-year-old.','I edited science textbooks for grades one to three. I still like the problem of deciding how much of a complicated thing you can leave out before you’ve changed the answer.','pinwheel','Try simplifying a factory','relics/textbooks'],
 ['2017','Jena','An address of my own.','I moved to Germany for a master’s in evolution, ecology and systematics. Working shifts at a parcel depot, I spent a fair amount of that degree in the company of other people’s addresses.','home','Move the station closer to home','relics/jena'],
 ['2017–18','Jena · Max Planck Institute for the Science of Human History','A stack of slices.','I helped to scan skulls and bones with a micro-CT scanner, then put them back together on a screen.','skull','Give the archaeologist a thousand years'],
 ['2018–20','Jena · Max Planck Institute for Chemical Ecology','Ask the moth.','I was a research assistant in behavioural ecology. The experiments asked a hawkmoth which plant she’d like to lay her eggs on. She had opinions, and it took a paper to explain them.','hawkmoth','Back to the two departments'],
 ['2020','Jena · Max Planck Institute for Biogeochemistry','One odd year.','I finished a master’s thesis about what short swings in climate do to a population. An average can hide a very bad spring.','thesis','Another plant, other guests'],
 ['2021–26','Jena · Doctoral research','Winter, on a leaf.','A few centimetres of pavement had enough going on to occupy me for years. I wanted to know which microbes a plant could hang on to through winter.','leaf','Ask what one odd year does'],
 ['2023','Jena · About Kashmir','Off topic.','The doctorate was about leaves. The essay was about Kashmir, and who gets to draw a line through it.','kashmir','Look for somewhere without borders yet'],
 ['February 2026','Lahore · In my absence','Three days of kites.','Basant was legal in Lahore again, from a Friday to a Sunday. It had been banned the whole time I lived there.','basant','Follow the water to the Saale'],
 ['2026','Jena ↔ Pakistan','Two kinds of paper.','I submitted my thesis. I also built a quoting tool for a packaging manufacturer. In one project I had to explain where the uncertainty came from. In the other I had to put a price on a box.','price','Go all the way back to word one'],
 ['2050','Imagined · Thuringia','A train I made up.','In my version of 2050, Erfurt, Weimar and Jena share a morning rush hour. My first question for the transport planners is how late I can get out of bed.','train','Dig under a different city'],
 ['3026','A thought experiment','A few weeks, please.','I’d like to wake up long enough to find out what we learned. I have a question for whoever is there, and I think a geography teacher is partly responsible for it.','future','Meet the geography teacher']
]
export default function Meanwhile(){
 return <section id="time" className="times">
 <nav><a href="#sky">↑ Cover</a><a href="#between">In between ↗</a><a href="#index">All notes ↗</a></nav>
 <div className="tHead"><h2>Meanwhile<span>.</span></h2>
 <div className="tSwitch" role="group" aria-label="Timeline order"><button aria-pressed="true">By year</button><button aria-pressed="false">By association</button></div></div>
 <div className="tRail" aria-label="Jump to a stop">{stops.map(([date],i)=><button key={i} data-stop={i}>{date}</button>)}</div>
 <div className="tBody" aria-live="polite">{stops.map(([date,place,title,copy,id,,art],i)=>{
 const note=notes.find(n=>n.id===id)!
 return <div key={i} className="ticket" data-group={i%4}>
 <div className="tStamp"><b>{date}</b><Print art={art??note.art}/></div>
 <div className="tCopy"><small>{place}</small><h3>{title}</h3><p>{copy}</p><a href={'#'+id}>Read “{note.title}” ↗</a></div>
 </div>})}</div>
 <div className="tNav"><button className="rewind" aria-label="Previous stop">←</button><output/><button className="advance">Next →</button></div>
 <div hidden>{stops.map(row=><span className="cue" key={row[2]}>{row[5]}</span>)}</div>
 </section>
}
