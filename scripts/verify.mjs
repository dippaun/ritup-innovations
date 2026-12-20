import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173'
const outDir = process.env.PREVIEW_DIR || '/cursor/stores/bot/ritup-rotunda-previews'
fs.mkdirSync(outDir, { recursive: true })

const errors = []

function attach(page, label) {
  page.on('pageerror', (err) => errors.push(`${label} pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`${label} console: ${msg.text()}`)
  })
  page.on('requestfailed', (req) => {
    errors.push(`${label} requestfailed: ${req.url()} ${req.failure()?.errorText || ''}`)
  })
}

async function waitReady(page) {
  await page.waitForFunction(() => window.__rotunda && window.__rotunda.ready, null, { timeout: 30000 })
  await page.waitForFunction(() => {
    const boot = document.getElementById('boot')
    return boot && getComputedStyle(boot).visibility === 'hidden'
  })
  await page.waitForTimeout(400)
}

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist']
})

const desktop = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 2
})
const page = await desktop.newPage()
attach(page, 'desktop')
await page.goto(base, { waitUntil: 'networkidle' })
await waitReady(page)

const info = await page.evaluate(() => ({
  screens: window.__rotunda.screenCount,
  projects: window.__rotunda.projectCount,
  names: window.__rotunda.projects,
  buffer: window.__rotunda.bufferSize(),
  dpr: window.__rotunda.pixelRatio(),
  gl: window.__rotunda.glErrorCount,
  homizi: window.__rotunda.projects.includes('Homizi')
}))
console.log('INFO', JSON.stringify(info))

if (info.screens !== 180) errors.push(`screen count ${info.screens}`)
if (!info.homizi) errors.push('missing Homizi')
if (info.dpr !== 2) errors.push(`pixel ratio ${info.dpr}`)
if (info.buffer.w < 3000 || info.buffer.h < 1800) errors.push(`buffer ${info.buffer.w}x${info.buffer.h}`)
if (info.gl) errors.push(`gl errors ${info.gl}`)

await page.screenshot({ path: path.join(outDir, '01-rotunda-shaft.png') })

await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
await page.waitForFunction(() => window.__rotunda.progress > 0.97, null, { timeout: 8000 })
await page.waitForTimeout(700)
await page.screenshot({ path: path.join(outDir, '02-rotunda-amber-figure.png') })

await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForFunction(() => window.__rotunda.progress < 0.08, null, { timeout: 8000 })
await page.waitForTimeout(500)

const point = await page.evaluate(() => window.__rotunda.nearestScreenPoint())
console.log('CLICK', JSON.stringify(point))
if (!point) errors.push('no screen to click')
else {
  await page.mouse.click(point.x, point.y)
  await page.waitForFunction(() => window.__rotunda.isOpen(), null, { timeout: 15000 })
  await page.waitForTimeout(250)
  const venture = await page.locator('#ventureName').innerText()
  const badge = await page.locator('#ventureBadge').innerText()
  console.log('OPEN', badge, venture)
  if (!badge.toLowerCase().startsWith('trending')) errors.push(`badge ${badge}`)
  await page.screenshot({ path: path.join(outDir, '03-rotunda-pulled-project.png') })
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(450)
  const after = await page.locator('#ventureName').innerText()
  console.log('FLIP', after)
  if (after === venture) errors.push('flip did not change venture')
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
await phone.goto(base, { waitUntil: 'networkidle' })
await waitReady(phone)
const mobileInfo = await phone.evaluate(() => ({
  screens: window.__rotunda.screenCount,
  gl: window.__rotunda.glErrorCount,
  buffer: window.__rotunda.bufferSize()
}))
console.log('MOBILE', JSON.stringify(mobileInfo))
if (mobileInfo.gl) errors.push(`mobile gl ${mobileInfo.gl}`)
await phone.screenshot({ path: path.join(outDir, '04-rotunda-mobile.png') })

await browser.close()

if (errors.length) {
  console.error('FAILURES')
  errors.forEach((e) => console.error(e))
  process.exit(1)
}
console.log('VERIFY_OK')
