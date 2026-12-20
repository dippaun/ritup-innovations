/** Full-bleed photographic screens. 2048×1280, distinct layouts, no shared wireframe card. */
import { LOOK } from './look.js'

export const TEX_W = 2048
export const TEX_H = 1280

function cover(g, img, x, y, w, h, focusX = 0.5, focusY = 0.45) {
  const ir = img.width / img.height
  const r = w / h
  let dw, dh, dx, dy
  if (ir > r) {
    dh = h
    dw = h * ir
    dx = x - (dw - w) * focusX
    dy = y
  } else {
    dw = w
    dh = w / ir
    dx = x
    dy = y - (dh - h) * focusY
  }
  g.drawImage(img, dx, dy, dw, dh)
}

function rr(g, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  g.beginPath()
  g.moveTo(x + radius, y)
  g.arcTo(x + w, y, x + w, y + h, radius)
  g.arcTo(x + w, y + h, x, y + h, radius)
  g.arcTo(x, y + h, x, y, radius)
  g.arcTo(x, y, x + w, y, radius)
  g.closePath()
}

function text(g, str, x, y, font, color, align) {
  g.font = font
  g.fillStyle = color
  g.textAlign = align || 'left'
  g.textBaseline = 'middle'
  g.fillText(str, Math.round(x), Math.round(y))
}

function scrim(g, W, H, look, dir) {
  const grd = dir === 'left'
    ? g.createLinearGradient(0, 0, W * 0.72, 0)
    : g.createLinearGradient(0, H * 0.2, 0, H)
  grd.addColorStop(0, look.panel)
  grd.addColorStop(0.55, 'rgba(0,0,0,0.15)')
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, W, H)
}

function metricsRow(g, project, x, y, w, color, muted) {
  const n = project.metrics.length
  const gap = 18
  const cw = (w - gap * (n - 1)) / n
  project.metrics.forEach((m, i) => {
    const mx = x + i * (cw + gap)
    text(g, m.v, mx, y, '600 42px Inter, sans-serif', color)
    text(g, m.l.toUpperCase(), mx, y + 40, '500 18px Inter, sans-serif', muted)
  })
}

function frame(g, look, W, H) {
  g.fillStyle = '#070605'
  g.fillRect(0, 0, W, 18)
  g.fillRect(0, H - 18, W, 18)
  g.fillRect(0, 0, 18, H)
  g.fillRect(W - 18, 0, 18, H)
  g.strokeStyle = look.accent
  g.lineWidth = 3
  g.strokeRect(18.5, 18.5, W - 37, H - 37)
  g.fillStyle = 'rgba(0,0,0,0.55)'
  g.fillRect(80, H - 14, W - 160, 6)
}

function skinEstate(g, project, look, img, W, H) {
  cover(g, img, 0, 0, W, H, 0.55, 0.4)
  g.fillStyle = look.grade
  g.fillRect(0, 0, W, H)
  const grd = g.createLinearGradient(0, H * 0.35, 0, H)
  grd.addColorStop(0, 'rgba(0,0,0,0)')
  grd.addColorStop(1, 'rgba(0,0,0,0.78)')
  g.fillStyle = grd
  g.fillRect(0, 0, W, H)
  text(g, project.badge.toUpperCase(), 72, 90, '600 22px Inter, sans-serif', look.accent)
  text(g, project.name, 72, H - 250, '400 108px "Instrument Serif", Georgia, serif', look.ink)
  text(g, project.tagline, 72, H - 170, '400 32px "Instrument Serif", Georgia, serif', look.ink)
  metricsRow(g, project, 72, H - 110, W - 144, look.ink, look.accent)
}

function skinCobalt(g, project, look, img, W, H) {
  cover(g, img, 760, 0, W - 760, H, 0.5, 0.4)
  g.fillStyle = look.panel
  g.fillRect(0, 0, 820, H)
  const edge = g.createLinearGradient(720, 0, 980, 0)
  edge.addColorStop(0, look.panel)
  edge.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = edge
  g.fillRect(720, 0, 260, H)
  text(g, project.category.toUpperCase(), 64, 120, '600 22px Inter, sans-serif', look.accent)
  text(g, project.name, 64, 240, '400 92px "Instrument Serif", Georgia, serif', look.ink)
  const words = project.tagline
  text(g, words.slice(0, 42), 64, 360, '400 28px Inter, sans-serif', look.ink)
  project.metrics.forEach((m, i) => {
    const y = 480 + i * 110
    text(g, m.v, 64, y, '600 48px Inter, sans-serif', look.ink)
    text(g, m.l.toUpperCase(), 64, y + 42, '500 18px Inter, sans-serif', look.accent)
  })
}

