import {person} from './content'

const NAV = [['Stories', '/#index'], ['Work', '/work/'], ['Research', '/research/'], ['About', '/about/'], ['CV', '/cv/']] as const

// The same header on the professional pages and above every story
export default function Bar({ at }: { at?: string }) {
  return (
    <header className="bar">
      <a className="brand" href={at === '/#index' ? '#sky' : '/'}><b aria-hidden="true">✳</b>{person.name}</a>
      <nav aria-label="Main">
        {NAV.map(([label, href]) => <a key={href} href={at === '/#index' && href === at ? '#index' : href} aria-current={at === href ? 'page' : undefined}>{label}</a>)}
      </nav>
    </header>
  )
}
