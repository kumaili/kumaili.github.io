import '@fontsource-variable/archivo/standard.css'
import './site.css'

const charts = document.querySelectorAll<HTMLElement>('[data-frost]')
if (charts.length) import('./frost').then(({ chart }) => charts.forEach(chart))
