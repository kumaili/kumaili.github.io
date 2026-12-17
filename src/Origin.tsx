import type {ReactNode} from 'react'
// One animated story told by the same dots all the way through. origins.ts draws them as each card
// comes past; without it the cards read as a page. Broad findings only: no positions, no sample name,
// nothing about health.
const tale:[when:string,title:string,copy:ReactNode][]=[
 ['Long before the cities','Two groups of strangers',<>The green ones are distant cousins of the early Iranians. Nobody knows exactly where they lived, so I’ve put them west of the Indus. The orange ones are already in South Asia. There are 1,024 dots in this part of the story. Remember that number.</>],
 ['About 4,500 years ago','They share a river','There are cities along the Indus now. The first person from one of them to have their DNA read was buried at Rakhigarhi. They were a mix of these two groups.'],
 ['About 4,000 years ago','Company from the north','People whose families came off the steppe start to arrive, by way of Central Asia. Back on the steppe, the horse-drawn chariot is a new idea.'],
 ['For two thousand years','Everybody mixes','Then, about 1,900 years ago, most people stop marrying outside their own group. The mix stays. Count me out in hundreds and I’m roughly 40 green, 25 yellow and 35 orange.'],
 ['Ten generations ago','1,024 places','That’s how many places there are in my family tree by then. Each ring is a generation, and it halves on the way down to me. The faded ones probably left me no DNA at all. They’re still my ancestors.'],
 ['All the way down','Two single lines',<><mark className="mum">My mother’s mother’s mother</mark>, and on back, is a South Asian line. <mark className="dad">My father’s father’s father</mark> is on a branch found mostly around West Asia today. The DNA doesn’t say who brought it, or when.</>],
 ['Multan','And then there’s me','All of that ends up in one boy in Multan, who’s busy burying plastic dinosaurs.'],
 ['Today','2,504 strangers','These are real people who gave their DNA to a public project. They’re standing where they gave it. The orange ones have roots in South Asia, even the ones in Houston and Britain.'],
 ['Forget the map','Stand next to your own','Now they stand closer together if their DNA is more alike. Nobody gave the computer an address. The orange dots find each other anyway. I’m the one with the eye.'],
 ['Closer','My neighbours','These are the twenty people nearest to me. Sixteen are Punjabis from Lahore. The other four are Gujaratis, who gave their samples in Houston, Texas.'],
 ['So','It never said Multan',<>The nearest it got was Lahore. There was no group from Multan to compare me with. That one I have to tell you myself.<br/><br/>The file has things to say about my health as well. Those stay in the file.</>],
]
export default function Origin(){
 return <section id="origin" className="origin">
 <nav><a href="#sky">↑ Cover</a><a href="#home">The address is metadata →</a><a href="#index">All notes →</a></nav>
 <div className="tale">
 <div className="theatre" hidden><canvas role="img" aria-label="An animated story told with dots. The words beside it say what happens."/><button type="button" className="teller">▶ Play the story</button></div>
 <div className="told">
 <article className="overture"><h2>Where are you from<span>?</span></h2><p>I’ve had my whole genome read, and I put the question to it. This is the story it tells.</p></article>
 {tale.map(([when,title,copy])=><article key={when}><small>{when}</small><h3>{title}</h3><p>{copy}</p></article>)}
 </div></div>
 <div className="oEnd"><a href="/work/genome/?from=origin" className="lmore">How it was done →</a>
 <p className="credits">The history follows <a href="https://doi.org/10.1126/science.aat7487">Narasimhan and others, 2019</a>, <a href="https://doi.org/10.1016/j.cell.2019.08.048">Shinde and others, 2019</a> and <a href="https://doi.org/10.1016/j.ajhg.2013.07.006">Moorjani and others, 2013</a>. The chariots are from <a href="https://doi.org/10.15184/aqy.2020.37">Lindner, 2020</a>. The dots on the old maps show rough areas, not routes or head counts. My 40, 25 and 35 come from comparing me with ancient genomes, and they move if you pick different ones. Which ancestors fade is made up. How many comes from <a href="https://gcbias.org/2013/11/11/how-does-your-number-of-genetic-ancestors-grow-back-over-time/">Graham Coop’s formula</a>. The 2,504 strangers are the <a href="https://www.internationalgenome.org/">1000 Genomes Project</a>, phase 3. Map: <a href="https://www.naturalearthdata.com/">Natural Earth</a>.</p></div>
 </section>
}
