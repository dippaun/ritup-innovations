import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173/'
const outDir = '/cursor/stores/store-170ab97c-01c0-440a-bb62-948e3473f5e2/ritup-rotunda-v3-previews'
fs.mkdirSync(outDir, { recursive: true })
const errors = []

function attach(page, label) {
  page.on('pageerror', (err) => errors.push(`${label} pageerror: ${err.message}`))
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`${label} console: ${msg.text()}`) })
  page.on('requestfailed', (req) => errors.push(`${label} failed: ${req.url()} ${req.failure()?.errorText || ''}`))
}

async function ready(page) {
  await page.waitForFunction(() => window.__rotunda && window.__rotunda.ready, null, { timeout: 30000 })
  await page.waitForFunction(() => window.__rotunda.videosPlaying() >= 8, null, { timeout: 20000 })
  await page.waitForTimeout(400)
}

const browser = await chromium.launch({
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist']
})

const desktop = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 })
const page = await desktop.newPage()
attach(page, 'desktop')
await page.goto(base, { waitUntil: 'networkidle' })
await ready(page)

const info = await page.evaluate(() => ({
  screens: window.__rotunda.screenCount,
  buffer: window.__rotunda.bufferSize(),
  dpr: window.__rotunda.pixelRatio(),
  gl: window.__rotunda.glErrorCount,
  videos: window.__rotunda.videosPlaying(),
  bg: getComputedStyle(document.body).backgroundColor
}))
console.log('INFO', JSON.stringify(info))
if (info.screens !== 180) errors.push('screens ' + info.screens)
if (info.dpr !== 2) errors.push('dpr ' + info.dpr)
if (info.buffer.w < 3000) errors.push('buffer ' + info.buffer.w)
if (info.gl) errors.push('gl ' + info.gl)
if (info.videos < 8) errors.push('videos ' + info.videos)

await page.screenshot({ path: path.join(outDir, '01-top-down-well.png') })
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
await page.waitForFunction(() => window.__rotunda.progress > 0.96, null, { timeout: 12000 })
await page.waitForTimeout(500)
await page.screenshot({ path: path.join(outDir, '02-behind-figure.png') })

const point = await page.evaluate(() => window.__rotunda.nearestScreenPoint())
console.log('CLICK', JSON.stringify(point))
if (!point) errors.push('no screen')
else {
  await page.mouse.click(point.x, point.y)
  await page.waitForFunction(() => window.__rotunda.isOpen(), null, { timeout: 15000 })
  await page.waitForTimeout(250)
  const title = await page.locator('#dockTitle').innerText()
  console.log('OPEN', title)
  await page.screenshot({ path: path.join(outDir, '03-pulled-screen.png') })
  await page.evaluate(() => window.__rotunda.stepInside())
  await page.waitForFunction(() => window.__rotunda.isInside(), null, { timeout: 8000 })
  await page.waitForTimeout(700)
  const frame = page.frameLocator('#viewerFrame')
  await frame.locator('body').waitFor({ timeout: 8000 })
  await page.screenshot({ path: path.join(outDir, '04-step-inside-live.png') })
}

await desktop.close()

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true
})
const phone = await mobile.newPage()
attach(phone, 'mobile')
await phone.goto(base, { waitUntil: 'domcontentloaded' })
await ready(phone)
const mobileInfo = await phone.evaluate(() => ({
  screens: window.__rotunda.screenCount,
  gl: window.__rotunda.glErrorCount,
  videos: window.__rotunda.videosPlaying()
}))
console.log('MOBILE', JSON.stringify(mobileInfo))
if (mobileInfo.gl) errors.push('mobile gl')
if (mobileInfo.videos < 4) errors.push('mobile videos ' + mobileInfo.videos)
await phone.screenshot({ path: path.join(outDir, '05-mobile.png') })
await browser.close()

if (errors.length) {
  console.error('FAILURES')
  errors.forEach((e) => console.error(e))
  process.exit(1)
}
console.log('VERIFY_OK')
