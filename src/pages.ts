// The site is a set of pages, not one long scroll. Routes live in the hash
// (#/work) so they work on GitHub Pages and can be shared.
export const PAGES = [
  { key: 'work', label: 'Work', line: 'Software and data projects', motif: 'orbit--urban-abyss.svg', theme: 'urban-abyss' },
  { key: 'research', label: 'Research', line: 'Leaf bacteria through five winters', motif: 'rhizome--living-cosmos.svg', theme: 'living-cosmos' },
  { key: 'climate', label: 'Climate', line: '65 winters of Jena, hour by hour', motif: 'eclipse--solar.svg', theme: 'solar' },
  { key: 'about', label: 'About', line: 'The path so far, and what next', motif: 'horizon--vermilion-noir.svg', theme: 'vermilion-noir' },
  { key: 'contact', label: 'Contact', line: 'Data roles in food, feed or climate', motif: 'feather--engraved.svg', theme: 'vermilion-noir' },
] as const
export type PageKey = (typeof PAGES)[number]['key']
export const href = (r: 'home' | PageKey) => (r === 'home' ? '#/' : `#/${r}`)