function skinCinema(g, project, look, img, W, H) {
  g.fillStyle = '#050505'
  g.fillRect(0, 0, W, H)
  cover(g, img, 0, 120, W, H - 240, 0.5, 0.42)
  g.fillStyle = look.grade
  g.fillRect(0, 120, W, H - 240)
  g.fillStyle = '#050505'
  g.fillRect(0, 0, W, 120)
  g.fillRect(0, H - 120, W, 120)
  text(g, project.badge.toUpperCase(), W / 2, 58, '600 22px Inter, sans-serif', look.accent, 'center')
  text(g, project.name, W / 2, H - 78, '400 64px "Instrument Serif", Georgia, serif', look.ink, 'center')
  text(g, project.place.toUpperCase(), W / 2, 148, '600 20px Inter, sans-serif', '#FFFFFF', 'center')
}

function skinEmerald(g, project, look, img, W, H) {
  cover(g, img, 0, 0, W, H, 0.62, 0.35)
  g.fillStyle = look.grade
  g.fillRect(0, 0, W, H)
  rr(g, W - 560, 70, 470, 280, 8)
  g.fillStyle = look.panel
  g.fill()
  const hero = project.metrics[0]
  text(g, hero.v, W - 520, 170, '600 92px Inter, sans-serif', look.accent)
  text(g, hero.l.toUpperCase(), W - 520, 250, '500 22px Inter, sans-serif', look.ink)
  text(g, project.name, 72, H - 220, '400 100px "Instrument Serif", Georgia, serif', look.ink)
  text(g, project.category.toUpperCase(), 72, H - 140, '600 22px Inter, sans-serif', look.accent)
}

function skinEditorial(g, project, look, img, W, H) {
  cover(g, img, 0, 0, W, H, 0.5, 0.4)
  g.fillStyle = look.grade
  g.globalCompositeOperation = 'multiply'
  g.fillRect(0, 0, W, H)
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = look.panel
  g.globalAlpha = 0.88
  g.fillRect(0, 0, 780, H)
  g.globalAlpha = 1
  text(g, project.category.toUpperCase(), 64, 140, '600 20px Inter, sans-serif', look.accent)
  const name = project.name
  text(g, name, 64, 280, '400 86px "Instrument Serif", Georgia, serif', look.ink)
  text(g, project.tagline, 64, 420, '400 28px Inter, sans-serif', look.ink)
  project.stack.forEach((s, i) => {
    text(g, s.toUpperCase(), 64, 560 + i * 48, '600 22px Inter, sans-serif', look.accent)
  })
}

function skinGold(g, project, look, img, W, H) {
  cover(g, img, 0, 0, W, H, 0.5, 0.38)
  const veil = g.createLinearGradient(0, 0, 0, H)
  veil.addColorStop(0, 'rgba(0,0,0,0.25)')
  veil.addColorStop(0.4, 'rgba(0,0,0,0.05)')
  veil.addColorStop(1, look.panel)
  g.fillStyle = veil
  g.fillRect(0, 0, W, H)
  text(g, project.badge.toUpperCase(), W / 2, 160, '600 22px Inter, sans-serif', look.accent, 'center')
  text(g, project.name, W / 2, 280, '400 120px "Instrument Serif", Georgia, serif', look.ink, 'center')
  text(g, project.tagline, W / 2, 390, '400 30px "Instrument Serif", Georgia, serif', look.ink, 'center')
  const n = project.metrics.length
  const cw = 280
  const total = n * cw
  const x0 = (W - total) / 2
  project.metrics.forEach((m, i) => {
    const x = x0 + i * cw
    rr(g, x + 16, H - 250, cw - 32, 130, 18)
    g.fillStyle = 'rgba(0,0,0,0.45)'
    g.fill()
    g.lineWidth = 2
    g.strokeStyle = look.accent
    g.stroke()
    text(g, m.v, x + cw / 2, H - 200, '600 40px Inter, sans-serif', look.ink, 'center')
    text(g, m.l.toUpperCase(), x + cw / 2, H - 155, '500 16px Inter, sans-serif', look.accent, 'center')
  })
}

const SKINS = {
  estate: skinEstate,
  cobalt: skinCobalt,
  cinema: skinCinema,
  emerald: skinEmerald,
  editorial: skinEditorial,
  gold: skinGold
}

export async function loadImages() {
  const base = import.meta.env.BASE_URL
  const files = [...new Set(Object.values(LOOK).map((l) => l.file))]
  const map = {}
  await Promise.all(files.map((file) => new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => { map[file] = img; resolve() }
    img.onerror = () => reject(new Error('Missing photograph ' + file))
    img.src = base + 'images/projects/' + file
  })))
  return map
}

export function paintProject(project, images) {
  const look = LOOK[project.id]
  const img = images[look.file]
  const canvas = document.createElement('canvas')
  canvas.width = TEX_W
  canvas.height = TEX_H
  const g = canvas.getContext('2d', { alpha: false, colorSpace: 'srgb' })
  g.imageSmoothingEnabled = true
  g.imageSmoothingQuality = 'high'
  g.fillStyle = look.panel
  g.fillRect(0, 0, TEX_W, TEX_H)
  const draw = SKINS[look.skin] || skinEstate
  draw(g, project, look, img, TEX_W, TEX_H)
  frame(g, look, TEX_W, TEX_H)
  return canvas
}
