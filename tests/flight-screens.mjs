import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
  const p = await browser.newPage({ viewport: { width: 1320, height: 850 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.context().setOffline(true)
  await p.goto(pathToFileURL(resolve('TypePilot.html')).href)
  await p.getByText('飞行游戏').click()
  await p.mouse.move(0, 0)
  const snap = async (name, w = 1320, h = 850) => {
    await p.setViewportSize({ width: w, height: h })
    await p.waitForTimeout(420)
    await p.screenshot({ path: '/tmp/pilot-' + name + '.jpg', fullPage: true, quality: 91 })
  }
  await snap('hd')
  await snap('sm', 390, 844)
  for (const w of [320, 375, 390, 431, 640, 745, 768, 820, 880, 960, 1024, 1280, 1440]) {
    await p.setViewportSize({ width: w, height: 768 })
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
      console.log('overflow', w)
  }
  for (let i = 0; i < 10; i++) {
    await p.locator('.mapList button').nth(i).click()
    await p.waitForTimeout(260)
    await p.locator('.screen').screenshot({ path: '/tmp/sky' + i + '.jpg' })
  }
  await p.getByLabel('英语难度').selectOption('1')
  await p.getByLabel('关闭声音').click()
  await p.getByText('开始游戏').click()
  await snap('action', 1280, 800)
  const end = Date.now() + 25000
  for (let i = 0; i < 6; i++) {
    assert.ok(Date.now() < end)
    const letter = await p.locator('.mobileFire button').first().textContent()
    if (letter.length === 1) await p.keyboard.press(letter.toLowerCase())
    else i--
    await p.waitForTimeout(400)
  }
  await p.waitForSelector('.machine[data-phase="1"]', { timeout: 5000 })
  await p.waitForTimeout(600)
  await snap('boss', 1280, 800)
  await snap('small-boss', 390, 844)
  console.log('errors', errors)
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
