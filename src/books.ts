import data from './books.json'

interface Book {
  title: string
  author: string
  theme: string
  shelf: 'read' | 'currently-reading'
  featured: boolean
  review: string
  year: string
  read: string
  count: number
}

const books = data.books as Book[]
const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

// Split "Title: Subtitle" so long subtitles render smaller
function titleHtml(t: string): string {
  const i = t.indexOf(':')
  return i > 0 ? `${esc(t.slice(0, i))}<small>${esc(t.slice(i + 1).trim())}</small>` : esc(t)
}

const PALETTE = ['#15130f', '#e0442a', '#2f4858', '#8a6f3e', '#3d5a40', '#6b3e5e', '#1f3864', '#a0522d']

export function renderBooks(): void {
  const total = document.getElementById('book-total')
  if (total) total.textContent = String(data.totalRead)

  const now = document.getElementById('reading-now')
  if (now) {
    now.innerHTML = books.filter((b) => b.shelf === 'currently-reading').map((b) => `
      <div class="now-card"><span class="tag live">Reading now</span>
        <h4>${titleHtml(b.title)}</h4><p>${esc(b.author)}</p></div>`).join('')
  }

  const feat = document.getElementById('book-featured')
  if (feat) {
    feat.innerHTML = books.filter((b) => b.featured).map((b, i) => `
      <figure class="spine" style="--c:${PALETTE[i % PALETTE.length]}">
        <h4>${titleHtml(b.title)}</h4><figcaption>${esc(b.author)}${b.read ? `<span>Read ${esc(b.read)}</span>` : ''}</figcaption>
      </figure>`).join('')
  }

  const themes = document.getElementById('book-themes')
  if (themes) {
    themes.innerHTML = data.themes.map((t) => {
      const list = books.filter((b) => b.theme === t && b.shelf === 'read')
      if (!list.length) return ''
      const n = list.reduce((a, b) => a + b.count, 0)
      return `<details><summary><span>${esc(t)}</span><span class="count">${n}</span></summary><ul>${list.map((b) => `
        <li><b>${esc(b.title.split(':')[0])}</b>${b.count > 1 ? ` <em>(${b.count} books)</em>` : ''} <span>· ${esc(b.author)}</span>${b.read ? `<time>${esc(b.read)}</time>` : ''}
        ${b.review ? `<q>${esc(b.review.length > 160 ? b.review.slice(0, 157).trimEnd() + '…' : b.review)}</q>` : ''}</li>`).join('')}</ul></details>`
    }).join('')
  }
}
