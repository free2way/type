import { test, expect, type Page } from '@playwright/test'

const log = (p: Page) => p.evaluate(() => JSON.parse(localStorage.getItem('typepilot.training') ?? '{}'))
const tab = (p: Page, label: string) => p.locator('nav').getByText(label).click()
async function date(p: Page, day: number) {
  await p.clock.setFixedTime(new Date(2026, 0, 3 + day, 12))
  if (day) await p.reload()
}
test.beforeEach(async ({ page: p }) => {
  await date(p, 0)
  await p.goto('/')
  await expect(p.locator('.word')).toHaveText('explore')
})

test('schedule advances after due reviews, resets after a miss, and graduates', async ({ page: p }) => {
  await p.keyboard.type('qexplore')
  const start = (await log(p)).days[0]
  await tab(p, '每日挑战')
  await expect(p.getByText('0 项到期')).toBeVisible()
  expect((await log(p)).cards.explore).toEqual({ stage: 0, due: start + 1 })
  for (const [i, d] of [1, 4, 5, 8, 15, 29, 59].entries()) {
    await date(p, d)
    await p.getByText('开始复习').click()
    await expect(p.locator('.recall .word')).toHaveText('·······')
    if (i === 1) await p.keyboard.press('q')
    await p.keyboard.type('explore')
    await expect(p.locator('.daily')).toBeVisible()
    const card = (await log(p)).cards.explore
    if (i === 6) expect(card).toBeUndefined()
    else expect(card).toEqual({ stage: [1, 0, 1, 2, 3, 4][i], due: start + [4, 5, 8, 15, 29, 59][i] })
  }
})
test('daily prioritizes mistakes, resumes at the correct item, pays once and rolls over locally', async ({
  page: p,
}) => {
  await p.keyboard.type('qexplore')
  await tab(p, '每日挑战')
  await date(p, 1)
  await p.getByText('开始挑战').click()
  const words = (await log(p)).plan.words
  expect(words[0]).toBe('explore')
  expect(new Set(words).size).toBe(10)
  for (const [i, word] of words.entries()) {
    if (i === 4) {
      await p.reload()
      await expect(p.locator('.ticks')).toContainText('4 / 10')
      await p.getByText('继续挑战').click()
    }
    await expect(p.locator('.recall .word')).toHaveText(word)
    await p.keyboard.type(word)
    await expect.poll(async () => (await log(p)).plan.index, { intervals: [100] }).toBe(i + 1)
  }
  await p.reload()
  await expect(p.locator('.daily h1')).toHaveText('今日挑战已完成')
  expect((await log(p)).coins).toBe(22)
  await expect(p.locator('.week .learned')).toHaveCount(2)
  await expect(p.locator('.loghead b')).toHaveText('2')
  await date(p, 2)
  await expect(p.locator('.ticks')).toContainText('0 / 10')
  await date(p, 3)
  await expect(p.locator('.loghead b')).toHaveText('0')
})
test('hangar purchases are affordable, permanent and equipped once', async ({ page: p }) => {
  for (let i = 0; i < 15; i++) {
    const current = await p.locator('.word').textContent()
    await p.keyboard.type(current!)
    await expect(p.locator('.word')).not.toHaveText(current!)
  }
  await tab(p, '飞行游戏')
  await p.getByLabel('战机机库').click()
  await expect(p.locator('.wallet')).toContainText('30 金币')
  const button = (i: number) => p.locator('.airframe button').nth(i)
  await expect(button(2)).toBeDisabled()
  await button(1).click()
  expect((await log(p)).coins).toBe(0)
  await button(0).click()
  await button(1).click()
  await p.reload()
  await expect(p.getByLabel('战机机库')).toContainText('蓝隼')
  expect(await log(p)).toMatchObject({ ship: 1, owned: [0, 1], coins: 0 })
})
test('blind listening round, replay, mixed words and letters, separate scores', async ({ page: p }) => {
  await p.evaluate(() => {
    Object.assign(window, { spoken: [] })
    speechSynthesis.speak = (m) => (window as any).spoken.push(m.text)
  })
  const heard = () => p.evaluate(() => (window as any).spoken as string[])
  await tab(p, '飞行游戏')
  await p.getByText('听音射击').click()
  await p.locator('.levels button').nth(2).click()
  await p.getByText('开始游戏').click()
  await expect(p.locator('.targetStrip')).toHaveCount(0)
  await expect(p.locator('.earKeys button')).toHaveCount(26)
  await p.keyboard.press('Tab')
  const first = (await heard())[0]
  expect(await heard()).toEqual([first, first])
  await p.keyboard.press(first === 'Q' ? 'a' : 'q')
  for (let i = 0; i < 14; i++) {
    await expect.poll(async () => (await heard()).length, { intervals: [75] }).toBe(i + 2)
    await p.keyboard.type((await heard())[i + 1].toLowerCase())
  }
  await expect(p.locator('h1')).toHaveText('关卡完成')
  expect((await heard()).filter((w) => w.length > 1)).toHaveLength(7)
  // Target 5 is an elite scout with one bonus coin for the quick hit.
  expect((await log(p)).coins).toBe(22)
  expect((await log(p)).cards[first.toLowerCase()].stage).toBe(0)
  expect(await p.evaluate(() => JSON.parse(localStorage.getItem('typepilot.listeningWins')!))).toEqual([
    2,
  ])
  await p.getByText('拼写射击').click()
  await expect(p.locator('.combo b')).toHaveText('0')
})
test('listening pauses on speech error, mute and opening the hangar', async ({ page: p }) => {
  await tab(p, '飞行游戏')
  await p.getByText('听音射击').click()
  await p.getByLabel('关闭声音').click()
  await expect(p.getByText('开始游戏')).toBeDisabled()
  await p.getByLabel('开启声音').click()
  await p.evaluate(() => {
    speechSynthesis.speak = (m) => m.dispatchEvent(new Event('error'))
  })
  await p.getByText('开始游戏').click()
  await expect(p.locator('.missionText')).toContainText('朗读失败')
  await p.evaluate(() => {
    speechSynthesis.speak = () => {}
  })
  await p.getByText('继续游戏').click()
  await p.getByLabel('战机机库').click()
  await p.keyboard.press('Escape')
  await expect(p.getByText('已暂停')).toBeVisible()
  await p.getByText('继续游戏').click()
  await p.getByLabel('关闭声音').click()
  await expect(p.getByText('继续游戏')).toBeDisabled()
  await expect(p.locator('.hearts')).toHaveAttribute('aria-label', '5 点生命')
})

