// Photographs from the author's album, public/photos/<name>.webp
const snaps:Record<string,{size:number[],alt:string,caption:string,credit?:[string,string]}>={
 dot:{size:[1100,1100],alt:'Dark blue space with one faint beam of light running down it. A single pale speck sits in the beam, a little below the middle.',caption:'Us, 14 February 1990',credit:['NASA/JPL-Caltech, cropped','https://science.nasa.gov/photojournal/pale-blue-dot-revisited/']},
 moths:{size:[1100,917],alt:'Two brown tobacco hawkmoths end to end on white netting, each with two rows of orange spots.',caption:'Two tobacco hawkmoths'},
 ashura:{size:[435,580],alt:'A tall silver shrine lit with bulbs at night, with a red flag in front of it.',caption:'Ashura, Karachi, 2016',credit:['Asif Babar, Voice of America. Public domain, cropped','https://commons.wikimedia.org/wiki/File:Ashura_Karachi_Pakistan.jpg']},
 semana:{size:[1000,1000],alt:'A Holy Week procession in black robes and tall white pointed hoods, carrying silver lanterns and a cross draped in white cloth.',caption:'Holy Week, Spain, 2023'},
 malaga:{size:[820,820],alt:'The single tower of Málaga cathedral above the city, with mountains behind.',caption:'Málaga, 2023'},
 fins:{size:[825,1100],alt:'Blue fins, a mask and a snorkel drying on a rock beside clear, shallow sea.',caption:'Field equipment, September 2018'},
 street:{size:[621,1100],alt:'Three people seen from behind, hand in hand on a narrow cobbled street, one in a bright yellow skirt.',caption:'Spain, Holy Week 2023'},
 venice:{size:[1100,1100],alt:'A turquoise house with dark red shutters, flower boxes and an orange door. The sign reads Fondamenta Terranova.',caption:'Venice, New Year 2018'},
 tram:{size:[496,1100],alt:'A red and white Lisbon tram under a bright blue sky, with me leaning out from the step in a hat and mask.',caption:'Lisbon, September 2021'},
 eclipse:{size:[1100,825],alt:'The sun as a thin bright crescent in an orange sky, behind dark grass stems.',caption:'The eclipse, 12 August 2026'},
 crow:{size:[825,1100],alt:'A crow on dark asphalt covered in yellow maple leaves.',caption:'A crow with a lot to look at, November 2019'},
 rosette:{size:[619,1100],alt:'A small white-flowered plant growing from a crack between paving stones and a wall.',caption:'Easy to walk past, March 2023'},
}
export type SnapName=string
export default function Snap({name}:{name:SnapName}){
 const {size:[width,height],alt,caption,credit}=snaps[name]
 return <figure className="snap" data-snap={name}><img src={`/photos/${name}.webp`} width={width} height={height} alt={alt} loading="lazy"/><figcaption>{caption}{credit&&<a href={credit[1]}>{credit[0]}</a>}</figcaption></figure>
}
