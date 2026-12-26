import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const browser = await chromium.launch()
try {
  const p = await browser.newPage()
  p.on('pageerror', console.error)
  await p.goto(pathToFileURL(resolve('TypePilot.html')).href)
  await p.getByText('每日挑战', { exact: true }).click()
  async function snap(name, width = 1280, height = 800) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(350)
    await p.screenshot({ path: '/tmp/pilot-' + name + '.png', fullPage: true })
  }
  await snap('today')
  await snap('today-phone', 390, 844)
  for (const width of [320, 375, 430, 510, 650, 761, 824, 950, 1101, 1340, 1351, 1440]) {
    await p.setViewportSize({ width, height: 800 })
    const ok = await p.evaluate(() => {
      const nav = document.querySelector('nav').getBoundingClientRect()
      const tools = document.querySelector('.tools').getBoundingClientRect()
      return (
        document.documentElement.scrollWidth <= innerWidth &&
        (nav.top >= tools.bottom - 1 || nav.right <= tools.left)
      )
    })
    if (!ok) console.log('overflow at', width)
  }
  await p.getByText('开始挑战').click()
  await snap('quiz')
  await p.getByText('飞行游戏', { exact: true }).first().click()
  await p.getByText('听音射击').click()
  await snap('listen')
  await snap('listen-phone', 390, 844)
  await p.getByLabel('战机机库').click()
  await snap('hangar-phone', 390, 844)
  await snap('hangar')
} finally {
  await browser.close()
}
