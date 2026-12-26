import { test, expect } from '@playwright/test'
test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.word')).toHaveText('explore')
})
test('typing, mistakes, favorites, dictation and resume', async ({ page: p }) => {
  await expect(p.locator('.hint')).toHaveAttribute('data-code', 'KeyE')
  await p.keyboard.down('q')
  await expect(p.locator('.bad')).toHaveAttribute('data-code', 'KeyQ')
  await p.keyboard.up('q')
  await p.getByLabel('收藏单词').click()
  await p.keyboard.press('Tab')
  await expect(p.locator('.word')).toHaveText('·······')
  await p.keyboard.press('Tab')
  await p.locator('[data-code="KeyE"]').click()
  await p.keyboard.press('x')
  await p.keyboard.press('Backspace')
  await expect(p.locator('.typed')).toHaveText('e')
  await p.keyboard.type('xplore')
  await expect(p.locator('.word')).toHaveText('abundant')
  await p.reload()
  await expect(p.locator('.word')).toHaveText('abundant')
  await p.locator('.pick').click()
  await expect(p.locator('.bookChoices')).toContainText('错词本 1')
  await expect(p.locator('.bookChoices')).toContainText('我的收藏 1')
  await p.getByText('错词本', { exact: false }).click()
  await p.locator('.wordList button').first().click()
  await p.keyboard.type('explore')
  await expect(p.locator('dialog')).toContainText('完成 1 词')
})
test('IELTS search, compound words and last group', async ({ page: p }) => {
  await p.locator('.pick').click()
  await expect(p.locator('.bookChoices button').first()).toContainText(/5,?080/)
  await p.getByPlaceholder('查找英文或释义').fill('account for')
  await p.locator('.wordList button').first().click()
  await p.keyboard.type('account')
  await expect(p.locator('.hint')).toHaveAttribute('data-code', 'Space')
  await p.keyboard.type(' for')
  await expect(p.locator('.word')).not.toHaveText('account for')
  await p.locator('.pick').click()
  await p.getByLabel('选择分组').selectOption('253')
  await expect(p.locator('.wordList button')).toHaveCount(20)
  await p.locator('.wordList button').last().click()
  await p.keyboard.press('ArrowRight')
  await expect(p.locator('dialog')).toContainText('254')
})
test('speech and mute', async ({ page: p }) => {
  await p.evaluate(() => {
    Object.assign(window, { utterances: [] })
    speechSynthesis.speak = (m) => (window as any).utterances.push(m.text)
  })
  await p.getByLabel('朗读单词', { exact: true }).click()
  await p.getByTitle('朗读例句').click()
  await p.keyboard.press('ArrowRight')
  await p.getByLabel('关闭声音').click()
  await p.keyboard.press('ArrowRight')
  await expect
    .poll(() => p.evaluate(() => (window as any).utterances))
    .toEqual(['explore', "Let's explore the world together.", 'abundant'])
})
test('long text file import and completion', async ({ page: p }) => {
  await p.getByText('长文练习').click()
  await p.getByText('导入长文').click()
  await p.locator('input[type=file]').setInputFiles({
    name: 'test.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Test 1!\nLet’s go.'),
  })
  await p.getByText('开始练习').click()
  await expect(p.locator('.line')).toHaveText('Test 1!')
  await p.keyboard.type('Test 1!')
  await expect(p.locator('.line')).toHaveText("Let's go.")
  await p.reload()
  await p.getByText('长文练习').click()
  await expect(p.locator('.line')).toHaveText("Let's go.")
  await p.keyboard.type("Let's go.")
  await expect(p.locator('dialog')).toContainText('长文练习结束')
})
for (let i = 0; i < 6; i++)
  test('play mission ' + (i + 1) + ' to victory', async ({ page: p }) => {
    await p.getByText('飞行游戏').click()
    await p.locator('.levels button').nth(i).click()
    await p.getByText('开始游戏').click()
    await p.keyboard.press('Escape')
    await expect(p.getByText('已暂停')).toBeVisible()
    await p.getByText('继续游戏').click()
    await p.keyboard.down('ArrowLeft')
    await p.waitForTimeout(125)
    await p.keyboard.up('ArrowLeft')
    await expect(p.locator('.targetStrip')).toHaveText(/[A-Z]/)
    if (i === 0) await p.keyboard.press('q')
    const entered: string[] = []
    const end = Date.now() + 54000
    while (Date.now() < end && (await p.locator('.gameMenu').count()) === 0) {
      const [key] = await p.locator('.mobileFire button').allTextContents()
      if (key && key.length === 1) {
        entered.push(key)
        await p.keyboard.press(key.toLowerCase())
      }
      await p.waitForTimeout(100)
    }
    await expect(p.locator('h1')).toHaveText('关卡完成')
    if (i === 1) expect(entered.sort().join('')).toEqual('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    if (i === 0) {
      await p.locator('.reviewBtn').click()
      await p.keyboard.press('f')
      await expect(p.locator('dialog')).toContainText('复练完成')
    }
  })
