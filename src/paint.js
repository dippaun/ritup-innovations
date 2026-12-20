/** Crisp Canvas2D product screens. 2048×1280, no photographic upscaling. */

export const TEX_W = 2048
export const TEX_H = 1280

const PAD = 64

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

function seed(n) {
  let a = (n + 1) * 9973
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function chrome(g, project, W, H) {
  g.fillStyle = project.bg
  g.fillRect(0, 0, W, H)

  // Fine hairline grid — 1 device pixel, not a blur.
  g.strokeStyle = 'rgba(255,255,255,0.035)'
  g.lineWidth = 1
  for (let x = PAD; x < W - PAD; x += 64) {
    g.beginPath()
    g.moveTo(x + 0.5, PAD)
    g.lineTo(x + 0.5, H - PAD)
    g.stroke()
  }

  text(g, project.category.toUpperCase(), PAD, 118, '600 28px Inter, sans-serif', project.accent)
  text(g, project.name, PAD, 188, '400 92px "Instrument Serif", Georgia, serif', project.fg)
  text(g, project.place, PAD, 248, '500 26px Inter, sans-serif', project.muted)

  // Badge
  const badge = project.badge
  g.font = '600 24px Inter, sans-serif'
  const bw = Math.ceil(g.measureText(badge).width) + 36
  const bx = W - PAD - bw
  rr(g, bx, 96, bw, 48, 24)
  g.fillStyle = project.accent
  g.fill()
  text(g, badge, bx + bw / 2, 120, '600 24px Inter, sans-serif', '#1A1208', 'center')
}

function bezel(g, project, W, H) {
  g.fillStyle = '#0C0B0A'
  g.fillRect(0, 0, W, 36)
  g.fillRect(0, H - 36, W, 36)
  g.fillRect(0, 0, 36, H)
  g.fillRect(W - 36, 0, 36, H)
  g.strokeStyle = project.accent
  g.lineWidth = 3
  g.strokeRect(37.5, 37.5, W - 75, H - 75)

  // Sharp playback track in the lower bezel. The shader draws the moving head.
  g.fillStyle = '#2A241C'
  g.fillRect(80, H - 22, W - 160, 8)
}

function metricRow(g, project, y) {
  const n = project.metrics.length
  const gap = 24
  const w = (2048 - PAD * 2 - gap * (n - 1)) / n
  project.metrics.forEach((m, i) => {
    const x = PAD + i * (w + gap)
    rr(g, x, y, w, 168, 18)
    g.fillStyle = 'rgba(255,255,255,0.035)'
    g.fill()
    g.lineWidth = 2
    g.strokeStyle = 'rgba(255,255,255,0.08)'
    g.stroke()
    text(g, m.v, x + 28, y + 68, '600 54px Inter, sans-serif', project.fg)
    text(g, m.l.toUpperCase(), x + 28, y + 122, '500 22px Inter, sans-serif', project.muted)
  })
}

function cards(g, project, y) {
  const items = project.items
  const gap = 22
  const w = (2048 - PAD * 2 - gap * (items.length - 1)) / items.length
  items.forEach((item, i) => {
    const x = PAD + i * (w + gap)
    rr(g, x, y, w, 520, 20)
    g.fillStyle = 'rgba(255,255,255,0.04)'
    g.fill()
    g.lineWidth = 2
    g.strokeStyle = 'rgba(255,255,255,0.08)'
    g.stroke()

    // Crisp diagram plate — vector, not a photograph.
    g.save()
    g.beginPath()
    rr(g, x + 18, y + 18, w - 36, 220, 12)
    g.clip()
    g.fillStyle = '#0A0908'
    g.fillRect(x + 18, y + 18, w - 36, 220)
    if (project.layout === 'rooms' || project.layout === 'parcels') drawPlan(g, x + 18, y + 18, w - 36, 220, project, i)
    else if (project.layout === 'agents') drawNodes(g, x + 18, y + 18, w - 36, 220, project, i)
    else if (project.layout === 'ledger') drawSpark(g, x + 18, y + 18, w - 36, 220, project, i)
    else if (project.layout === 'cloud') drawRegions(g, x + 30, y + 36, w - 60, 184, project, i)
    else if (project.layout === 'robot') drawRobot(g, x + 18, y + 18, w - 36, 220, project)
    else if (project.layout === 'energy') drawGrid(g, x + 18, y + 18, w - 36, 220, project, i)
    else if (project.layout === 'bio') drawQueue(g, x + 28, y + 36, w - 56, 184, project, i)
    else drawChat(g, x + 28, y + 28, w - 56, 200, project, i)
    g.restore()

    text(g, item.score.toUpperCase(), x + 24, y + 280, '600 22px Inter, sans-serif', project.accent)
    text(g, item.title, x + 24, y + 340, '600 32px Inter, sans-serif', project.fg)
    text(g, item.meta, x + 24, y + 392, '400 24px Inter, sans-serif', project.muted)
    text(g, item.price, x + 24, y + 460, '600 36px Inter, sans-serif', project.fg)
  })
}

function drawPlan(g, x, y, w, h, project, i) {
  g.strokeStyle = project.accent
  g.lineWidth = 3
  const m = 16
  g.strokeRect(x + m, y + m, w - m * 2, h - m * 2)
  g.beginPath()
  g.moveTo(x + w * 0.42, y + m)
  g.lineTo(x + w * 0.42, y + h - m)
  g.moveTo(x + m, y + h * 0.55)
  g.lineTo(x + w * 0.42, y + h * 0.55)
  g.moveTo(x + w * 0.42, y + h * 0.38)
  g.lineTo(x + w - m, y + h * 0.38)
  g.stroke()
  g.fillStyle = project.accent
  g.globalAlpha = 0.85
  g.fillRect(x + w * 0.5, y + h * 0.5, 14 + i * 4, 14)
  g.globalAlpha = 1
}

function drawNodes(g, x, y, w, h, project, i) {
  const pts = [
    [x + w * 0.2, y + h * 0.5],
    [x + w * 0.48, y + h * 0.28],
    [x + w * 0.48, y + h * 0.72],
    [x + w * 0.78, y + h * 0.5]
  ]
  g.strokeStyle = project.accent
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(pts[0][0], pts[0][1])
  g.lineTo(pts[1][0], pts[1][1])
  g.lineTo(pts[3][0], pts[3][1])
  g.moveTo(pts[0][0], pts[0][1])
  g.lineTo(pts[2][0], pts[2][1])
  g.lineTo(pts[3][0], pts[3][1])
  g.stroke()
  pts.forEach((p, idx) => {
    g.fillStyle = idx === i % 4 ? project.accent : '#F4F7FB'
    g.beginPath()
    g.arc(p[0], p[1], 10, 0, Math.PI * 2)
    g.fill()
  })
}

function drawSpark(g, x, y, w, h, project, i) {
  const rnd = seed(40 + i * 9)
  g.strokeStyle = project.accent
  g.lineWidth = 3
  g.beginPath()
  const steps = 18
  for (let s = 0; s < steps; s++) {
    const px = x + 16 + ((w - 32) * s) / (steps - 1)
    const py = y + h * 0.75 - rnd() * h * 0.5
    if (s === 0) g.moveTo(px, py)
    else g.lineTo(px, py)
  }
  g.stroke()
}

function drawRegions(g, x, y, w, h, project, i) {
  const rnd = seed(90 + i * 11)
  const count = 12
  const gap = 8
  const bw = (w - gap * (count - 1)) / count
  for (let n = 0; n < count; n++) {
    const bh = h * (0.28 + rnd() * 0.7)
    g.fillStyle = n % 4 === i % 4 ? project.accent : 'rgba(255,255,255,0.16)'
    g.fillRect(Math.round(x + n * (bw + gap)), Math.round(y + h - bh), Math.round(bw), Math.round(bh))
  }
}

function drawRobot(g, x, y, w, h, project) {
  g.strokeStyle = project.accent
  g.lineWidth = 3
  const cx = x + w * 0.5
  const cy = y + h * 0.58
  g.strokeRect(cx - 28, cy - 36, 56, 70)
  g.beginPath()
  g.arc(cx, cy - 58, 16, 0, Math.PI * 2)
  g.moveTo(cx, cy - 42)
  g.lineTo(cx, cy - 36)
  g.moveTo(cx - 28, cy - 10)
  g.lineTo(cx - 64, cy + 16)
  g.moveTo(cx + 28, cy - 10)
  g.lineTo(cx + 64, cy + 16)
  g.moveTo(cx - 12, cy + 34)
  g.lineTo(cx - 18, cy + 78)
  g.moveTo(cx + 12, cy + 34)
  g.lineTo(cx + 18, cy + 78)
  g.stroke()
}

function drawGrid(g, x, y, w, h, project, i) {
  g.strokeStyle = 'rgba(255,255,255,0.25)'
  g.lineWidth = 2
  const cols = 4
  const rows = 3
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = x + 20 + c * ((w - 40) / cols)
      const py = y + 20 + r * ((h - 40) / rows)
      if (c < cols - 1) {
        g.beginPath()
        g.moveTo(px, py)
        g.lineTo(px + (w - 40) / cols, py)
        g.stroke()
      }
      g.fillStyle = r + c === i ? project.accent : '#F6F1E4'
      g.beginPath()
      g.arc(px, py, 7, 0, Math.PI * 2)
      g.fill()
    }
  }
}

