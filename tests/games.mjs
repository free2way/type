import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1270, height: 805 } })
page.on('pageerror', (e) => console.log(e))
await page.goto(pathToFileURL(resolve('TypePilot.html')).href)
for (const [kind, title] of [
  ['air', '飞行游戏'],
  ['farm', '打地鼠'],
]) {
  await page.getByText(title, { exact: true }).first().click()
  for (let i = 0; i < 6; i++) {
    await page.locator('.course button').nth(i).click()
    await page.waitForTimeout(240)
    await page.screenshot({ path: '/tmp/typepilot-' + kind + i + '.png' })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(200)
  await page.screenshot({ path: '/tmp/typepilot-' + kind + '-mobile.png', fullPage: true })
  await page.setViewportSize({ width: 1270, height: 805 })
}
await browser.close()
