import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const demos = [
  'homizi.html',
  'sabarmati-crest.html',
  'solano.html',
  'aeroforce.html',
  'eclose.html',
  'molt.html',
  'night-shift.html',
  'kinetix.html',
  'verve-bio.html',
  'helios-grid.html',
  'chroma.html',
  'aether-cloud.html'
]
const outDir = '/workspace/public/videos'
const rawDir = '/tmp/rotunda-raw'
fs.mkdirSync(outDir, { recursive: true })
fs.mkdirSync(rawDir, { recursive: true })

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: 'inherit' })
    p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(cmd + ' ' + code))))
  })
}

const browser = await chromium.launch({
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader']
})

for (let i = 0; i < demos.length; i++) {
  const n = String(i + 1).padStart(2, '0')
  const context = await browser.newContext({
    viewport: { width: 960, height: 540 },
    recordVideo: { dir: rawDir, size: { width: 960, height: 540 } }
  })
  const page = await context.newPage()
  await page.goto('http://127.0.0.1:8099/demos/' + demos[i], { waitUntil: 'networkidle' })
  await page.evaluate(() => new Promise((resolve) => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const start = performance.now()
    const dur = 5200
    function frame(now) {
      const t = Math.min(1, (now - start) / dur)
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      window.scrollTo(0, max * e)
      if (t < 1) requestAnimationFrame(frame)
      else resolve()
    }
    requestAnimationFrame(frame)
  }))
  const video = page.video()
  await page.close()
  await context.close()
  const webm = await video.path()
  const mp4 = path.join(outDir, `demo-${n}.mp4`)
  await run('ffmpeg', [
    '-y', '-ss', '0.4', '-t', '6', '-i', webm,
    '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
    '-crf', '28', '-preset', 'veryfast', '-movflags', '+faststart',
    '-vf', 'scale=960:540',
    mp4
  ])
  const poster = path.join(outDir, `poster-${n}.jpg`)
  await run('ffmpeg', ['-y', '-ss', '0.2', '-i', mp4, '-frames:v', '1', '-q:v', '3', poster])
  const kb = Math.round(fs.statSync(mp4).size / 1024)
  console.log(`demo-${n}.mp4 ${kb} KB`)
  if (kb > 520) {
    await run('ffmpeg', [
      '-y', '-i', mp4, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
      '-b:v', '420k', '-maxrate', '520k', '-bufsize', '800k',
      '-movflags', '+faststart', mp4 + '.tmp.mp4'
    ])
    fs.renameSync(mp4 + '.tmp.mp4', mp4)
    console.log(`  recompressed ${Math.round(fs.statSync(mp4).size / 1024)} KB`)
  }
}

await browser.close()
console.log('RECORD_OK')
