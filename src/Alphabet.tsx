import { useEffect, useState } from 'react'
import { ArrowRight, RotateCcw } from './icons'
import { useTraining } from './training'
import { Keyboard } from './Keyboard'
import type { KeyboardLayout } from './library'
import { useStore } from './storage'

const stages = [
  {
    name: '基准键',
    letters: 'fjdkghasl',
    note: '先让两手食指找到 F、J 键上的小凸点，再让其他手指自然落在基准键上。',
  },
  {
    name: '上排',
    letters: 'qwertyuiop',
    note: '从基准键出发，手指向上伸到目标键，再轻轻回到基准位置。',
  },
  {
    name: '下排',
    letters: 'zxcvbnm',
    note: '保持手腕放松，手指向下伸到目标键，不必用力敲击。',
  },
]
const fingers: Record<string, string> = {
  a: '左手小指',
  s: '左手无名指',
  d: '左手中指',
  f: '左手食指',
  g: '左手食指',
  h: '右手食指',
  j: '右手食指',
  k: '右手中指',
  l: '右手无名指',
  q: '左手小指',
  w: '左手无名指',
  e: '左手中指',
  r: '左手食指',
  t: '左手食指',
  y: '右手食指',
  u: '右手食指',
  i: '右手中指',
  o: '右手无名指',
  p: '右手小指',
  z: '左手小指',
  x: '左手无名指',
  c: '左手中指',
  v: '左手食指',
  b: '左手食指',
  n: '右手食指',
  m: '右手食指',
}
type Progress = { stage: number; index: number }
const initialProgress: Progress = { stage: 0, index: 0 }

export function Alphabet({ layout, onWords }: { layout: KeyboardLayout; onWords: () => void }) {
  const train = useTraining()
  const { read, save } = useStore()
  const [saved] = useState(() => read<Progress>('alphabet', initialProgress))
  const [stageIndex, setStage] = useState(() => Math.max(0, Math.min(stages.length - 1, saved.stage)))
  const [index, setIndex] = useState(() => Math.max(0, saved.index))
  const [hit, setHit] = useState({ code: '', bad: false })
  const stage = stages[stageIndex]
  const complete = stageIndex === stages.length - 1 && index >= stage.letters.length
  const letter = complete ? '' : stage.letters[index]
  const globalIndex = stages.slice(0, stageIndex).reduce((n, row) => n + row.letters.length, 0) + index

  function selectStage(nextStage: number) {
    setStage(nextStage)
    setIndex(0)
    setHit({ code: '', bad: false })
    save('alphabet', { stage: nextStage, index: 0 })
  }

  function press(key: string, code: string) {
    if (complete || key.length !== 1) return
    const bad = key.toLowerCase() !== letter
    setHit({ code, bad })
    if (bad) train.mistake(letter)
    else train.activity()
    if (bad) return
    const nextIndex = index + 1
    if (nextIndex < stage.letters.length) {
      setIndex(nextIndex)
      save('alphabet', { stage: stageIndex, index: nextIndex })
    } else if (stageIndex < stages.length - 1) {
      setStage(stageIndex + 1)
      setIndex(0)
      save('alphabet', { stage: stageIndex + 1, index: 0 })
    } else {
      setIndex(nextIndex)
      save('alphabet', { stage: stageIndex, index: nextIndex })
    }
  }

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.isComposing ||
        document.querySelector('dialog[open]')
      )
        return
      if (e.key.length === 1) {
        e.preventDefault()
        press(e.key, e.code)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })

  return (
    <main className="alphabet">
      <div className="lessonIntro">
        <div>
          <span className="eyebrow">从一个字母开始</span>
          <h1>找到按键，再轻轻按下</h1>
          <p>看提示、找键位、一次练一个字母。熟悉布局后就能进入单词练习。</p>
        </div>
        <div className="layoutBadge">{layout === 'mac' ? 'Mac 键盘' : 'Windows 键盘'}</div>
      </div>
      <div className="lessonSteps" role="tablist" aria-label="入门阶段">
        {stages.map((item, i) => (
          <button
            key={item.name}
            role="tab"
            aria-selected={stageIndex === i}
            className={stageIndex === i ? 'active' : ''}
            onClick={() => selectStage(i)}
          >
            <small>0{i + 1}</small> {item.name}
          </button>
        ))}
      </div>
      <section className="fingerGuide" aria-label="双手键位分工">
        <div className="fingerGuideHeading">
          <span className="eyebrow">手指分工</span>
          <p>每根手指负责固定区域，按完后回到基准键。</p>
        </div>
        <div className="handMap">
          <div className="handGroup leftHand">
            <strong>左手</strong>
            <span>
              <b>小指</b> Q · A · Z
            </span>
            <span>
              <b>无名指</b> W · S · X
            </span>
            <span>
              <b>中指</b> E · D · C
            </span>
            <span>
              <b>食指</b> R · F · V · T · G · B
            </span>
          </div>
          <div className="handGroup rightHand">
            <strong>右手</strong>
            <span>
              <b>食指</b> Y · H · N · U · J · M
            </span>
            <span>
              <b>中指</b> I · K
            </span>
            <span>
              <b>无名指</b> O · L
            </span>
            <span>
              <b>小指</b> P
            </span>
          </div>
        </div>
        <small className="thumbHint">空格键通常由任意一侧拇指轻按。</small>
      </section>
      <section className="letterCard" aria-live="polite">
        <div className="letterCardTop">
          <span>{stage.name}练习</span>
          <span>{complete ? '26 / 26' : `${globalIndex + 1} / 26`}</span>
        </div>
        <div className="letterTrack" aria-hidden="true">
          <span style={{ width: `${((complete ? 26 : globalIndex) / 26) * 100}%` }} />
        </div>
        {complete ? (
          <div className="lessonComplete">
            <span className="eyebrow">键盘入门完成</span>
            <h2>26 个字母都练过了</h2>
            <p>现在可以用刚熟悉的键位开始拼单词。</p>
            <button className="primary" onClick={onWords}>
              开始单词练习 <ArrowRight />
            </button>
          </div>
        ) : (
          <div className="letterPrompt">
            <div className="letterTile" aria-label={`目标字母 ${letter.toUpperCase()}`}>
              {letter.toUpperCase()}
            </div>
            <h2>
              找到 <strong>{letter.toUpperCase()}</strong> 键
            </h2>
            <p>
              <strong>{fingers[letter]}</strong> · 按一下这个字母，然后回到基准键
            </p>
          </div>
        )}
        <div className="lessonTip">
          <span className="tipMark">i</span>
          <p>
            <strong>手位提示</strong>
            {stage.note}
          </p>
          <button
            title="从本排第一个字母重新练习"
            aria-label="重新练习本排"
            onClick={() => {
              setIndex(0)
              setHit({ code: '', bad: false })
              save('alphabet', { stage: stageIndex, index: 0 })
            }}
          >
            <RotateCcw />
          </button>
        </div>
      </section>
      <Keyboard target={letter.toUpperCase()} hit={hit} press={press} layout={layout} />
      <div className="lessonFootnote">
        <span>指尖轻放，手腕保持放松</span>
        <span>可在「练习设置」切换 Mac / Windows 键盘</span>
      </div>
    </main>
  )
}
