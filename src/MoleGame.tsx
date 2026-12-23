import { useEffect, useRef, useState } from 'react'
import { Clock3, Pause, Play, RotateCcw, Star, Target } from './icons'
import { Burrow, Critter, Mallet, Meadow } from './Meadow'
import { createRound, initialRound, meadows, type Mole } from './moleRound'
import { moleSound } from './sound'
import { useStore } from './storage'
import './mole.css'

type RecordBook = ({ best: number; cleared: boolean } | null)[]
type Props = { sound: boolean; blocked: boolean }

export function MoleGame(props: Props) {
  const { read, save } = useStore()
  const [level, setLevel] = useState(() => read('moleLevel', 0))
  const [records, setRecords] = useState(() => read<RecordBook>('moleRecords', []))
  function select(index: number) {
    setLevel(index)
    save('moleLevel', index)
  }
  function record(score: number, won: boolean) {
    const next = [...records]
    next[level] = {
      best: Math.max(score, records[level]?.best ?? 0),
      cleared: won || !!records[level]?.cleared,
    }
    setRecords(next)
    save('moleRecords', next)
  }
  return (
    <MoleBoard key={level} {...props} level={level} records={records} select={select} record={record} />
  )
}

function preview(level: number) {
  const words = [
    ['F', 'J', 'D'],
    ['Q', 'B', 'Y'],
    ['TH', 'IN', 'ER'],
    ['BEE', 'LEAF', 'SUN'],
  ][level]
  return [1, 3, 8].map(
    (hole, i): Mole => ({
      id: -i - 1,
      hole,
      word: words[i],
      typed: 0,
      gold: i === 2,
      left: 1,
      points: 0,
    }),
  )
}

