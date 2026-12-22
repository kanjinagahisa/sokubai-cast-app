import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const OUT = '/opt/cursor/artifacts'
mkdirSync(OUT, { recursive: true })
const BASE = 'http://127.0.0.1:4173/'
const consoleErrors = []
const brokenImgs = []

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
  await new Promise((r) => setTimeout(r, 900))
  return page
}

async function collectBroken(page, label) {
  const bad = await page.evaluate(() =>
    [...document.images]
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.src),
  )
  for (const src of bad) brokenImgs.push(`${label}: ${src}`)
  return bad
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
  await new Promise((r) => setTimeout(r, 800))
  return true
}

try {
  let page = await freshPage(390, 844)
  await shot(page, 'v4-home-mypage-390.png')
  await collectBroken(page, 'home')

  await clickByText(page, 'きせかえ')
  await page.evaluate(() => window.scrollTo(0, 0))
  await new Promise((r) => setTimeout(r, 1000))
  await shot(page, 'v4-dressup-studio-390.png')
  await collectBroken(page, 'dressup')

  // Try SSR demo
  await clickByText(page, '豪華SSRコーデを試着')
  await new Promise((r) => setTimeout(r, 1200))
  await shot(page, 'v4-dressup-ssr-demo-390.png')
  await collectBroken(page, 'ssr-demo')

  await clickByText(page, 'ショップ')
  await page.evaluate(() => window.scrollTo(0, 0))
  await new Promise((r) => setTimeout(r, 900))
  await shot(page, 'v4-shop-390.png')
  await collectBroken(page, 'shop')

  await clickByText(page, 'ランキング')
  await page.evaluate(() => window.scrollTo(0, 0))
  await new Promise((r) => setTimeout(r, 900))
  await shot(page, 'v4-ranking-390.png')
  await collectBroken(page, 'ranking')

  // Business deck
  await page.evaluate(() => {
    document.querySelector('button[aria-label="設定"]')?.dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    )
  })
  await new Promise((r) => setTimeout(r, 500))
  await clickByText(page, '管理者・商談')
  await new Promise((r) => setTimeout(r, 1000))
  await clickByText(page, '商談プレゼンモード')
  await new Promise((r) => setTimeout(r, 1200))
  await shot(page, 'v4-business-deck-390.png')
  await collectBroken(page, 'business')
  await page.close()

  // Desktop home
  page = await freshPage(1280, 800)
  await shot(page, 'v4-home-mypage-1280.png')
  await collectBroken(page, 'home-desktop')
  await page.close()

  writeFileSync(
    `${OUT}/v4-console-errors.json`,
    JSON.stringify({ consoleErrors, brokenImgs }, null, 2),
  )
  console.log('brokenImgs', brokenImgs.length, brokenImgs)
  console.log('consoleErrors', consoleErrors.length, consoleErrors.slice(0, 10))
} finally {
  await browser.close()
}
