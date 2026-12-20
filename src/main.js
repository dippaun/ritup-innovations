import './style.css'
import { SITES } from './sites.js'
import { createRotunda } from './rotunda.js'

const canvas = document.getElementById('view')
const stats = document.getElementById('stats')
const credo = document.getElementById('credo')
const dock = document.getElementById('dock')
const pills = document.getElementById('pills')
const vindex = document.getElementById('vindex')
const viewer = document.getElementById('viewer')
const frame = document.getElementById('viewerFrame')
const viewerName = document.getElementById('viewerName')

let api = null
let site = 0
let viewing = false

function pad(n) { return String(n).padStart(2, '0') }

function showDock(index) {
  site = index
  const s = SITES[index]
  document.getElementById('dockCount').textContent = `${pad(index + 1)} — 12`
  document.getElementById('dockTitle').textContent = s.name
  document.getElementById('dockSub').textContent = s.sub
  document.getElementById('dockQuote').textContent = `“${s.quote}”`
  dock.hidden = false
  pills.hidden = false
  credo.classList.add('is-hidden')
  document.documentElement.classList.add('is-locked')
  vindex.querySelectorAll('button').forEach((b, i) => b.classList.toggle('is-on', i === index))
}

function hideDock() {
  dock.hidden = true
  pills.hidden = true
  credo.classList.remove('is-hidden')
  if (!viewing) document.documentElement.classList.remove('is-locked')
}

function openViewer(index) {
  site = index
  const s = SITES[index]
  viewing = true
  viewer.hidden = false
  viewerName.textContent = s.name
  frame.src = import.meta.env.BASE_URL + 'demos/' + s.demo
  document.documentElement.classList.add('is-locked')
}

function closeViewer() {
  viewing = false
  viewer.hidden = true
  frame.src = 'about:blank'
  if (api && api.isOpen()) document.documentElement.classList.add('is-locked')
  else document.documentElement.classList.remove('is-locked')
}

vindex.innerHTML = SITES.map((s, i) => `<button type="button" data-i="${i}">${s.name}</button>`).join('')
vindex.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-i]')
  if (!btn || !api) return
  api.openSite(Number(btn.dataset.i))
})

document.getElementById('hangBack').addEventListener('click', () => { hideDock(); api.closeScreen() })
document.getElementById('stepInside').addEventListener('click', () => openViewer(site))
document.getElementById('stepInside2').addEventListener('click', () => openViewer(site))
document.getElementById('viewerBack').addEventListener('click', closeViewer)
document.getElementById('viewerPrev').addEventListener('click', () => openViewer((site + SITES.length - 1) % SITES.length))
document.getElementById('viewerNext').addEventListener('click', () => openViewer((site + 1) % SITES.length))
document.querySelector('.brand').addEventListener('click', (e) => {
  e.preventDefault()
  if (viewing) closeViewer()
  if (api && api.isOpen()) { hideDock(); api.closeScreen() }
  window.scrollTo({ top: 0, behavior: 'smooth' })
})

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (viewing) { closeViewer(); return }
    if (api && api.isOpen()) { hideDock(); api.closeScreen() }
  }
})

let down = null
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY } })
window.addEventListener('pointerup', (e) => {
  if (!down || !api) return
  const dx = e.clientX - down.x
  const dy = e.clientY - down.y
  down = null
  if (dx * dx + dy * dy > 49) return
  api.clickAt(e.clientX, e.clientY)
})

async function boot() {
const rotunda = await createRotunda(canvas, {
  onPull(index) { showDock(index) },
  onArrive(index) { showDock(index) },
  onClosed() { hideDock() },
  onFrame(t, fps) {
    const depth = (t * 28).toFixed(1)
    stats.textContent = `${fps} FPS | DEPTH ${depth} M | 180 SCREENS`
  },
  onReady() {}
})
api = rotunda
window.__rotunda = {
  get ready() { return api.ready },
  get screenCount() { return api.screenCount },
  get progress() { return api.progress },
  get glErrorCount() { return api.glErrorCount },
  get mode() { return api.mode },
  videosPlaying: () => api.videosPlaying(),
  isOpen: () => api.mode === 'open',
  isInside: () => viewing,
  nearestScreenPoint: () => api.nearestScreenPoint(),
  bufferSize: () => api.bufferSize(),
  pixelRatio: () => api.pixelRatio(),
  openSite: (i) => api.openSite(i),
  stepInside: () => openViewer(api.activeSite >= 0 ? api.activeSite : 0),
  sites: SITES.map((s) => s.name)
}
}
boot()
