import {notes} from './leaves'
import Print from './Print'
import Credits from './Credits'
import Snap,{type SnapName} from './Snap'
import land from './data/land.json'
// at: [place, x, y, year?] on the map in src/data/land.json. A card can light up several places.
// A place shared by two cards opens the first of them.
const spots:{id:string,name:string,at:[string,number,number,number?][],one:string,other:string,title:string,copy:string,note:string,photo?:SnapName,echo?:SnapName[],art?:string}[]=[
 {id:'multan',art:'relics/multan',name:'Multan',at:[['Multan',909,351]],one:'India',other:'Pakistan',title:'The line that stayed.',copy:'One of my notes sets two borders side by side. The line between India and Pakistan was drawn in a hurry and stayed. The line through Germany was guarded for decades and went. I grew up on one side of the first and moved to the far side of the second.',note:'worlds'},
 {id:'lahore',name:'Lahore',at:[['Lahore',932,320]],one:'Biology',other:'Politics',title:'Four years, two departments.',copy:'I went to Lahore for university in 2012 and left for Germany in 2017. I studied a fruit fly and a foreign policy, sometimes on the same day. After I graduated I taught Introduction to Communication at University College Lahore. Sixteen of my twenty nearest genetic neighbours on one map are Punjabis from Lahore. I only went there to study.',note:'lahore'},
 {id:'kashmir',art:'relics/shikara',name:'Kashmir',at:[['Srinagar',921,286]],one:'This side',other:'That side',title:'The line that isn’t one.',copy:'The line has been there since 1949. It isn’t legally a border, though I doubt it feels any different if you live beside it.\nIn 2023 I wrote an essay about the place. It wants people who live there to be asked.',note:'kashmir'},
 {id:'shimshal',art:'relics/frozen',name:'Shimshal',at:[['Shimshal',912,255]],one:'Ice',other:'Flip-flops',title:'The wrong shoes, again.',copy:'Shimshal is a village high in the Karakoram, near the Chinese border. I went on a glacier trek there after I graduated. I had a twisted ankle and a pair of flip-flops.',note:'sinai'},
 {id:'cairo',art:'relics/bulb',name:'Cairo',at:[['Cairo',445,449]],one:'Two days',other:'Six months',title:'Nobody at the airport.',copy:'No electricity in the empty apartment. Gunshots. Helicopters flying over.\nThat was Cairo in 2013, and the first two days were dreadful. Then came six of the best months of my life.',note:'venus'},
 {id:'mount-sinai',name:'Sinai',at:[['Sinai',478,470]],one:'Night',other:'Morning',title:'Walk until it’s light.',copy:'We climbed in the dark so we’d be at the top when it ended. On the way up there was nothing to look at except the sky, which turned out to be plenty.',note:'sinai'},
 {id:'dugi-otok',name:'Dugi Otok',at:[['Dugi Otok',291,242]],one:'Land',other:'Sea',title:'Fins are field equipment.',copy:'In 2018 I took a course in island biogeography, which in practice meant sampling fish. An island is a good place to ask who arrives, who stays and who disappears. Later I spent a doctorate asking the same thing about a leaf.',note:'leaf',photo:'fins'},
 {id:'spain',name:'Sevilla · Málaga',at:[['Sevilla · Málaga',58,260]],one:'Ashura',other:'Semana Santa',title:'The contrast was the similarity.',copy:'Easter in Sevilla, 2023. I was at a Catholic procession, thinking of a Shia one.\nBoth carry something tall and shining through a crowd, at walking pace. Both are about a death that people have mourned for centuries, and they mourn it as if the news had just arrived. One is for Jesus. One is for Husayn, who was killed at Karbala in 680.\nWhat stayed with me is how alike they are, Semana Santa and Ashura.',note:'raven',echo:['ashura','semana','street','malaga']},
 {id:'athens',art:'relics/microphone',name:'Athens',at:[['Athens',367,336]],one:'Visitor',other:'Settler',title:'Surfers of the wave of time.',copy:'Two months in 2024. My notes were meant to become a comedy set. Somewhere in there it says expats, immigrants, settlers. I called them the surfers of the wave of time. The set is still a list.',note:'words'},
 {id:'jena',art:'relics/jena',name:'Jena',at:[['Jena',280,142]],one:'Foreigner',other:'Local',title:'Just inhabiting a space.',copy:'I was talking to two boys in Jena when I realised I don’t have to play the foreigner. I’m just inhabiting a space. The same note has a question in it. “Why haven’t you left Jena?” The answer comes straight after. I was the happiest here.',note:'home'},
 {id:'new-year',name:'New Year',at:[['Venice',269,217,2018],['Edinburgh',185,37,2023],['Czechia',309,164,2025],['Istanbul',425,299,2026]],one:'Old year',other:'New year',title:'Four midnights.',copy:'Midnight on New Year’s Eve belongs to neither year. These are four of mine.',note:'future',photo:'venice'},
 {id:'favourites',name:'Favourites',at:[['Lisbon',35,229],['Athens',367,336]],one:'Lisbon',other:'Athens',title:'Two favourites.',copy:'Ask me for my favourite city and you’ll get two. They sit at opposite ends of southern Europe.',note:'train',photo:'tram'}
]
const places=[...new Map(spots.flatMap(s=>s.at).map(a=>[a[0],a])).values()]
export default function Between(){
 return <section id="between" className="between">
 <nav><a href="#sky">↑ Cover</a><a href="#index">All notes ↗</a></nav>
 <div className="bHead"><h2>In between<span>.</span></h2><p><b lang="ar" dir="rtl">برزخ</b> Barzakh. Two seas meet, and something between them keeps each one itself. These are places where I’ve stood on that strip.</p></div>
 <div className="bRail" role="group" aria-label="Choose a place">{spots.map(s=><button type="button" key={s.id}>{s.name}</button>)}</div>
 <div className="bBody">
 <div className="chart"><svg viewBox={`0 0 ${land.width} ${land.height}`} role="img" aria-label={'Map from Portugal to Pakistan, marking '+places.map(p=>p[0]).join(', ')}>
 <path className="land" d={land.path}/>
 {places.map(([name,x,y])=><g key={name} className="pin" data-cards={spots.flatMap((s,i)=>s.at.some(a=>a[0]===name)?[i]:[]).join(' ')} transform={`translate(${x} ${y})`}><circle className="reach" r="46"/><circle className="dot" r="13"/></g>)}</svg></div>
 <div aria-live="polite">{spots.map((s,i)=>{
 const note=notes.find(n=>n.id===s.note)!
 return <div key={s.id} className="spot" data-group={i%4}>
 <p className="sides"><span>{s.one}</span><i>|</i><span>{s.other}</span></p>
 {s.echo&&<div className="echo">{s.echo.map(n=><Snap key={n} name={n}/>)}</div>}{s.photo&&<Snap name={s.photo}/>}{s.art&&<div className="print"><Print art={s.art}/></div>}
 <div className="spotCopy"><small>{s.name}</small><h3>{s.title}</h3>{s.copy.split('\n').map(p=><p key={p}>{p}</p>)}{s.at[0][3]&&<ol className="midnights">{s.at.map(([place,,,year])=><li key={place}><b>{year}</b> {place}</li>)}</ol>}<a href={'#'+s.note}><Print art={note.art}/><span>Read “{note.title}” ↗</span></a></div>
 </div>})}</div></div>
 <Credits of="all"/>
 </section>
}
