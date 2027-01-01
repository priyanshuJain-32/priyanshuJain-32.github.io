// "Journey so far" timeline. Edit this list to add or change milestones.
type Phase = 'school' | 'sea' | 'business' | 'ai'

interface Milestone {
  when: string
  title: string
  detail: string
  phase: Phase
}

export const JOURNEY: Milestone[] = [
  { when: '2012', phase: 'school', title: 'Class 12', detail: 'Finished school and set course for a career at sea.' },
  { when: '2013', phase: 'sea', title: 'Indian Maritime University', detail: 'B.Sc in Nautical Science, Chennai. Chose the sea.' },
  { when: '2014', phase: 'sea', title: 'First ship', detail: 'Deck cadet on container ships MSC Albany and ZIM Livorno, on Asia–Europe routes.' },
  { when: '2017', phase: 'sea', title: 'Second Mate certificate', detail: 'Certificate of competency to stand watch as an officer (STCW II/1).' },
  { when: '2018', phase: 'sea', title: 'Junior officer, then a turn', detail: 'Junior officer on Bellatrix I. 22 months at sea, 28 ports, 21 countries. Then CAT 96.6 percentile.' },
  { when: '2019', phase: 'business', title: 'IIM Kashipur', detail: 'MBA. Internships at Tata Steel (B2B customer journeys) and CRISIL (68 port projects).' },
  { when: '2021', phase: 'business', title: 'Brane Enterprises', detail: 'Associate Solution Leader: B2B discovery, ERP process mapping, pricing, and a proof of concept that won an ambulance-fleet deal.' },
  { when: '2022', phase: 'ai', title: 'IIT Madras', detail: 'Started the BS in Data Science alongside work. Academic Gold Medal in 2024.' },
  { when: '2024', phase: 'ai', title: 'Turing', detail: 'AI training and evaluation for the largest US AI labs. Trainer to Engineering Manager; teams of up to 250.' },
  { when: '2026', phase: 'ai', title: 'Vekto AI', detail: 'Co-founded as sole engineer. Built Migratech: 157 processes migrated, pilot grew into a repeat contract.' },
  { when: '2026', phase: 'ai', title: 'Kaggle silver', detail: '31st of ~6,500 teams. Delivery Excellence Award at Turing the same year.' },
  { when: '2027', phase: 'ai', title: 'Now', detail: 'Open to forward deployed, AI engineering and AI product roles.' },
]

const LABEL: Record<Phase, string> = { school: 'School', sea: 'At sea', business: 'Business', ai: 'AI' }
const esc = (s: string): string => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c] as string)

export function renderJourney(): void {
  const el = document.getElementById('journey-track')
  if (!el) return
  el.innerHTML = JOURNEY.map((m) => `
    <li class="stop ${m.phase}">
      <span class="yr">${esc(m.when)}</span>
      <span class="dot"></span>
      <span class="ph">${LABEL[m.phase]}</span>
      <h4>${esc(m.title)}</h4>
      <p>${esc(m.detail)}</p>
    </li>`).join('')
  const legend = document.getElementById('journey-legend')
  if (legend) legend.innerHTML = (Object.keys(LABEL) as Phase[]).map((p) => `<span class="${p}"><i></i>${LABEL[p]}</span>`).join('')

  // Drag to scroll on desktop
  let down = false, startX = 0, startL = 0
  el.addEventListener('pointerdown', (e) => { down = true; startX = e.clientX; startL = el.scrollLeft; el.classList.add('drag') })
  window.addEventListener('pointerup', () => { down = false; el.classList.remove('drag') })
  el.addEventListener('pointermove', (e) => { if (down) el.scrollLeft = startL - (e.clientX - startX) })
  document.getElementById('journey-prev')?.addEventListener('click', () => el.scrollBy({ left: -320, behavior: 'smooth' }))
  document.getElementById('journey-next')?.addEventListener('click', () => el.scrollBy({ left: 320, behavior: 'smooth' }))
}
