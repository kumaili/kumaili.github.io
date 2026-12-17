const LIMIT=5

/** Adds "My trail" to the note index. Call once, after the page markup exists. */
export function mountTrail(){
  const wall=document.querySelector<HTMLElement>('section.noteWall#index')
  const choices=wall?.querySelector<HTMLElement>(':scope > .choices')
  if(!wall||!choices||wall.querySelector('.myTrail'))return

  // The index cards are the only source for titles and art.
  const notes=new Map<string,{title:string,art:string}>()
  for(const card of wall.querySelectorAll<HTMLAnchorElement>('li > a[href^="#"]')){
    const id=card.getAttribute('href')!.slice(1)
    const title=card.querySelector('strong')?.textContent?.trim()
    const art=card.querySelector('img')?.getAttribute('src')
    if(title&&art&&document.getElementById(id)?.matches('article.lbook'))notes.set(id,{title,art})
  }

  // Roles instead of ul/li: the host styles every .noteWall li as a large tilted card.
  const trail=document.createElement('div')
  trail.className='myTrail'
  trail.hidden=true
  trail.setAttribute('role','region')
  trail.setAttribute('aria-labelledby','myTrailLabel')
  const head=document.createElement('div')
  head.className='myTrailHead'
  const label=document.createElement('span')
  label.id='myTrailLabel'
  label.textContent='My trail'
  const clear=document.createElement('button')
  clear.type='button'
  clear.textContent='Clear'
  clear.setAttribute('aria-label','Clear my trail')
  const list=document.createElement('div')
  list.className='myTrailList'
  list.setAttribute('role','list')
  list.setAttribute('aria-label','Recently visited notes, newest first')
  head.append(label,clear)
  trail.append(head,list)
  choices.before(trail)

  let visited:string[]=[]

  function render(){
    list.replaceChildren(...visited.map(id=>{
      const {title,art}=notes.get(id)!
      const item=document.createElement('div')
      item.setAttribute('role','listitem')
      const link=document.createElement('a')
      link.href='#'+id
      const image=document.createElement('img')
      image.src=art
      image.alt=''
      const name=document.createElement('span')
      name.textContent=title
      link.append(image,name)
      item.append(link)
      return item
    }))
    trail.hidden=visited.length===0
  }

  function record(){
    const id=location.hash.slice(1)
    if(!notes.has(id))return
    visited=[id,...visited.filter(x=>x!==id)].slice(0,LIMIT)
    render()
  }

  clear.addEventListener('click',()=>{
    visited=[]
    render()
    // The button has just been hidden, so hand keyboard focus to the next control.
    choices.querySelector<HTMLButtonElement>('button')?.focus({preventScroll:true})
  })
  window.addEventListener('hashchange',record)
  record()
}
