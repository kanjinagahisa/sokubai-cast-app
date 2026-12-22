import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const OUT = '/opt/cursor/artifacts'
mkdirSync(OUT, { recursive: true })
const BASE = 'http://127.0.0.1:4173/'
const consoleErrors = []

const browser = await puppeteer.launch({
  executablePath: '/usr/local/bin/google-chrome',
  headless: true,
  protocolTimeout: 120000,
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
})

async function freshPage(width, height) {
  const page = await browser.newPage()
  page.setDefaultTimeout(20000)
  page.on('pageerror', (err) => consoleErrors.push(String(err)))
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('dialog', async (d) => {
    await d.dismiss()
  })
  await page.setViewport({ width, height, deviceScaleFactor: 1 })
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.evaluate(() => localStorage.clear())
  await page.reload({ waitUntil: 'networkidle0', timeout: 60000 })
  await page.waitForFunction(() => document.body.innerText.includes('ソクバイ'), {
    timeout: 15000,
  })
  await new Promise((r) => setTimeout(r, 600))
  return page
}

async function shot(page, name) {
  const path = `${OUT}/${name}`
  await page.screenshot({ path, fullPage: false })
  console.log('wrote', path)
}

async function clickByText(page, includes) {
  const handle = await page.evaluateHandle((needle) => {
    const nodes = [...document.querySelectorAll('button, a, [role="button"]')]
    return (
      nodes.find((el) => (el.textContent || '').replace(/\s+/g, '').includes(needle)) ||
      null
    )
  }, includes.replace(/\s+/g, ''))
  const el = handle.asElement()
  if (!el) return false
  await el.click()
  await new Promise((r) => setTimeout(r, 700))
  return true
}

try {
  let page = await freshPage(390, 844)
  await shot(page, 'v3-home-mypage-390.png')

  // Login stamp sheet
  await clickByText(page, 'ログインボーナス')
  await new Promise((r) => setTimeout(r, 500))
  await shot(page, 'v3-login-bonus-390.png')
  await clickByText(page, '閉じる')

  // Attendance cards visible
  await page.evaluate(() => window.scrollTo(0, 520))
  await new Promise((r) => setTimeout(r, 300))
  await shot(page, 'v3-attendance-bonus-390.png')

  // Dress-up studio (avatar at top)
  await page.evaluate(() => window.scrollTo(0, 0))
  await clickByText(page, 'きせかえ')
  await page.evaluate(() => window.scrollTo(0, 0))
  await new Promise((r) => setTimeout(r, 800))
  await shot(page, 'v3-dressup-studio-390.png')

  // Shop tabs
  await clickByText(page, 'ショップ')
  await page.evaluate(() => window.scrollTo(0, 0))
  await new Promise((r) => setTimeout(r, 700))
  await clickByText(page, '実績Pt限定')
  await new Promise((r) => setTimeout(r, 500))
  await shot(page, 'v3-shop-390.png')

  // Business deck via settings
  await page.evaluate(() => {
    document.querySelector('button[aria-label="設定"]')?.dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    )
  })
  await new Promise((r) => setTimeout(r, 500))
  await clickByText(page, '管理者・商談')
  await new Promise((r) => setTimeout(r, 900))
  await clickByText(page, '商談プレゼンモード')
  await new Promise((r) => setTimeout(r, 1000))
  await shot(page, 'v3-business-deck-390.png')
  await page.close()

  // Desktop
  page = await freshPage(1440, 900)
  await shot(page, 'v3-home-mypage-1440.png')
  await page.evaluate(() => {
    document.querySelector('button[aria-label="設定"]')?.dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    )
  })
  await new Promise((r) => setTimeout(r, 400))
  await clickByText(page, '管理者・商談')
  await new Promise((r) => setTimeout(r, 800))
  await clickByText(page, '商談プレゼンモード')
  await new Promise((r) => setTimeout(r, 1000))
  await shot(page, 'v3-business-deck-1440.png')
  await page.close()
} finally {
  writeFileSync(
    `${OUT}/v3-console-errors.json`,
    JSON.stringify({ count: consoleErrors.length, errors: consoleErrors }, null, 2),
  )
  console.log('console errors', consoleErrors.length, consoleErrors)
  await browser.close()
}
