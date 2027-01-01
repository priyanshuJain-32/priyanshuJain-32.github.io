// "Journey so far" as a Gantt chart. Dates are "YYYY-MM". Edit ROWS / MILESTONES to change it.
type Kind = 'study' | 'sea' | 'work' | 'ai'

interface Row { group: string; label: string; sub: string; start: string; end: string; kind: Kind; ongoing?: boolean; parts?: [string, string][] }
interface Milestone { date: string; label: string }

const FROM = 2011, TO = 2028 // axis: Jan 2011 → Jan 2028
const NOW = '2027-01'

const ROWS: Row[] = [
  { group: 'Education', label: 'Class 12', sub: 'School', start: '2011-04', end: '2012-03', kind: 'study' },
  { group: 'Education', label: 'B.Sc Nautical Science', sub: 'Indian Maritime University', start: '2013-06', end: '2017-08', kind: 'study' },
  { group: 'Education', label: 'MBA', sub: 'IIM Kashipur', start: '2019-06', end: '2021-05', kind: 'study' },
  { group: 'Education', label: 'BS Data Science', sub: 'IIT Madras · part-time', start: '2022-05', end: '2027-04', kind: 'study', ongoing: true },
  { group: 'Work', label: 'Deck Cadet → Junior Officer', sub: 'XT Ships · container ships', start: '2014-11', end: '2018-08', kind: 'sea', parts: [['2014-11', '2016-12'], ['2018-04', '2018-08']] },
  { group: 'Work', label: 'Internships', sub: 'Tata Steel · CRISIL', start: '2020-05', end: '2021-03', kind: 'work', parts: [['2020-05', '2020-06'], ['2021-01', '2021-03']] },
  { group: 'Work', label: 'Associate Solution Leader', sub: 'Brane Enterprises', start: '2021-05', end: '2024-08', kind: 'work' },
  { group: 'Work', label: 'LLM Data Scientist → Eng. Manager', sub: 'Turing · US AI labs', start: '2024-09', end: '2026-12', kind: 'ai' },
  { group: 'Work', label: 'Technical Co-founder', sub: 'Vekto AI', start: '2026-01', end: '2026-09', kind: 'ai' },
]

const MILESTONES: Milestone[] = [
  { date: '2017-06', label: 'Second Mate certificate' },
  { date: '2018-11', label: 'CAT 96.6 percentile' },
  { date: '2024-05', label: 'Gold Medal, IIT Madras' },
  { date: '2026-03', label: 'Delivery Excellence Award' },
  { date: '2026-08', label: 'Kaggle silver (top 0.5%)' },
]

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const idx = (d: string): number => { const [y, m] = d.split('-').map(Number); return (y - FROM) * 12 + (m - 1) }
const pct = (d: string): number => (idx(d) / ((TO - FROM) * 12)) * 100
const fmt = (d: string): string => { const [y, m] = d.split('-').map(Number); return `${MONTHS[m - 1]} ${y}` }
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)

export function renderJourney(): void {
  const el = document.getElementById('gantt')
  if (!el) return
  const years = Array.from({ length: TO - FROM }, (_, i) => FROM + i)
  const axis = `<div class="g-axis"><div class="g-lab"></div><div class="g-track">${years.map((y) =>
    `<span style="left:${pct(`${y}-01`)}%">${y % 2 === 0 ? y : `’${String(y).slice(2)}`}</span>`).join('')}</div></div>`
  const grid = years.map((y) => `<i style="left:${pct(`${y}-01`)}%"></i>`).join('')

  let lastGroup = ''
  const rows = ROWS.map((r) => {
    const head = r.group !== lastGroup ? `<div class="g-group">${esc(r.group)}</div>` : ''
    lastGroup = r.group
    const parts = r.parts ?? [[r.start, r.end]]
    const bars = parts.map(([s, e]) => {
      const endIdx = idx(e) + 1
      const w = ((endIdx - idx(s)) / ((TO - FROM) * 12)) * 100
      const tip = `${r.label} · ${r.sub} · ${fmt(s)} – ${r.ongoing ? `${fmt(e)} (expected)` : fmt(e)}`
      return `<span class="g-bar ${r.kind}${r.ongoing ? ' ongoing' : ''}" style="left:${pct(s)}%;width:${w}%" title="${esc(tip)}"></span>`
    }).join('')
    const y0 = r.start.slice(0, 4), y1 = r.end.slice(0, 4)
    const dates = r.ongoing ? `${y0}–now` : y0 === y1 ? y0 : `${y0}–${y1}`
    return `${head}<div class="g-row"><div class="g-lab"><b>${esc(r.label)}</b><span>${esc(r.sub)} · ${dates}</span></div>
      <div class="g-track">${grid}${bars}</div></div>`
  }).join('')

  const ms = `<div class="g-group">Milestones</div><div class="g-row g-ms"><div class="g-lab"><b>Highlights</b><span>certificates, scores and awards</span></div>
    <div class="g-track">${grid}${MILESTONES.map((m, i) => `<span class="g-dia${pct(m.date) > 62 ? ' left' : ''}" style="left:${pct(m.date)}%;--lv:${i % 5}" title="${esc(`${m.label} · ${fmt(m.date)}`)}"><em>${esc(m.label)} · ${fmt(m.date).replace(/^\w+ /, '')}</em></span>`).join('')}</div></div>`

  const now = `<div class="g-now" style="left:calc(var(--lab) + (100% - var(--lab)) * ${pct(NOW) / 100})"><span>now</span></div>`
  el.innerHTML = `<div class="g-inner">${axis}${rows}${ms}${now}</div>`

  const legend = document.getElementById('journey-legend')
  if (legend) legend.innerHTML = ([['study', 'Education'], ['sea', 'At sea'], ['work', 'Business'], ['ai', 'AI']] as const)
    .map(([k, l]) => `<span class="${k}"><i></i>${l}</span>`).join('') + '<span class="ms"><i></i>Milestone</span>'
}