test('migrates legacy mistakes and isolates copied daily progress per user', async ({ page: p }) => {
  await p.evaluate(() => localStorage.setItem('typepilot.errors', JSON.stringify(['explore'])))
  await p.reload()
  await tab(p, '每日挑战')
  await expect(p.getByText('1 项到期')).toBeVisible()
  await p.getByText('开始挑战').click()
  await expect(p.locator('.recall .word')).toHaveText('explore')
  await p.keyboard.type('explore')
  await expect(p.locator('.recall .loghead b')).toContainText('2 / 10')
  await p.keyboard.press('Escape')
  await p.locator('.accountButton').click()
  await p.getByText('创建账号', { exact: true }).click()
  await p.locator('[name=username]').fill('测试飞行员')
  await p.locator('[name=pin]').fill('3245')
  await p.locator('[name=confirm]').fill('3245')
  await p.locator('.copyGuest input').check()
  await p.getByText('创建并登录').click()
  await expect(p.locator('.accountButton')).toHaveText('测试飞行员')
  await expect(p.locator('.ticks')).toContainText('1 / 10')
  await p.getByText('继续挑战').click()
  await p.keyboard.type((await log(p)).plan.words[1])
  await expect(p.locator('.recall .loghead b')).toContainText('3 / 10')
  await p.reload()
  await expect(p.locator('.ticks')).toContainText('2 / 10')
  await p.locator('.accountButton').click()
  await p.getByText('退出登录', { exact: true }).click()
  await expect(p.locator('.ticks')).toContainText('1 / 10')
})
