import '@fontsource/anton/latin-400.css'
import '@fontsource/space-mono/latin-700.css'
import '@fontsource-variable/archivo/standard.css'
import './site.css'

const from = new URLSearchParams(location.search).get('from')
for (const back of document.querySelectorAll<HTMLElement>('.back')) back.hidden = back.dataset.from !== from

const charts = document.querySelectorAll<HTMLElement>('[data-frost]')
const parcel = document.querySelector<HTMLElement>('[data-parcel]')
if (parcel) import('./boxes').then(({ mount }) => mount(parcel))
if (document.querySelector('[data-collage]')) import('./lab').then(({ mountLab }) => mountLab(matchMedia('(prefers-reduced-motion: reduce)')))
if (charts.length) import('./frost').then(({ chart }) => charts.forEach(chart))

import './look.css'
if (document.querySelector('.look')) import('./look-controls').then(m=>m.start())
import './trail.css'
