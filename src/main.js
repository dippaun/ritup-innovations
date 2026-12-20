import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/instrument-serif/400.css'
import './style.css'
import { PROJECTS } from './projects.js'
import { previewHTML } from './preview.js'
import { createRotunda } from './rotunda.js'

const boot = document.getElementById('boot')
const canvas = document.getElementById('view')
const stage = document.getElementById('stage')
const preview = document.getElementById('preview')
const indexEl = document.getElementById('index')
const indexGrid = document.getElementById('indexGrid')
const tip = document.getElementById('tip')
const lede = document.getElementById('lede')
const floorCopy = document.getElementById('floorCopy')
const depthLabel = document.getElementById('depthLabel')
const progressEl = document.getElementById('progress')
const contact = document.getElementById('contact')
const fallback = document.getElementById('fallback')

let api = null
let viewing = 0
let open = false
let flipLock = 0

function showFallback(message) {
  boot.classList.add('is-done')
  fallback.hidden = false
  fallback.querySelector('p').textContent = message
  const list = document.getElementById('fallbackList')
  list.innerHTML = PROJECTS.map((p) => `<p><strong>${p.name}</strong> — ${p.category}. ${p.tagline}</p>`).join('')
}

function fillMeta(index) {
  const project = PROJECTS[index]
  viewing = index
  document.getElementById('ventureBadge').textContent = project.badge
  document.getElementById('ventureCat').textContent = project.category
  document.getElementById('ventureName').textContent = project.name
  document.getElementById('ventureTag').textContent = project.tagline
  document.getElementById('ventureCase').textContent = project.blurb
  document.getElementById('flipCount').textContent = `${index + 1} / ${PROJECTS.length}`
  document.getElementById('ventureMetrics').innerHTML = project.metrics.map((m) =>
    `<div><dt>${m.l}</dt><dd>${m.v}</dd></div>`).join('')
  document.getElementById('ventureStack').innerHTML = project.stack.map((s) => `<li>${s}</li>`).join('')
  preview.innerHTML = previewHTML(project)
  preview.querySelector('.pv').classList.add('is-swap')
  indexGrid.querySelectorAll('.index__item').forEach((btn, i) => {
    btn.classList.toggle('is-on', i === index)
  })
}

function lockScroll(on) {
  document.documentElement.classList.toggle('is-locked', on)
}

function showStage() {
  open = true
  stage.hidden = false
  lede.classList.add('is-gone')
  floorCopy.hidden = true
  tip.hidden = true
  lockScroll(true)
}

function hideStage() {
  open = false
  stage.hidden = true
  document.getElementById('ventureCase').hidden = true
  document.getElementById('exploreBtn').setAttribute('aria-expanded', 'false')
  lockScroll(false)
}

function flip(delta) {
  const now = performance.now()
  if (now < flipLock) return
  flipLock = now + 360
  const next = (viewing + delta + PROJECTS.length) % PROJECTS.length
  fillMeta(next)
}

function openContact() {
  const status = document.getElementById('copyStatus')
  status.textContent = ''
  if (typeof contact.showModal === 'function') contact.showModal()
}

function buildIndex() {
  indexGrid.innerHTML = PROJECTS.map((p, i) => `
    <button type="button" class="index__item" data-i="${i}">
      <small>${p.badge}</small>
      <strong>${p.name}</strong>
      <em>${p.category}</em>
    </button>`).join('')
}

async function bootApp() {
  buildIndex()
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1800))
      ])
    }
    api = await createRotunda(canvas, PROJECTS, {
      onPull(index) {
        fillMeta(index)
        lockScroll(true)
      },
      onArrive(index) {
        fillMeta(index)
        showStage()
      },
      onHover(index, x, y) {
        if (open || index == null) {
          tip.hidden = true
          return
        }
        const project = PROJECTS[index]
        tip.hidden = false
        tip.textContent = `${project.name} · ${project.badge}`
        tip.style.left = `${x}px`
        tip.style.top = `${y}px`
      },
      onFrame(t) {
        progressEl.style.height = `${Math.round(t * 100)}%`
        if (t > 0.84) depthLabel.textContent = 'Amber floor'
        else if (t > 0.08) depthLabel.textContent = 'Descending the shaft'
        else depthLabel.textContent = 'Mouth of the shaft'
        if (!open) {
          lede.classList.toggle('is-gone', t > 0.06)
          floorCopy.hidden = t < 0.84
        }
      },
      onReady() {
        boot.classList.add('is-done')
      }
    })
  } catch (err) {
    showFallback('This display needs WebGL2 to enter the rotunda. The venture list is below.')
    return
  }

  window.__rotunda = {
    get ready() { return api.ready },
    get screenCount() { return api.screenCount },
    get projectCount() { return api.projectCount },
    get glErrorCount() { return api.glErrorCount },
    get progress() { return api.progress },
    isOpen: () => api.isOpen() && open,
    nearestScreenPoint: () => api.nearestScreenPoint(),
    bufferSize: () => api.bufferSize(),
    pixelRatio: () => api.pixelRatio(),
    openProject: (i) => api.openProject(i),
    projects: PROJECTS.map((p) => p.name)
  }
}

