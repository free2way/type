import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  CalendarCheck,
  Check,
  ArrowRight,
  Volume2,
  Flame,
  Coins,
  History,
  Eye,
  Plane,
  ChevronLeft,
} from './icons'
import { localDay, formatDay, due, gloss, streak, bonus, useTraining, useLog } from './training'
import type { Options } from './library'
import { Keyboard } from './Keyboard'
import { tone, speak, stopSpeech } from './sound'
import './daily.css'

type Run = { kind: 'daily' | 'review'; day: number; words: string[]; index: number; start: number }
export function Daily({ opts, blocked, fly }: { opts: Options; blocked: boolean; fly: () => void }) {
  const train = useTraining()
  const data = useLog()
  const [day, setDay] = useState(localDay)
  const [run, setRun] = useState<Run | null>(null)
  const pending = due(data, day)
  const plan = train.plan(day)
  const complete = plan.index === plan.words.length
  const next = Object.values(data.cards)
    .filter((x) => x.due > day)
    .sort((a, b) => a.due - b.due)[0]
  useEffect(() => {
    function refresh() {
      const now = localDay()
      if (day !== now) {
        setRun(null)
        setDay(now)
      }
    }
    const timer = setInterval(refresh, 15000)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [day])
  useEffect(() => {
    if (!run || run.index < run.words.length) return
    const id = setTimeout(() => setRun(null), 3000)
    return () => clearTimeout(id)
  }, [run])
  function launch(daily: boolean) {
    if (daily) train.start(day)
    const batch = daily ? train.snapshot().plan : { day, words: pending, index: 0 }
    if (!batch) return
    setRun({ ...batch, kind: daily ? 'daily' : 'review', start: batch.index })
  }
  if (run && run.index < run.words.length)
    return (
      <Recall
        opts={opts}
        blocked={blocked}
        run={run}
        close={() => setRun(null)}
        forward={() => {
          const nextDay = localDay()
          if (nextDay !== day) {
            setDay(nextDay)
            setRun(null)
            return
          }
          const key = run.words[run.index]
          if (run.kind === 'daily') {
            train.completeDaily(day, run.index, key)
            const saved = train.snapshot().plan
            if (!saved || saved.day !== day) {
              setRun(null)
              return
            }
            setRun({ ...run, ...saved })
          } else {
            train.study(key, true)
            setRun({ ...run, index: run.index + 1 })
          }
        }}
      />
    )
  const progress = streak(data.days, day)
  return (
    <main className="daily">
      <div className="loghead">
        <span>
          <CalendarCheck />
          {formatDay(day)}
        </span>
        <div>
          <Flame /> 连续学习 <b>{progress}</b> 天
        </div>
        <button onClick={fly} title="前往飞行游戏，打开机库">
          <Coins />
          {data.coins} 金币 <ArrowRight />
        </button>
      </div>
      <section className="ticket">
        <div className="dailyDetails">
          <div className="dateTag">TYPEPILOT　/　DAILY FLIGHT</div>
          <h1>{complete ? '今日挑战已完成' : '每日挑战'}</h1>
          <p>
            {complete
              ? '已领取 ' + bonus + ' 金币，明天再来挑战。'
              : '完成 10 项拼写，获得 ' + bonus + ' 金币。到期错题优先。'}
          </p>
          <div className="ticks" aria-label="每日进度">
            {plan.words.map((w, i) => (
              <i key={w} className={i < plan.index ? 'done' : ''} />
            ))}
            <b>{plan.index} / 10</b>
          </div>
          {complete ? (
            <button className="primary" onClick={fly}>
              <Plane />
              前往飞行游戏
            </button>
          ) : (
            <button className="primary" onClick={() => launch(true)}>
              {plan.index ? '继续挑战' : '开始挑战'}
              <ArrowRight />
            </button>
          )}
        </div>
        <div className="travelArt" />
      </section>
      <section className="flightLog">
        <div>
          <h2>近七天学习记录</h2>
          <p>完成一次练习即可点亮当天记录。</p>
        </div>
        <div className="week">
          {Array.from({ length: 7 }, (_, i) => {
            const d = day + i - 6,
              learned = data.days.includes(d)
            return (
              <div key={d} title={formatDay(d) + (learned ? ' · 已练习' : ' · 未练习')}>
                <i className={learned ? 'learned' : ''}>
                  {learned ? <Check /> : new Date(d * 86400000).getUTCDate()}
                </i>
                <small>
                  {i === 6 ? '今天' : '周' + '日一二三四五六'[new Date(d * 86400000).getUTCDay()]}
                </small>
              </div>
            )
          })}
        </div>
      </section>
      <section className="reviewRow">
        <div>
          <h2>
            <History />
            间隔复习 <b>{pending.length} 项到期</b>
          </h2>
          <p>
            {pending.length
              ? '回忆拼写，答错的项目明天再练。'
              : next
                ? '下次复习在 ' + formatDay(next.due) + '。'
                : '今天没有到期的错题。'}
          </p>
        </div>
        {pending.length > 0 && (
          <button className="secondary" onClick={() => launch(false)}>
            开始复习 <ArrowRight />
          </button>
        )}
      </section>
      <details>
        <summary>查看复习计划 · {Object.keys(data.cards).length} 项</summary>
        <p>首次答错后次日复习。按期答对后，间隔依次延长至 3、7、14、30 天。全部通过后移出计划。</p>
        <div className="upcoming">
          {Object.entries(data.cards)
            .sort((a, b) => a[1].due - b[1].due)
            .map(([key, card]) => (
              <div key={key}>
                <b>{key}</b>
                <span>{gloss(key)}</span>
                <small>{card.due <= day ? '已到期' : formatDay(card.due)}</small>
              </div>
            ))}
        </div>
      </details>
      {run && (
        <div className="toast" role="status">
          {run.kind === 'daily'
            ? '今日挑战完成，已获得 ' + bonus + ' 金币'
            : '已复习 ' + (run.index - run.start) + ' 项'}
        </div>
      )}
    </main>
  )
}

function Recall({
  opts,
  blocked,
  run,
  close,
  forward,
}: {
  opts: Options
  blocked: boolean
  run: Run
  close: () => void
  forward: () => void
}) {
  const train = useTraining()
  const word = run.words[run.index]
  const [count, setCount] = useState(0)
  const [visible, reveal] = useState(run.kind === 'daily')
  const [hit, setHit] = useState({ code: '', bad: false })
  const [failed, fail] = useState(false)
  const timer = useRef(0)
  const done = count === word.length
  function listen() {
    if (!opts.sound) return
    fail(false)
    speak(word.length === 1 ? word.toUpperCase() : word, opts.rate, () => fail(true))
  }
  useEffect(() => {
    fail(false)
    if (opts.auto && !blocked) listen()
    return () => {
      stopSpeech()
      clearTimeout(timer.current)
    }
  }, [run.index, blocked, opts.sound, opts.auto])
  useEffect(() => {
    if (!done || blocked) return
    const id = setTimeout(() => {
      setCount(0)
      setHit({ code: '', bad: false })
      reveal(run.kind === 'daily')
      forward()
    }, 360)
    return () => clearTimeout(id)
  }, [done, blocked])
  function press(key: string, code: string) {
    if (blocked || done) return
    if (key === 'Escape') {
      close()
      return
    }
    if (key === 'Backspace') {
      setCount(Math.max(0, count - 1))
      return
    }
    if (key.length !== 1) return
    if (key === ' ' && word[count] !== ' ') {
      listen()
      return
    }
    const bad = key.toLowerCase() !== word[count]
    if (bad) train.mistake(word)
    else setCount(count + 1)
    if (opts.sound && opts.click) tone(bad ? 'miss' : count + 1 === word.length ? 'win' : 'click')
    setHit({ code, bad })
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setHit({ code: '', bad: false }), 220)
  }
  useLayoutEffect(() => {
    function key(e: KeyboardEvent) {
      if (blocked || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.repeat) return
      if (e.key.length === 1 || e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault()
        press(e.key, e.code)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <main className="recall">
      <div className="loghead">
        <button onClick={close}>
          <ChevronLeft />
          返回
        </button>
        <b>
          {run.kind === 'daily' ? '每日挑战' : '间隔复习'}　{run.index + 1} / {run.words.length}
        </b>
        <button onClick={() => reveal(!visible)}>
          <Eye />
          {visible ? '隐藏拼写' : '查看拼写'}
        </button>
      </div>
      <div className="scene">
        <div className="art plane" />
        <div className="art peaks" />
        <div className="prompt">
          <div
            className={'word ' + (hit.bad ? 'wrong' : '')}
            style={{ '--factor': Math.min(1, 7.5 / word.length) } as React.CSSProperties}
          >
            {[...word].map((ch, i) => (
              <span key={i} className={i < count ? 'typed' : i === count ? 'cursor' : ''}>
                {visible || i < count || ch === ' ' ? ch : '·'}
              </span>
            ))}
          </div>
          <div className="meaning">
            {!visible && !done && word.length === 1 && opts.sound && !failed
              ? '听发音，输入对应字母'
              : gloss(word)}
          </div>
          <button className="sayLine" disabled={!opts.sound} onClick={listen}>
            <Volume2 />
            {failed ? '未能朗读，请检查语音设置' : opts.sound ? '重新朗读' : '声音已关闭'}
          </button>
        </div>
      </div>
      <Keyboard
        layout={opts.layout}
        press={press}
        target={opts.hints && visible ? word[count] || '' : ''}
        hit={hit}
      />
    </main>
  )
}
