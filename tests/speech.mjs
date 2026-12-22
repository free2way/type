import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
for (const engine of [chromium]) {
  const browser = await engine.launch({ headless: true })
  try {
    const p = await browser.newPage()
    await p.goto(pathToFileURL(resolve('TypePilot.html')).href)
    await p.waitForSelector('.word', { timeout: 4000 })
    await p.evaluate(() => {
      const play = speechSynthesis.speak.bind(speechSynthesis)
      window.log = []
      speechSynthesis.speak = (utterance) => {
        for (const name of ['start', 'end', 'error'])
          utterance.addEventListener(name, (e) =>
            window.log.push([e.type, e.error || '', utterance.text]),
          )
        play(utterance)
      }
    })
    await p.locator('.listen').click()
    await p.waitForTimeout(2200)
    console.log(
      engine.name(),
      await p.evaluate(() => ({ voices: speechSynthesis.getVoices().length, events: window.log })),
    )
  } finally {
    await browser.close()
  }
}
