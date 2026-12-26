import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
  const p = await browser.newPage()
  await p.goto(pathToFileURL(resolve('TypePilot.html')).href)
  await p.getByText('长文练习').click()
  await p.getByText('导入长文').click()
  const line = '~Test: ' + String.fromCharCode(96)
  await p.locator('textarea').fill((line + '\n').repeat(4001))
  await p.getByText('开始练习').click()
  for (let i = 0; i < 12; i++) {
    await p.locator('[data-code=ShiftLeft]').click()
    await p.locator('[data-code=Backquote]').click()
    await p.keyboard.type(line.slice(1))
    await p.waitForFunction(
      (n) => document.querySelector('.progress b')?.textContent === String(n),
      i + 2,
      { timeout: 2500 },
    )
  }
  const state = await p.evaluate(() => JSON.parse(localStorage.getItem('typepilot.textSession')))
  assert.equal(state.stats.correct, 96)
  assert.equal(state.stats.total, 96)
  console.log('Rapid input', state.stats)
} finally {
  await browser.close()
}