function MoleBoard({
  level,
  sound,
  blocked,
  records,
  select,
  record,
}: Props & {
  level: number
  records: RecordBook
  select: (index: number) => void
  record: (points: number, won: boolean) => void
}) {
  const stage = meadows[level]
  const [state, set] = useState(() => initialRound(level))
  const audio = useRef(sound)
  audio.current = sound
  const [engine] = useState(() =>
    createRound(level, set, (cue) => {
      if (audio.current) moleSound(cue)
    }),
  )
  const { status, hits, remaining, score, combo, bestCombo, keys, errors, feedback, feedbackId } = state
  const idle = status === 'idle'
  const playing = status === 'playing'
  const paused = status === 'paused'
  const won = status === 'won'
  const ended = won || status === 'lost'
  const moles = idle ? preview(level) : state.moles
  const locked = moles.find((m) => m.typed && !m.points)
  const best = records[level]?.best ?? 0
  const last = level === meadows.length - 1
  const next = won && !last
  const action = next ? () => select(level + 1) : engine.start
  useEffect(() => {
    if (ended) record(score, won)
  }, [ended])
  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(engine.tick, 50)
    return () => clearInterval(timer)
  }, [playing, engine])
  useEffect(() => {
    if (blocked) engine.pause()
  }, [blocked, engine])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        blocked ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.repeat ||
        e.isComposing ||
        document.querySelector('dialog[open]')
      )
        return
      if (e.key === 'Escape' && (playing || paused)) {
        e.preventDefault()
        if (playing) engine.pause()
        else engine.start()
      } else if (playing && /^[a-z]$/i.test(e.key)) {
        e.preventDefault()
        engine.press(e.key.toUpperCase())
      } else if (
        !playing &&
        e.key === 'Enter' &&
        !document.activeElement?.matches('button:focus-visible')
      ) {
        e.preventDefault()
        action()
      }
    }
    function hide() {
      if (document.hidden) engine.pause()
    }
    window.addEventListener('keydown', key)
    window.addEventListener('blur', engine.pause)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('blur', engine.pause)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [engine, blocked, playing, paused, next])
  return (
    <main className="moleGame">
      <div className="meadowLevels" aria-label="打地鼠关卡">
        {meadows.map((item, i) => (
          <button
            key={i}
            disabled={playing && i !== level}
            aria-pressed={level === i}
            onClick={() => select(i)}
          >
            <b>0{i + 1}</b> {item.name}
            {records[i]?.cleared && <span aria-label="已通关">✓</span>}
          </button>
        ))}
      </div>
      <section className={'farm farm' + level + ' ' + status} aria-label="键盘打地鼠">
        <Meadow />
        {idle ? (
          <div className="farmTitle">
            <h1>打地鼠</h1>
            <p>
              {stage.skill}　·　{stage.seconds} 秒内击中 {stage.goal} 只
            </p>
          </div>
        ) : (
          <div className="farmHud">
            <span className={remaining <= 10000 ? 'urgent' : ''}>
              <Clock3 />
              {Math.ceil(remaining / 1000)}s
            </span>
            <span aria-label="命中目标">
              <Target />
              {hits} / {stage.goal}
            </span>
            <span aria-label="得分">
              <Star />
              {score}
            </span>
            <span className="streak" key={combo}>
              {combo} 连击
            </span>
            <button disabled={!playing} aria-label="暂停" onClick={engine.pause}>
              <Pause />
            </button>
            <div className="roundMeter">
              <div style={{ width: (100 * remaining) / stage.seconds / 1000 + '%' }} />
            </div>
          </div>
        )}
        <div className="burrows">
          {Array.from({ length: 9 }, (_, hole) => {
            const mole = moles.find((m) => m.hole === hole)
            return (
              <div className="moleHole" key={hole}>
                <Burrow />
                {mole && (
                  <div
                    key={mole.id}
                    className={
                      'popUp' +
                      (mole.points > 0 ? ' bonked' : mole.points < 0 ? ' fled' : '') +
                      (mole.gold ? ' golden' : '') +
                      (locked && locked !== mole && !mole.points ? ' waiting' : '')
                    }
                  >
                    <div className="critterClip">
                      <div className="critter">
                        <Critter gold={mole.gold} />
                        <div className="moleLabel" aria-label={mole.word}>
                          {[...mole.word].map((ch, i) => (
                            <span
                              key={i}
                              className={i < mole.typed ? 'matched' : i === mole.typed ? 'needed' : ''}
                            >
                              {ch}
                            </span>
                          ))}
                          {!idle && !mole.points && (
                            <i
                              style={{
                                width: (100 * mole.left) / stage.life + '%',
                                background: mole.left < 1250 ? '#e75433' : undefined,
                              }}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                    {(mole.points > 0 || (idle && hole === 1)) && <Mallet />}
                    {mole.points > 0 && (
                      <>
                        <div className="moleBurst" aria-hidden="true">
                          ✦
                        </div>
                        <strong className="molePoints">+{mole.points}</strong>
                      </>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        {idle && (
          <button className="farmStart" onClick={engine.start}>
            <Play fill="currentColor" />
            开始游戏
          </button>
        )}
        {playing && (
          <div key={feedbackId} className={'farmHint' + (feedback && state.missed ? ' missed' : '')}>
            {feedback ||
              (locked
                ? '继续输入 ' + locked.word.slice(locked.typed)
                : stage.count === 1
                  ? '按地鼠手中的字母挥锤'
                  : '任选一只，按顺序输入字母')}
          </div>
        )}
        {(paused || ended) && (
          <div className="farmOverlay">
            {won && (
              <div className="farmCelebration" aria-hidden="true">
                {Array.from({ length: 36 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      left: ((i * 41) % 99) + '%',
                      background: ['#ffed6a', '#ff774b', '#a5edff', '#fff8da'][i % 4],
                      animationDelay: 0.45 + (i % 9) * 0.08 + 's',
                      animationDuration: 1.1 + (i % 5) * 0.2 + 's',
                    }}
                  />
                ))}
              </div>
            )}
            <div className="farmResult">
              <small>
                第 {level + 1} 关　·　{stage.name}
              </small>
              <h2>{paused ? '已暂停' : won ? (last ? '丰收成功！' : '过关啦！') : '时间到！'}</h2>
              <p>
                击中 {hits} / {stage.goal} 只　·　得分 {score}
              </p>
              {ended && (
                <p>
                  最高连击 {bestCombo}　·　按键正确率{' '}
                  {keys ? Math.round(((keys - errors) * 100) / keys) : 0}%
                </p>
              )}
              <div>
                <button className="farmAgain" onClick={next ? engine.start : engine.reset}>
                  <RotateCcw />
                  {next ? '再玩本关' : '返回选关'}
                </button>
                <button className="farmStart" onClick={action}>
                  <Play fill="currentColor" />
                  {paused ? '继续游戏' : next ? '下一关' : '再玩一次'}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
      <div className="farmLegend">
        <span>
          <Star />
          本关最高 {best}
        </span>
        <span>{level < 2 ? '按对应字母挥锤' : '按顺序拼完即可挥锤'} · 金色双倍</span>
        <span>
          <kbd>Esc</kbd> 暂停 / 继续
        </span>
      </div>
      {playing && (
        <div className="farmKeys" aria-label="字母键盘">
          {['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((row) => (
            <div key={row}>
              {[...row].map((k) => (
                <button
                  key={k}
                  className={
                    moles.some((m) => !m.points && (!locked || locked === m) && m.word[m.typed] === k)
                      ? 'lit'
                      : ''
                  }
                  onClick={() => engine.press(k)}
                >
                  {k}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
