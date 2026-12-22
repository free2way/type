import { useEffect, useRef, useState } from 'react'
import { Heart, Pause, Play, RotateCcw } from './icons'
import { createGame, H, stages, W, type Hud } from './arcade'
import type { Options } from './library'
import { useStore } from './storage'
import { books } from './words'
import { tone } from './sound'
import './game.css'

const prompts = books[0].words.filter((w) => /^[a-z]{3,6}$/.test(w.en)).map((w) => w.en)
const labels = { idle: '飞行中队', paused: '已暂停', won: '关卡完成', lost: '挑战结束', playing: '' }
export function Game({ opts, blocked }: { opts: Options; blocked: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const game = useRef<ReturnType<typeof createGame> | null>(null)
  const sound = useRef(opts.sound)
  sound.current = opts.sound
  const { read, save } = useStore()
  const [level, select] = useState(() => read('level', 0))
  const [wins, setWins] = useState(() => read<number[]>('wins', []))
  const [hud, set] = useState<Hud>({ score: 0, kills: 0, hp: 5, goal: 10, keys: [], status: 'idle' })
  useEffect(() => {
    save('level', level)
    const engine = createGame(
      ref.current!,
      level,
      prompts,
      (next) => {
        set(next)
        if (next.status === 'won') {
          const cleared = read<number[]>('wins', [])
          if (cleared.includes(level)) return
          const updated = [...cleared, level]
          save('wins', updated)
          setWins(updated)
        }
      },
      (s) => {
        if (sound.current) tone(s)
      },
    )
    game.current = engine
    return () => engine.stop()
  }, [level, read, save])
  useEffect(() => {
    if (blocked) game.current?.pause()
  }, [blocked])
  const { status, score, hp, kills, goal } = hud
  const running = status === 'playing'
  return (
    <main className="arcade">
      <div className="levels">
        {stages.map((name, i) => (
          <button
            key={i}
            className={level === i ? 'chosen' : ''}
            disabled={running && i !== level}
            onClick={() => select(i)}
          >
            <b>0{i + 1}</b> {name}
            {wins.includes(i) && <span aria-label="已通关"> ✓</span>}
          </button>
        ))}
      </div>
      <div className="machine">
        <div className="hud">
          <span className="hearts" aria-label={hp + ' 点生命'}>
            {Array.from({ length: 5 }, (_, i) => (
              <Heart key={i} fill={i < hp ? '#ff754c' : '#445464'} />
            ))}
          </span>
          <span>
            得分 <b>{String(score).padStart(5, '0')}</b>
          </span>
          <span>
            击落{' '}
            <b>
              {kills} / {goal}
            </b>
          </span>
          <button
            disabled={!running && status !== 'paused'}
            onClick={() => (running ? game.current?.pause() : game.current?.setStatus('playing'))}
            aria-label={running ? '暂停' : '恢复'}
          >
            {running ? <Pause /> : <Play />}
          </button>
        </div>
        <div className="screen">
          <canvas
            width={W}
            height={H}
            ref={ref}
            aria-label="飞行射击游戏"
            onPointerMove={(e) => {
              if (!e.buttons) return
              const r = e.currentTarget.getBoundingClientRect()
              game.current?.move(((e.clientX - r.left) * W) / r.width)
            }}
          />
          {!running && (
            <div className="gameMenu">
              <div className="mission">★　MISSION 0{level + 1}　★</div>
              <h1>{labels[status]}</h1>
              <p>
                {status === 'idle'
                  ? [
                      '基准键练习 · 击落 10 架敌机',
                      '全键盘练习 · 击落 14 架敌机',
                      '雅思拼词 · 击落 9 架敌机',
                    ][level]
                  : '击落 ' + kills + ' 架　·　得分 ' + score}
              </p>
              <div>
                {status === 'paused' && (
                  <button
                    className="restart"
                    onClick={() => game.current?.setStatus('idle')}
                    aria-label="返回关卡"
                  >
                    <RotateCcw />
                  </button>
                )}
                <button
                  className="primary"
                  onClick={() => {
                    if (status === 'won' && level < 2) select(level + 1)
                    else game.current?.setStatus('playing')
                  }}
                >
                  <Play fill="currentColor" />
                  {status === 'won' && level < 2
                    ? '下一关'
                    : status === 'idle'
                      ? '开始游戏'
                      : status === 'paused'
                        ? '继续游戏'
                        : '再玩一次'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="controls">
        {running && (
          <div className="mobileFire">
            {hud.keys.map((k) => (
              <button key={k} onClick={() => game.current?.fire(k)}>
                {k}
              </button>
            ))}
            <button onClick={() => game.current?.fire(' ')}>开火</button>
          </div>
        )}
        <span>
          <kbd>A–Z</kbd> 按敌机红色字母发射追踪弹
        </span>
        <span>
          <kbd>Space</kbd> 连射
        </span>
        <span>
          <kbd>↑ ↓ ← →</kbd> 移动
        </span>
        <span>
          <kbd>Esc</kbd> 暂停
        </span>
      </div>
    </main>
  )
}
