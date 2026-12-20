/** Vector-crisp DOM preview. Native text, no bitmap upscale, no CSS blur. */

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function plate(project, item, index) {
  if (project.layout === 'rooms' || project.layout === 'parcels') {
    return `<svg viewBox="0 0 240 140" aria-hidden="true">
      <rect x="8" y="8" width="224" height="124" fill="none" stroke="${esc(project.accent)}" stroke-width="2"/>
      <path d="M104 8 V132 M8 78 H104 M104 52 H232" fill="none" stroke="${esc(project.accent)}" stroke-width="2"/>
      <rect x="${120 + index * 6}" y="88" width="18" height="14" fill="${esc(project.accent)}"/>
    </svg>`
  }
  if (project.layout === 'agents') {
    return `<svg viewBox="0 0 240 140" aria-hidden="true">
      <path d="M40 70 L110 36 L190 70 M40 70 L110 104 L190 70" fill="none" stroke="${esc(project.accent)}" stroke-width="2"/>
      <circle cx="40" cy="70" r="7" fill="${esc(project.fg)}"/>
      <circle cx="110" cy="36" r="7" fill="${esc(project.accent)}"/>
      <circle cx="110" cy="104" r="7" fill="${esc(project.fg)}"/>
      <circle cx="190" cy="70" r="7" fill="${esc(project.accent)}"/>
    </svg>`
  }
  if (project.layout === 'ledger') {
    return `<svg viewBox="0 0 240 140" aria-hidden="true">
      <polyline points="12,100 40,88 68,96 96,60 124,72 152,40 180,52 210,28" fill="none" stroke="${esc(project.accent)}" stroke-width="2.5"/>
    </svg>`
  }
  if (project.layout === 'cloud') {
    const bars = [40, 70, 55, 90, 48, 76, 62, 84].map((h, i) => {
      const bh = h
      return `<rect x="${12 + i * 28}" y="${120 - bh}" width="16" height="${bh}" fill="${i % 3 === 0 ? esc(project.accent) : 'rgba(255,255,255,.35)'}"/>`
    }).join('')
    return `<svg viewBox="0 0 240 140" aria-hidden="true">${bars}</svg>`
  }
  if (project.layout === 'robot') {
    return `<svg viewBox="0 0 240 140" aria-hidden="true">
      <circle cx="120" cy="36" r="12" fill="none" stroke="${esc(project.accent)}" stroke-width="2"/>
      <rect x="96" y="54" width="48" height="46" fill="none" stroke="${esc(project.accent)}" stroke-width="2"/>
      <path d="M96 70 H64 M144 70 H176 M108 100 L100 126 M132 100 L140 126" fill="none" stroke="${esc(project.accent)}" stroke-width="2"/>
    </svg>`
  }
  if (project.layout === 'energy') {
    return `<svg viewBox="0 0 240 140" aria-hidden="true">
      <path d="M30 40 H110 M30 100 H110 M190 40 H110 M190 100 H110 M110 40 V100" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none"/>
      <circle cx="30" cy="40" r="5" fill="${esc(project.fg)}"/>
      <circle cx="110" cy="40" r="6" fill="${esc(project.accent)}"/>
      <circle cx="190" cy="40" r="5" fill="${esc(project.fg)}"/>
      <circle cx="30" cy="100" r="5" fill="${esc(project.fg)}"/>
      <circle cx="110" cy="100" r="6" fill="${esc(project.accent)}"/>
      <circle cx="190" cy="100" r="5" fill="${esc(project.fg)}"/>
    </svg>`
  }
  if (project.layout === 'bio') {
    const rows = [0.72, 0.5, 0.84, 0.4].map((w, i) => {
      return `<rect x="12" y="${16 + i * 30}" width="${Math.round(200 * w)}" height="12" fill="${i === index % 4 ? esc(project.accent) : 'rgba(255,255,255,.3)'}"/>`
    }).join('')
    return `<svg viewBox="0 0 240 140" aria-hidden="true">${rows}</svg>`
  }
  return `<svg viewBox="0 0 240 140" aria-hidden="true">
    <rect x="8" y="16" width="150" height="32" rx="6" fill="rgba(255,255,255,.1)"/>
    <rect x="70" y="58" width="160" height="32" rx="6" fill="${esc(project.accent)}"/>
    <rect x="8" y="100" width="120" height="24" rx="6" fill="rgba(255,255,255,.1)"/>
  </svg>`
}

export function previewHTML(project) {
  const cards = project.items.map((item, i) => `
    <article class="pv__card">
      <div class="pv__plate">${plate(project, item, i)}</div>
      <p class="pv__score">${esc(item.score)}</p>
      <h3>${esc(item.title)}</h3>
      <p class="pv__meta">${esc(item.meta)}</p>
      <p class="pv__price">${esc(item.price)}</p>
    </article>`).join('')

  const metrics = project.metrics.map((m) => `
    <div class="pv__metric"><strong>${esc(m.v)}</strong><span>${esc(m.l)}</span></div>`).join('')

  return `
    <div class="pv" style="--accent:${esc(project.accent)};--bg:${esc(project.bg)};--fg:${esc(project.fg)};--muted:${esc(project.muted)}">
      <header class="pv__bar">
        <div>
          <p class="pv__cat">${esc(project.category)}</p>
          <h2>${esc(project.name)}</h2>
        </div>
        <span class="pv__badge">${esc(project.badge)}</span>
      </header>
      <div class="pv__metrics">${metrics}</div>
      <div class="pv__cards">${cards}</div>
      <footer class="pv__foot">${esc(project.tagline)}</footer>
    </div>`
}
