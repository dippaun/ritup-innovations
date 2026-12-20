/** Cinematic pulled-screen: full-bleed photograph, type stays sharp and still. */
import { LOOK } from './look.js'

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function previewHTML(project) {
  const look = LOOK[project.id]
  const src = import.meta.env.BASE_URL + 'images/projects/' + look.file
  const metrics = project.metrics.map((m) => `
    <div class="pv__metric"><strong>${esc(m.v)}</strong><span>${esc(m.l)}</span></div>`).join('')
  const stack = project.stack.map((s) => `<li>${esc(s)}</li>`).join('')
  return `
    <div class="pv skin-${look.skin}" style="--accent:${esc(look.accent)};--ink:${esc(look.ink)};--panel:${esc(look.panel)}">
      <div class="pv__photo" style="background-image:url('${src}')"></div>
      <div class="pv__veil"></div>
      <div class="pv__copy">
        <p class="pv__cat">${esc(project.badge)} · ${esc(project.category)}</p>
        <h2>${esc(project.name)}</h2>
        <p class="pv__tag">${esc(project.tagline)}</p>
        <div class="pv__metrics">${metrics}</div>
        <p class="pv__story">${esc(project.blurb)}</p>
        <ul class="pv__stack">${stack}</ul>
      </div>
    </div>`
}
