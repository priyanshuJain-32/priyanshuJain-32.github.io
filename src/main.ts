import './style.css'
import { renderBooks } from './books'
import { renderJourney } from './journey'

renderBooks()
renderJourney()

// Dark mode toggle (initial theme is set by an inline script in index.html)
document.getElementById('theme-toggle')?.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
  document.documentElement.setAttribute('data-theme', next)
  localStorage.setItem('theme', next)
})

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Sticky nav border once the page scrolls
const nav = document.querySelector<HTMLElement>('.nav')
const onScroll = (): void => { nav?.classList.toggle('scrolled', window.scrollY > 8) }
window.addEventListener('scroll', onScroll, { passive: true })
onScroll()

// Reveal sections and cards as they enter the viewport
const revealables = document.querySelectorAll<HTMLElement>('.section-head, .card, .timeline li, .reels figure, .cols > div, .edu > div, .spine, .now-card, .stop')
revealables.forEach((el) => el.classList.add('reveal'))
const revealer = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) { e.target.classList.add('in'); revealer.unobserve(e.target) }
  }
}, { threshold: 0.12 })
revealables.forEach((el) => revealer.observe(el))

// Count the headline numbers up once
function countUp(el: HTMLElement, target: number): void {
  const start = performance.now()
  const dur = 1100
  const step = (now: number): void => {
    const p = Math.min(1, (now - start) / dur)
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN')
    if (p < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
const counter = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const el = e.target as HTMLElement
    if (e.isIntersecting) { countUp(el, Number(el.dataset.count)); counter.unobserve(el) }
  }
}, { threshold: 0.6 })
if (!reduced) document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => counter.observe(el))

// Lazy-load reels and only play them while visible
const videos = document.querySelectorAll<HTMLVideoElement>('video[data-src]')
const player = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const v = e.target as HTMLVideoElement
    if (e.isIntersecting) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src
      if (!reduced) void v.play().catch(() => undefined)
    } else {
      v.pause()
    }
  }
}, { threshold: 0.35 })
videos.forEach((v) => player.observe(v))

const year = document.getElementById('year')
if (year) year.textContent = String(new Date().getFullYear())
