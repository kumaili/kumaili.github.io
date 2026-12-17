// Cutouts made from other people's photographs. Share-alike ones must keep their licence.
const cities=<>Multan cutout from a photo by <a href="https://commons.wikimedia.org/wiki/File:Shah_Rukn-e-Alam_Shrine.jpg">Tahsin Shah</a>, cut out, recoloured and combined with Jena, shared under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Jena cutout from a photo by <a href="https://commons.wikimedia.org/wiki/File:JenTower,_Jena_2023-1.jpg">Catatine</a>, CC0. </>
const shrine=<>Shrine cutout from a photo by <a href="https://commons.wikimedia.org/wiki/File:Shah_Rukn-e-Alam_Shrine.jpg">Tahsin Shah</a>, cut out and recoloured, shared under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. </>
const boat=<>Boat cutout from a photo by <a href="https://commons.wikimedia.org/wiki/File:Empty_shikara_on_Dal_Lake,_Srinagar,_India_2013-08-23_(flickr_9967093983).jpg">Fulvio Spada</a>, cut out and recoloured, shared under <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>.</>
// The animated stories
const made='Most of the cutouts, and all of the people, are computer-made pictures. '
const osm=<a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>
const tales={
 basant:<>{made}Satellite pictures: Landsat, USGS and NASA.</>,
 nile:<>{made}The columns at Luxor are cut from an old photo by <a href="https://commons.wikimedia.org/wiki/File:Egypt_-_Luxor_-_columns_of_portico_LCCN2004672046.jpg">Frank Mason Good</a>, the cliffs from a photo by <a href="https://commons.wikimedia.org/wiki/File:Egypt_Bahariya_Crystal_Mountain.JPG">Nearodney</a>, both public domain. Map picture: NASA. River: Natural Earth.</>,
 shade:<>{made}Satellite pictures: Landsat, USGS and NASA. Outline drawn from roads mapped by {osm}. </>,
}
export default function Credits({of}:{of:'worlds'|'kashmir'|'shade'|'basant'|'nile'|'all'}){
 if(of==='basant'||of==='nile')return <p className="credits">{tales[of]}</p>
 return <p className="credits">{of==='shade'?<>{tales.shade}{shrine}</>:<>{of!=='kashmir'&&cities}{of!=='worlds'&&boat}</>}</p>
}
