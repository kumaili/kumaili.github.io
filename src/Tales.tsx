// Three stories told by a full-screen animation. basant.ts and nile.ts draw the scenes, in the same order as these cards.
export const tales:Record<string,{label:string,open:string,legs:[when:string,title:string,copy:string][]}>={
 basant:{label:'An animated sky over the roofs of Lahore. It fills with kites, then with smog and plastic bags. The words beside it tell the story.',open:'When I was a child in Pakistan there were festivals, and families did things together. This is what happened to *one of those festivals*, and to the city under it.',legs:[
  ['Early spring','Wear yellow','It was called Basant. *The mustard fields turned yellow*, so people did too. Families went up on the roof with food, loud music and a pile of kites.'],
  ['What you need','Paper and bamboo','The shapes have names. A tukkal is meant to look like a lantern. *A machhar is a mosquito.*'],
  ['And this','The string bites','It’s called manjha. *Powdered glass makes it sharp.* You’re not only flying a kite. You’re trying to saw through your neighbour’s string with yours.'],
  ['On the roof','Bo kata!','Two strings cross. *One goes slack.* Everybody on the roof shouts “bo kata”, and somebody three streets away watches their kite leave without them.'],
  ['Another night','Oil lamps','There was Shab-e-Barat as well. Children in Lahore saved their pocket money for fireworks, and *houses put out oil lamps*. One writer went looking for all that in 2014 and couldn’t find it.'],
  ['2005 to 2007','Then the string got worse','People wanted a string nobody could cut, so they used *wire, nylon and chemicals*. Across a road, that can cut a motorcyclist’s throat. The press counted 19 deaths in 2005. Two years later Punjab banned Basant.'],
  ['2012 to 2017','I move to Lahore','I lived there for five years. *Basant was banned for all of them.*'],
  ['1990 to 2026','Multan, from space','This is where I grew up. Five satellite pictures, all taken in October. Between 1990 and 2020 the built-up land more than doubled. *That bare patch at the top right* used to be mostly fields and trees. New roads, new housing, new plazas. Progress.'],
  ['Lahore, November 2024','Then the air','The air quality index *went over 1,000*. Schools closed. So did the parks, the zoo and the playgrounds.'],
  ['On the ground','Cheap plastic','Pakistan throws away about 3.9 million tonnes of plastic a year. Less than a tenth of it gets recycled. *The bags fly quite well.*'],
  ['My last visit','Everybody looked down','Everyone was on *TikTok and reels*. Neighbours didn’t talk to neighbours any more.'],
  ['February 2026','Three days','Basant came back, with a permit. *Every kite needed a QR code*, and more than a million motorbikes got a metal rod to catch loose string. It lasted from Friday to Sunday.'],
  ['One lifetime','And all of it was progress','I wrote a list of what went. Basant, the other festivals, families living in one house. Near the bottom I wrote “*It happened slow then all at once*”.'],
 ]},
 shade:{label:'An animated look at one piece of land northeast of Multan, before and after it was cleared for housing. The words beside it tell the story.',open:'How much is shade worth? There are satellite pictures of Multan from more than 40 clear mornings in May and June. In them, ground with trees or crops on it was *about eight degrees cooler than the city*.',legs:[
  ['Northeast of the city','One piece of land','This was mango orchards and fields. Then it became a new housing project. *The red line follows its roads*, around 19 square kilometres. Plenty of land nearby is still farmed, so there’s something to compare it with.'],
  ['2013 to 2026','Watch the green go','In early summer the wheat is already cut, so what’s still green is mostly trees. At least a quarter of this land was thick orchard, and up to half of it was green. By 2024 *only a tenth of the thick orchard was left*. Outside the line it was about two thirds.'],
  ['2000 to 2013','First, nothing','So here’s a fair test. Take farmland nearby that was just as green and has hardly been built on. For fourteen years *the two were the same temperature*, give or take a third of a degree.'],
  ['2016 onwards','Then it was cleared','From March to June, the cleared ground is now *about three degrees hotter* than the farmland by late morning. By early afternoon it’s nearly five hotter. That’s the ground. Nobody has a thermometer in the air there.'],
  ['Trees or crops','The orchard side got it worse','On clear mornings in May and June, the ground that used to be thick orchard *heated up by about six degrees*. The rest, about three. Plants cool the ground by giving off water, and NASA estimates this land now gives off about a third as much as the farmland.'],
  ['After dark','It doesn’t cool the same','From March to June, at half past ten at night, the cleared ground is *about a degree warmer* than the farmland. By half past one it’s a bit over half a degree. In winter it’s the other way round.'],
  ['The whole city','The nights were already warming','At the airport, nights have warmed by *about half a degree every ten years* since 1985. The cleared land has its own extra heat as well.'],
  ['Rain','The rain didn’t notice','This land got *about the same share of rain* as everywhere around it, before and after. It’s seven kilometres across. Storms are a lot bigger than that.'],
  ['Late morning','Now it’s as hot as the city','It used to be *about four degrees cooler* than the middle of Multan. That’s gone.'],
  ['Under the ground','So plant trees','With what water? Between 2002 and 2014 the groundwater under Multan dropped by *three to six metres*.'],
  ['Where I’d start','One acre','*One acre* is a lot smaller than nineteen square kilometres, so it won’t do the same thing. You’d have to plant it and measure. That’s the proof part.'],
 ]},
 nile:{label:'An animated journey along the Nile, from a music boat in Cairo to the Aswan High Dam, the fields and the sea. The words beside it tell the story.',open:'In Cairo we went out on one of the little music boats. They’re covered in coloured lights, and people pick the one with *the loudest speakers*.',legs:[
  ['Further south','Then a cruise','I went on a Nile cruise as well. Between Luxor and Aswan the land is green for a little way on either side of the water. *Behind that it’s desert.*'],
  ['Every summer','Rain, somewhere else','The green doesn’t come from rain in Egypt. The rain fell on *the mountains of Ethiopia*, and the river carried it north, brown with soil.'],
  ['Until the 1960s','The river climbs out','The Nile came up over its banks, sat on the fields and went home again. It left *a thin layer of mud* behind. Nobody had to order it.'],
  ['Cairo, the year 861','A ruler for a river','The whole country ran on that pulse. This column measured it. *Sixteen cubits* meant a good harvest, and a good harvest meant taxes.'],
  ['1960 to 1970','Then the dam','No more bad floods, no more dry years, and electricity as well. It’s *111 metres high*. The valley behind it became a lake, and more than 100,000 Nubian people had to leave their homes.'],
  ['1963 to 1968','Move the temple','Abu Simbel was about to go under too. It was sawn into *1,036 blocks* and put back together 65 metres further up. So somebody was planning ahead.'],
  ['Behind the wall','The mud stays','The mud *got as far as the lake and sank*.'],
  ['Where the river ends','The fish noticed','The flood used to feed the sea. When it stopped, *the catch collapsed*. It came back in the 1980s, probably on washed-off fertiliser and sewage.'],
  ['On the fields','Now it comes in bags','With water all year, farmers could plant again and again, and the soil had to be fed every time. In 1961 Egypt used 97 kilos of fertiliser on a hectare. *In 2023 it was 533*.'],
  ['1960 to 2025','Four times the mouths','There were 27 million people in Egypt when they started building. Now there are *118 million*. Egypt buys about 12 million tonnes of wheat a year from other countries.'],
  ['In the factory','Somebody else’s tap','Nitrogen fertiliser is made from natural gas. In June 2025 *a war cut off the gas* coming from Israel, and Egypt’s fertiliser plants stopped.'],
  ['Cairo again','Same river','The mud *used to turn up by itself every summer*. What replaced it needs a factory, a pipeline and somebody to pay the bill.'],
 ]},
}
// The words between stars get the highlighter, and the string runs from them into the picture
const lit=(s:string)=>s.split('*').map((part,i)=>i%2?<mark key={i}>{part}</mark>:part)
// The first and last satellite pictures, side by side
export function Above(){
 return <section className="skyview"><h3>Multan, 36 years apart</h3><div>{['1990','2026'].map(y=><figure key={y}><img src={'/multan/'+y+'.webp'} width="1100" height="990" loading="lazy" alt={y==='1990'?'Satellite picture of Multan in October 1990. A compact brown city with green fields around it and the Chenab on the left.':'Satellite picture of Multan in October 2026. The city has spread in every direction, with a large bare block to the northeast.'}/><figcaption>{y==='1990'?'1 October 1990':'4 October 2026'}</figcaption></figure>)}</div><p>The brown part is the city. The river is the Chenab. Each picture is about 35 kilometres across.</p></section>
}
export default function Tale({id,title,second}:{id:string,title:string,second?:boolean}){
 const Head=second?'h3':'h2'
 const {label,open,legs}=tales[id]
 return <div className={'tale of-'+id}>
 <div className="theatre" hidden><canvas role="img" aria-label={label}/><button type="button" className="teller">▶ Play the story</button></div>
 <div className="told">
 <div className="leg overture"><Head className="first">{title}</Head><p>{lit(open)}</p>{id==='basant'&&<p className="hint">Touch a kite to cut it loose.</p>}</div>
 {legs.map(([when,head,copy])=><div className="leg" key={head}><small>{when}</small><h3>{head}</h3><p>{lit(copy)}</p></div>)}
 </div></div>
}
