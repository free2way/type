import { useEffect, useState } from 'react'
import { lessons } from './course'
import { gloss } from './training'
import { spelling } from './mission'
import { Dialog } from './Panels'
import { Check, RotateCcw, Volume2 } from './icons'
import { tone, speak, stopSpeech } from './sound'
import './game-tools.css'
import { useStore } from './storage'
import { defaults } from './library'

type StageProps = {
  mode: 'flight' | 'farm'
  level: number
  playing: boolean
  select: (n: number) => void
  cleared: (i: number) => boolean
}
export function Stages({ mode, level, playing, select, cleared }: StageProps) {
  return (
    <div
      className={'course ' + (mode === 'flight' ? 'levels' : 'meadowLevels')}
      aria-label={mode === 'flight' ? '飞行关卡' : '打地鼠关卡'}
    >
      {lessons.map((item, i) => (
        <button
          key={i}
          aria-pressed={level === i}
          title={item.skill}
          disabled={playing && i !== level}
          onClick={() => select(i)}
        >
          <b>0{i + 1}</b>
          <span>
            {item[mode]}
            <small>{['基准排', 'A–Z', '初中 Ⅰ', '初中 Ⅱ', '高中 Ⅰ', '高中 Ⅱ'][i]}</small>
          </span>
          {cleared(i) && <Check aria-label="已通关" />}
        </button>
      ))}
    </div>
  )
}

export function Review({ missed, sound }: { missed: string[]; sound: boolean }) {
  const [open, setOpen] = useState(false)
  const [index, step] = useState(0)
  const [typed, input] = useState('')
  const [oops, mistake] = useState(false)
  const target = missed[index]
  const word = target && spelling(target)
  const { read } = useStore()
  const [failed, fail] = useState(false)
  useEffect(() => {
    fail(false)
    if (open) return () => stopSpeech()
  }, [open, word])
  function press(key: string) {
    if (!word) return
    if (key !== word[typed.length]) {
      mistake(true)
      if (sound) tone('miss')
      return
    }
    mistake(false)
    if (typed.length + 1 === word.length) {
      if (sound) tone('win')
      step(index + 1)
      input('')
    } else {
      if (sound) tone('click')
      input(typed + key)
    }
  }
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (open && !e.altKey && !e.ctrlKey && !e.metaKey && !e.repeat && /^[a-z]$/i.test(e.key)) {
        e.preventDefault()
        press(e.key.toUpperCase())
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  if (!missed.length) return null
  return (
    <>
      <button
        className="reviewBtn"
        onClick={() => {
          step(0)
          input('')
          mistake(false)
          setOpen(true)
        }}
      >
        <RotateCcw />
        复练 {missed.length} 项
      </button>
      {open && (
        <Dialog title="本局复练" close={() => setOpen(false)}>
          <div className="rehearse">
            {word ? (
              <>
                <small>
                  第 {index + 1} / {missed.length} 项
                </small>
                <h3>
                  <span>{typed}</span>
                  <b className={oops ? 'error' : ''}>{word[typed.length]}</b>
                  {word.slice(typed.length + 1)}
                </h3>
                <p className="gloss">
                  {gloss(target.toLowerCase())}
                  {sound && (
                    <button
                      className="sayAgain"
                      aria-label="朗读目标"
                      onClick={() =>
                        speak(target.toLowerCase(), read('opts', defaults).rate ?? 0.9, () => fail(true))
                      }
                    >
                      <Volume2 />
                    </button>
                  )}
                </p>
                {failed && <small>请检查浏览器英语语音设置</small>}
                <p aria-live="polite">
                  {oops ? '再试一次，下一键是 ' + word[typed.length] : '按顺序输入，不限时'}
                </p>
                <div>
                  {[...new Set(word)].sort().map((k) => (
                    <button key={k} onClick={() => press(k)}>
                      {k}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h3>复练完成</h3>
                <p>已正确输入全部 {missed.length} 项</p>
                <button className="primary" onClick={() => setOpen(false)}>
                  返回结算
                </button>
              </>
            )}
          </div>
        </Dialog>
      )}
    </>
  )
}
