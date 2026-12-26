import { test, expect } from '@playwright/test'

// Drive the real simulation using a reproducible frame clock and known spelling deck.
// Layout, assets and normal animation timing are covered by flight.spec.ts.
test('all 70 fixed map and vocabulary combinations can reach the third phase and clear', async ({
  page,
}) => {
  await page.goto('/')
  const runs = await page.evaluate(async () => {
    const { createGame } = await import('/src/arcade.ts')
    const { mission, spelling } = await import('/src/mission.ts')
    const original = window.requestAnimationFrame
    let advance: FrameRequestCallback
    window.requestAnimationFrame = (fn) => {
      advance = fn
      return 0
    }
    let clears = 0
    try {
      for (let map = 0; map < 10; map++)
        for (let tier = 1; tier <= 7; tier++) {
          const task = mission(map, tier, 0)
          const deck = task.targets([])
          const keys = deck.map(spelling)
          if (keys.some((w) => !w) || new Set(keys).size !== keys.length) throw Error('invalid targets')
          if (
            (tier === 1 && keys.length !== 9) ||
            (tier === 2 && keys.length !== 26) ||
            (tier >= 5 && keys.some((w) => w.length === 1))
          )
            throw Error('wrong tier')
          const canvas = document.createElement('canvas')
          let hud: any
          let correct = 0
          const phases = new Set()
          const game = createGame(
            canvas,
            { ...task, targets: () => deck.slice() },
            (h: any) => {
              hud = h
              phases.add(h.phase)
            },
            () => {},
            {
              listening: false,
              ship: map % 4,
              paint: 0,
              retro: false,
              volume: () => false,
              rate: () => 1,
              mistakes: () => ({}),
              repeat: () => false,
              answer: (w: string, ok: boolean) => {
                if (!ok) throw Error('target missed ' + w)
                correct++
              },
            },
          )
          // Clip the offscreen canvas to avoid rasterizing thousands of test frames.
          const ctx = canvas.getContext('2d')!
          ctx.beginPath()
          ctx.rect(0, 0, 1, 1)
          ctx.clip()
          game.setStatus('playing')
          let now = performance.now()
          let fired = 0
          for (let j = 0; j < 1800 && hud.status === 'playing'; j++) {
            if (task.reverse) {
              if (fired === correct && fired < keys.length && (!j || j % 4 === 0)) {
                const before = hud
                for (const ch of keys[fired]) game.fire(ch)
                if (before !== hud) fired++
              }
            } else if (hud.keys[0]) game.fire(hud.keys[0])
            advance!((now += 40))
          }
          game.stop()
          if (hud.status !== 'won' || correct !== keys.length || phases.size !== 4)
            throw Error(JSON.stringify({ map, tier, hud, correct, phases: [...phases] }))
          clears++
        }
    } finally {
      window.requestAnimationFrame = original
    }
    return clears
  })
  expect(runs).toBe(70)
})