test('standalone app works with no network', async ({ page: p }) => {
  const { pathToFileURL } = await import('node:url')
  const { resolve } = await import('node:path')
  await p.context().setOffline(true)
  await p.goto(pathToFileURL(resolve('TypePilot.html')).href)
  await expect(p.locator('.word')).toHaveText('explore')
  await expect(p.locator('.brand img')).toHaveJSProperty('complete', true)
  await expect(p.locator('.plane')).toHaveCSS('background-image', /data:image\/png/)
  await p.keyboard.type('explore')
  await expect(p.locator('.word')).toHaveText('abundant')
  await p.locator('.pick').click()
  await expect(p.locator('.bookChoices button').first()).toContainText(/5,?080/)
})
test('large pasted article, special characters and keyboard hints', async ({ page: p }) => {
  await p.getByText('长文练习').click()
  await p.getByText('导入长文').click()
  await p
    .locator('textarea')
    .fill('~Test: ' + String.fromCharCode(96) + '\n' + 'English text for a long article. '.repeat(4000))
  await p.getByText('开始练习').click()
  await expect(p.locator('.progress')).toContainText('4001')
  await expect(p.locator('[data-code="Backquote"]')).toHaveClass(/hint/)
  await p.locator('[data-code=ShiftLeft]').click()
  await p.locator('[data-code=Backquote]').click()
  await p.keyboard.type('Test: ' + String.fromCharCode(96))
  await expect(p.locator('.line')).toHaveText('English text for a long article.')
})
for (let i = 0; i < 6; i++)
  test('complete meadow ' + (i + 1), async ({ page: p }) => {
    await p.getByText('打地鼠').first().click()
    await p.locator('.meadowLevels button').nth(i).click()
    await p.getByText('开始游戏').click()
    await p.keyboard.press('Escape')
    await p.getByText('继续游戏').click()
    if (i === 0) await p.keyboard.press('q')
    const targets: string[] = []
    const end = Date.now() + 37000
    while (Date.now() < end && (await p.locator('.farm.playing').count())) {
      const t = await p
        .locator('.popUp:not(.fled):not(.bonked):not(.waiting) .moleLabel')
        .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))
      if (t[0]) {
        targets.push(t[0])
        await p.keyboard.type(t[0].toLowerCase(), { delay: 15 })
      }
      await p.waitForTimeout(65)
    }
    await expect(p.locator('.farm.won')).toHaveCount(1)
    if (i === 1) expect(targets.sort().join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    if (i >= 2) {
      expect(targets.filter((w) => w.length === 1)).toHaveLength([9, 26, 7, 6, 5, 4][i])
      expect(targets.filter((w) => w.length > 1)).toHaveLength([0, 0, 7, 9, 10, 12][i])
    }
    if (i === 0) {
      await p.locator('.reviewBtn').click()
      await p.keyboard.press('f')
      await expect(p.locator('dialog')).toContainText('复练完成')
      await p.getByText('返回结算').click()
      await p.getByText('下一关').click()
      await expect(p.locator('.meadowLevels button').nth(1)).toHaveAttribute('aria-pressed', 'true')
    }
  })
