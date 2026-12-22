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
  await shot(page, 'v5-home-mypage-390.png')
  await collectBroken(page, 'home')

  // Check heading wrap on dress-up
  await clickByText(page, 'きせかえ')
  await page.evaluate(() => window.scrollTo(0, 0))
  await new Promise((r) => setTimeout(r, 1000))
  const titleInfo = await page.evaluate(() => {
    const h1 = [...document.querySelectorAll('h1')].find((el) =>
      (el.textContent || '').includes('きせかえ'),
    )
    if (!h1) return null
    const rect = h1.getBoundingClientRect()
    return {
      text: h1.textContent,
      height: rect.height,
      width: rect.width,
      lineHeight: getComputedStyle(h1).lineHeight,
      whiteSpace: getComputedStyle(h1).whiteSpace,
    }
  })
  console.log('dressup title', titleInfo)
  await shot(page, 'v5-dressup-studio-390.png')
  await collectBroken(page, 'dressup')

  await clickByText(page, 'ショップ')
  await page.evaluate(() => window.scrollTo(0, 0))
  await new Promise((r) => setTimeout(r, 700))
  await clickByText(page, '実績Ptガチャ')
  await new Promise((r) => setTimeout(r, 800))
  await shot(page, 'v5-shop-gacha-390.png')
  await collectBroken(page, 'shop')

  await clickByText(page, 'ランキング')
  await page.evaluate(() => window.scrollTo(0, 0))
  await new Promise((r) => setTimeout(r, 900))
  const podiumChars = await page.evaluate(() => {
    const names = [...document.querySelectorAll('button.text-center p')]
      .map((p) => p.textContent?.trim())
      .filter(Boolean)
    return names.slice(0, 6)
  })
  console.log('podium names sample', podiumChars)
  await shot(page, 'v5-ranking-podium-390.png')
  await collectBroken(page, 'ranking')
  await page.close()

  writeFileSync(
    `${OUT}/v5-console-errors.json`,
    JSON.stringify({ consoleErrors, brokenImgs, titleInfo, podiumChars }, null, 2),
  )
  console.log('brokenImgs', brokenImgs.length, brokenImgs)
  console.log('consoleErrors', consoleErrors.length, consoleErrors.slice(0, 8))
} finally {
  await browser.close()
}
