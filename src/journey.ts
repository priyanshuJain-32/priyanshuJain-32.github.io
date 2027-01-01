// "Journey so far" as a metro map. Dates are "YYYY-MM". Each lane is its own line so overlaps stay visible.
type Kind = 'study' | 'sea' | 'work' | 'ai'

interface Lane { id: string; group: string; name: string; kind: Kind }
interface Stop { lane: string; label: string; sub: string; start: string; end: string; ongoing?: boolean; below?: boolean; noLabel?: boolean }
interface Milestone { date: string; label: string }

const FROM = 2011, TO = 2028, NOW = '2027-01'

const LANES: Lane[] = [
  { id: 'study', group: 'Education', name: '', kind: 'study' },
  { id: 'sea', group: 'At sea', name: '', kind: 'sea' },
  { id: 'intern', group: 'Business', name: 'Internships', kind: 'work' },
  { id: 'brane', group: 'Business', name: 'Brane', kind: 'work' },
  { id: 'turing', group: 'AI', name: 'Turing', kind: 'ai' },
  { id: 'vekto', group: 'AI', name: 'Vekto AI', kind: 'ai' },
]

const STOPS: Stop[] = [
  { lane: 'study', label: 'Class 12', sub: 'School', start: '2011-04', end: '2012-03' },
  { lane: 'study', label: 'B.Sc Nautical Science', sub: 'IMU Chennai', start: '2013-06', end: '2017-08' },
  { lane: 'sea', label: 'Deck Cadet', sub: 'MSC Albany · ZIM Livorno', start: '2014-11', end: '2016-12' },
  { lane: 'sea', label: 'Junior Officer', sub: 'Bellatrix I', start: '2018-04', end: '2018-08', below: true },
  { lane: 'study', label: 'MBA', sub: 'IIM Kashipur', start: '2019-06', end: '2021-05' },
  { lane: 'intern', label: 'Tata Steel · CRISIL', sub: 'Internships · 2020–2021', start: '2020-05', end: '2020-06' },
  { lane: 'intern', label: 'CRISIL', sub: 'Port projects', start: '2021-01', end: '2021-03', noLabel: true },
  { lane: 'brane', label: 'Associate Solution Leader', sub: 'Brane Enterprises', start: '2021-05', end: '2024-08' },
  { lane: 'study', label: 'BS Data Science', sub: 'IIT Madras · part-time', start: '2022-05', end: '2027-04', ongoing: true },
  { lane: 'turing', label: 'LLM Data Scientist → Eng. Manager', sub: 'Turing · US AI labs', start: '2024-09', end: '2026-12' },
  { lane: 'vekto', label: 'Technical Co-founder', sub: 'Vekto AI', start: '2026-01', end: '2026-09', below: true },
]

const MILESTONES: Milestone[] = [
  { date: '2017-06', label: 'Second Mate certificate' },
  { date: '2018-11', label: 'CAT 96.6 percentile' },
  { date: '2024-05', label: 'Gold Medal, IIT Madras' },
  { date: '2026-03', label: 'Delivery Excellence Award' },
  { date: '2026-08', label: 'Kaggle silver (top 0.5%)' },
]

const W = 1120, LEFT = 120, RIGHT = 1085, TOP = 44, GAP = 80
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const mi = (d: string): number => { const [y, m] = d.split('-').map(Number); return (y - FROM) * 12 + (m - 1) }
const TOT = (TO - FROM) * 12
const x = (d: string): number => LEFT + (mi(d) / TOT) * (RIGHT - LEFT)
const xEnd = (d: string): number => x(d) + (RIGHT - LEFT) / TOT
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)
const fmt = (d: string): string => { const [y, m] = d.split('-').map(Number); return `${MONTHS[m - 1]} ${y}` }
const span = (s: Stop): string => { const a = s.start.slice(0, 4), b = s.end.slice(0, 4); return s.ongoing ? `${a}–now` : a === b ? a : `${a}–${b}` }