let down = null
canvas.addEventListener('pointerdown', (e) => {
  if (e.target !== canvas) return
  down = { x: e.clientX, y: e.clientY }
})
window.addEventListener('pointerup', (e) => {
  if (!down || !api) return
  const dx = e.clientX - down.x
  const dy = e.clientY - down.y
  down = null
  if (dx * dx + dy * dy > 49) return
  api.clickAt(e.clientX, e.clientY)
})

document.getElementById('indexBtn').addEventListener('click', () => {
  indexEl.hidden = false
  document.getElementById('indexBtn').setAttribute('aria-expanded', 'true')
})
document.getElementById('indexClose').addEventListener('click', () => {
  indexEl.hidden = true
  document.getElementById('indexBtn').setAttribute('aria-expanded', 'false')
})
indexEl.addEventListener('click', (e) => {
  if (e.target === indexEl) {
    indexEl.hidden = true
    document.getElementById('indexBtn').setAttribute('aria-expanded', 'false')
  }
})
indexGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-i]')
  if (!btn || !api) return
  const i = Number(btn.dataset.i)
  indexEl.hidden = true
  document.getElementById('indexBtn').setAttribute('aria-expanded', 'false')
  if (open) fillMeta(i)
  else if (api.mode === 'wall') api.openProject(i)
})

document.getElementById('stageClose').addEventListener('click', () => {
  hideStage()
  api.closeScreen()
})
document.getElementById('nextBtn').addEventListener('click', () => flip(1))
document.getElementById('prevBtn').addEventListener('click', () => flip(-1))
document.getElementById('exploreBtn').addEventListener('click', () => {
  const block = document.getElementById('ventureCase')
  const show = block.hidden
  block.hidden = !show
  document.getElementById('exploreBtn').setAttribute('aria-expanded', show ? 'true' : 'false')
})
document.getElementById('buildBtn').addEventListener('click', openContact)
document.getElementById('stageBuild').addEventListener('click', openContact)
document.querySelector('.brand').addEventListener('click', (e) => {
  e.preventDefault()
  if (open) {
    hideStage()
    api.closeScreen()
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
})

document.getElementById('copyEmail').addEventListener('click', async () => {
  const status = document.getElementById('copyStatus')
  const email = 'founders@ritupinnovations.com'
  try {
    await navigator.clipboard.writeText(email)
    status.textContent = 'Copied.'
  } catch {
    status.textContent = 'Email is in the link above.'
  }
})

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (contact.open) return
    if (!indexEl.hidden) {
      indexEl.hidden = true
      document.getElementById('indexBtn').setAttribute('aria-expanded', 'false')
      return
    }
    if (open) {
      hideStage()
      api.closeScreen()
    }
    return
  }
  if (!open) return
  if (e.key === 'ArrowRight') { e.preventDefault(); flip(1) }
  if (e.key === 'ArrowLeft') { e.preventDefault(); flip(-1) }
})

let swipeX = 0
let swipeY = 0
stage.addEventListener('pointerdown', (e) => {
  swipeX = e.clientX
  swipeY = e.clientY
})
stage.addEventListener('pointerup', (e) => {
  if (e.target.closest('button, a')) return
  const dx = e.clientX - swipeX
  const dy = e.clientY - swipeY
  if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return
  flip(dx < 0 ? 1 : -1)
})

window.addEventListener('wheel', (e) => {
  if (!open) return
  e.preventDefault()
  if (Math.abs(e.deltaY) < 8 && Math.abs(e.deltaX) < 8) return
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) flip(e.deltaX > 0 ? 1 : -1)
  else flip(e.deltaY > 0 ? 1 : -1)
}, { passive: false })

bootApp()