function drawQueue(g, x, y, w, h, project, i) {
  for (let r = 0; r < 4; r++) {
    const yy = y + r * (h / 4)
    g.fillStyle = r === i % 4 ? project.accent : 'rgba(255,255,255,0.14)'
    g.fillRect(x, yy + 8, w * (0.45 + ((r * 17) % 5) * 0.1), 14)
  }
}

function drawChat(g, x, y, w, h, project) {
  rr(g, x, y + 10, w * 0.72, 52, 10)
  g.fillStyle = 'rgba(255,255,255,0.08)'
  g.fill()
  rr(g, x + w * 0.28, y + 78, w * 0.72, 52, 10)
  g.fillStyle = project.accent
  g.globalAlpha = 0.9
  g.fill()
  g.globalAlpha = 1
  rr(g, x, y + 146, w * 0.6, 40, 10)
  g.fillStyle = 'rgba(255,255,255,0.08)'
  g.fill()
}

export function paintProject(project) {
  const canvas = document.createElement('canvas')
  canvas.width = TEX_W
  canvas.height = TEX_H
  const g = canvas.getContext('2d', { alpha: false, colorSpace: 'srgb' })
  g.imageSmoothingEnabled = false
  chrome(g, project, TEX_W, TEX_H)
  metricRow(g, project, 300)
  cards(g, project, 500)
  text(
    g,
    project.tagline,
    PAD,
    TEX_H - 78,
    '400 32px "Instrument Serif", Georgia, serif',
    project.muted
  )
  bezel(g, project, TEX_W, TEX_H)
  return canvas
}