export function renderJourney(): void {
  const el = document.getElementById('metro')
  if (!el) return
  const laneY = (id: string): number => TOP + 40 + LANES.findIndex((l) => l.id === id) * GAP
  const kindOf = (id: string): Kind => (LANES.find((l) => l.id === id) as Lane).kind
  const msTop = laneY(LANES[LANES.length - 1].id) + 56
  const H = msTop + 5 * 20 + 20
  const out: string[] = []

  // year grid + axis
  for (let y = FROM; y < TO; y++) {
    const xx = x(`${y}-01`)
    out.push(`<line class="mt-grid" x1="${xx}" x2="${xx}" y1="${TOP}" y2="${H - 10}"/>`)
    out.push(`<text class="mt-year" x="${xx}" y="${TOP - 14}">${y % 2 ? `’${String(y).slice(2)}` : y}</text>`)
  }

  // lane guides + labels (group label once, sub-name per lane)
  let lastGroup = ''
  LANES.forEach((l) => {
    const y = laneY(l.id)
    out.push(`<line class="mt-guide ${l.kind}" x1="${LEFT}" x2="${RIGHT}" y1="${y}" y2="${y}"/>`)
    if (l.group !== lastGroup) out.push(`<text class="mt-group ${l.kind}" x="0" y="${y + (l.name ? -4 : 4)}">${esc(l.group.toUpperCase())}</text>`)
    if (l.name) out.push(`<text class="mt-lanename" x="0" y="${y + (l.group !== lastGroup ? 12 : 4)}">${esc(l.name)}</text>`)
    lastGroup = l.group
  })

  // journey thread: dashed line from each step to the next, by start date
  const seq = [...STOPS].sort((a, b) => mi(a.start) - mi(b.start))
  out.push(`<path class="mt-thread" d="${seq.map((s, i) => `${i ? 'L' : 'M'} ${x(s.start).toFixed(1)} ${laneY(s.lane)}`).join(' ')}"/>`)

  // lines + stations
  STOPS.forEach((s) => {
    const y = laneY(s.lane), k = kindOf(s.lane), x1 = x(s.start), x2 = xEnd(s.end), xn = x(NOW)
    const tip = esc(`${s.label} · ${s.sub} · ${fmt(s.start)} – ${fmt(s.end)}${s.ongoing ? ' (expected)' : ''}`)
    out.push(`<g class="mt-stop ${k}"><title>${tip}</title>`)
    out.push(`<line class="mt-line" x1="${x1}" x2="${s.ongoing ? xn : x2}" y1="${y}" y2="${y}"/>`)
    if (s.ongoing) out.push(`<line class="mt-line future" x1="${xn}" x2="${x2}" y1="${y}" y2="${y}"/>`)
    const short = x2 - x1 < 18
    out.push(`<circle class="mt-station" cx="${x1}" cy="${y}" r="${short ? 5 : 7}"/>`)
    if (!s.ongoing && x2 - x1 > 9) out.push(`<circle class="mt-station" cx="${x2}" cy="${y}" r="${short ? 5 : 7}"/>`)
    const est = Math.max(s.label.length * 7, (s.sub.length + 12) * 6.2)
    const anchorEnd = x1 + est > RIGHT + 20
    const tx = anchorEnd ? x2 : x1
    const ta = anchorEnd ? 'end' : 'start'
    const ly = s.below ? y + 26 : y - 28, sy = s.below ? y + 40 : y - 14
    if (!s.noLabel) out.push(`<text class="mt-label" x="${tx}" y="${ly}" text-anchor="${ta}">${esc(s.label)}</text>`)
    if (!s.noLabel) out.push(`<text class="mt-sub" x="${tx}" y="${sy}" text-anchor="${ta}">${esc(s.sub)}${s.lane === 'intern' ? '' : ` · ${span(s)}`}</text>`)
    out.push('</g>')
  })

  // milestones
  out.push(`<text class="mt-group ms" x="0" y="${msTop + 4}">HIGHLIGHTS</text>`)
  MILESTONES.forEach((m, i) => {
    const xx = x(m.date), yy = msTop + i * 20, left = xx > RIGHT - 260
    out.push(`<g class="mt-ms"><title>${esc(`${m.label} · ${fmt(m.date)}`)}</title>`)
    out.push(`<line class="mt-drop" x1="${xx}" x2="${xx}" y1="${TOP}" y2="${yy}"/>`)
    out.push(`<rect x="${xx - 5}" y="${yy - 5}" width="10" height="10" transform="rotate(45 ${xx} ${yy})"/>`)
    out.push(`<text x="${left ? xx - 12 : xx + 12}" y="${yy + 4}" text-anchor="${left ? 'end' : 'start'}">${esc(m.label)} · ${m.date.slice(0, 4)}</text></g>`)
  })

  // now marker
  const nx = x(NOW)
  out.push(`<line class="mt-now" x1="${nx}" x2="${nx}" y1="${TOP - 6}" y2="${H - 10}"/><text class="mt-nowtxt" x="${nx}" y="${TOP - 28}">now</text>`)

  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Career and education timeline, 2011 to 2027">${out.join('')}</svg>`
}
