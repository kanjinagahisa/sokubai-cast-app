import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const OUT = '/opt/cursor/artifacts'
mkdirSync(OUT, { recursive: true })
const BASE = 'http://127.0.0.1:4173/'

const browser = await puppeteer.launch({
  executablePath: '/usr/local/bin/google-chrome',
  headless: true,
  protocolTimeout: 120000,
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
})

async function prep(width, height) {
  const page = await browser.newPage()
  page.on('dialog', async (d) => {
    console.log('dialog', d.message())
    await d.accept()
  })
  await page.setViewport({ width, height, deviceScaleFactor: 1 })
  await page.goto(BASE, { waitUntil: 'networkidle0' })
  await page.evaluate(() => localStorage.clear())
  await page.reload({ waitUntil: 'networkidle0' })
  await new Promise((r) => setTimeout(r, 500))
  // Force admin role in localStorage seed
  await page.evaluate(() => {
    const raw = localStorage.getItem('sokubai-cast-demo-v3')
    if (!raw) return
    const state = JSON.parse(raw)
    state.role = 'admin'
    state.clientPresentationMode = true
    state.settingsModalOpen = false
    localStorage.setItem('sokubai-cast-demo-v3', JSON.stringify(state))
  })
  await page.reload({ waitUntil: 'networkidle0' })
  await new Promise((r) => setTimeout(r, 1000))
  return page
}

try {
  let page = await prep(390, 844)
  await page.screenshot({ path: `${OUT}/v3-business-deck-390.png` })
  console.log('biz 390')
  await page.close()

  page = await prep(1440, 900)
  await page.screenshot({ path: `${OUT}/v3-business-deck-1440.png` })
  console.log('biz 1440')
  await page.close()

  // Login bonus modal via forcing click after scroll
  page = await prep(390, 844)
  await page.evaluate(() => {
    const raw = localStorage.getItem('sokubai-cast-demo-v3')
    const state = JSON.parse(raw)
    state.role = 'cast'
    state.clientPresentationMode = false
    state.castTab = 'home'
    localStorage.setItem('sokubai-cast-demo-v3', JSON.stringify(state))
  })
  await page.reload({ waitUntil: 'networkidle0' })
  await new Promise((r) => setTimeout(r, 600))
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) =>
      (b.textContent || '').includes('7日スタンプ帳'),
    )
    btn?.click()
  })
  await new Promise((r) => setTimeout(r, 700))
  await page.screenshot({ path: `${OUT}/v3-login-bonus-390.png` })
  console.log('login bonus')
  await page.close()
} finally {
  await browser.close()
}
