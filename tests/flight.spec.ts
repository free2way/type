import { test, expect, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
async function open(p: Page) {
  await p.goto('/')
  await p.getByText('飞行游戏').click()
  await p.getByLabel('关闭声音').click()
  await expect(p.locator('.mapList button')).toHaveCount(10)
}
async function shoot(p: Page, count: number) {
  const words: string[] = []
  for (let i = 0; i < count; i++) {
    const target = p.locator('.targetStrip span').first()
    await target.waitFor({ state: 'attached', timeout: 5500 })
    const word = (await target.textContent())!
    words.push(word)
    await p.keyboard.type(word.toLowerCase())
    await expect(p.locator('.hud span b').nth(1)).toHaveText(new RegExp('^' + (i + 1) + '( |$)'))
  }
  return words
}
test('offline art, all ten maps, difficulty and retro remembered', async ({ page: p }) => {
  await p.context().setOffline(true)
  await p.goto(pathToFileURL(resolve('TypePilot.html')).href)
  await p.getByText('飞行游戏').click()
  await expect(p.locator('.mapList img')).toHaveCount(10)
  expect(
    await p.locator('.mapList img').evaluateAll(async (imgs) =>
      Promise.all(
        imgs.map(async (el) => {
          const img = el as HTMLImageElement
          await img.decode()
          return img.naturalWidth > 1000 && img.src.startsWith('data:image/jpeg')
        }),
      ),
    ),
  ).toEqual(Array(10).fill(true))
  await p.locator('.mapList button').last().click()
  await p.getByLabel('英语难度').selectOption('1')
  await p.getByLabel('画面风格').selectOption('1')
  await p.reload()
  await expect(p.locator('.pixel h1')).toHaveText('外星母舰')
  await expect(p.locator('.missionText')).toContainText('基准排')
  await p.getByText('开始游戏').click()
  await expect(p.locator('.targetStrip')).toHaveText('F')
  await p.keyboard.press('Shift')
  await expect(p.locator('.useBomb')).toBeDisabled()
  await p.keyboard.press('Escape')
  await p.getByLabel('画面风格').selectOption('0')
  await expect(p.locator('.painted h1')).toHaveText('外星母舰')
  await p.getByText('每日挑战').click()
  await expect(p.getByText('开始挑战')).toBeVisible()
})
test('same computer duel uses identical targets, settles without changing personal data', async ({
  page: p,
}) => {
  await open(p)
  await p.getByLabel('玩法').selectOption('3')
  await p.getByText('开始游戏').click()
  await p.keyboard.press('q')
  const one = await shoot(p, 9)
  await p.getByText('二号玩家开始').click()
  const two = await shoot(p, 9)
  expect(two).toEqual(one)
  await expect(p.locator('h1')).toHaveText('二号玩家胜出')
  await expect(p.locator('.missionText')).toContainText('100%')
  expect(await p.evaluate(() => localStorage.getItem('typepilot.training'))).toBeNull()
})
test('wrong word rematch, one item forms three boss phases', async ({ page: p }) => {
  await p.goto('/')
  await p.locator('.word').waitFor()
  await p.keyboard.type('qq')
  await p.getByText('飞行游戏').click()
  await p.getByLabel('玩法').selectOption('2')
  await p.getByText('开始游戏').click()
  for (let n = 1; n <= 3; n++) {
    await expect(p.locator('.machine')).toHaveAttribute('data-phase', String(n))
    await expect(p.locator('.targetStrip')).toHaveText('EXPLORE')
    await p.keyboard.type('explore')
  }
  await expect(p.locator('h1')).toHaveText('关卡完成')
})
test('legacy wins unlock three boss waves and gold livery', async ({ page: p }) => {
  await open(p)
  await p.evaluate(() => localStorage.setItem('typepilot.wins', '[0,1,2]'))
  await p.reload()
  await p.getByLabel('玩法').selectOption('4')
  await p.getByText('开始游戏').click()
  await shoot(p, 9)
  await expect(p.locator('h1')).toHaveText('关卡完成')
  await p.getByLabel('战机机库').click()
  await p.locator('.pilotBadges summary').click()
  await p.getByText('鎏金', { exact: true }).click()
  await expect(p.getByText('鎏金', { exact: true })).toHaveAttribute('aria-pressed', 'true')
})
test('survival advances, drops, awards combo, pauses without losing progress', async ({ page: p }) => {
  await open(p)
  await p.getByLabel('玩法').selectOption('1')
  await p.getByText('开始游戏').click()
  await shoot(p, 10)
  await expect(p.locator('.machine')).toHaveAttribute('data-wave', '2')
  await expect(p.locator('.machine')).not.toHaveAttribute('data-drops', '0')
  await expect(p.locator('.buff')).toContainText('双倍')
  await p.keyboard.press('Escape')
  await p.getByText('继续游戏').click()
  await expect(p.locator('.machine')).toHaveAttribute('data-wave', '2')
  await p.keyboard.press('Escape')
  await p.getByText('结束结算').click()
  await expect(p.locator('h1')).toHaveText('生存结算')
  await p.reload()
  await expect(p.locator('.combo b')).not.toHaveText('0')
})
test('master mode presents only hints and supports Tab', async ({ page: p }) => {
  await p.goto('/')
  await p.getByText('飞行游戏').click()
  await p.evaluate(() => {
    speechSynthesis.speak = (m) => {
      ;(window as any).hint = m.text
    }
  })
  await p.getByLabel('英语难度').selectOption('7')
  await p.getByText('开始游戏').click()
  await expect(p.locator('.earKeys button')).toHaveCount(26)
  await expect(p.locator('.targetStrip')).toHaveCount(0)
  await p.keyboard.press('Tab')
  const word = await p.evaluate(() => (window as any).hint)
  await p.keyboard.type(word.replace(/[^a-z]/gi, ''))
  await expect(p.locator('.hud')).toContainText('1 / 10')
})
