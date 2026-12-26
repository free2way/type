import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  ChevronDown,
  Clock3,
  CalendarCheck,
  FileText,
  Gamepad2,
  Gauge,
  Hammer,
  Keyboard as Keys,
  Maximize,
  Minimize,
  RotateCcw,
  Settings2,
  Star,
  Target,
  Upload,
  UserRound,
  Volume2,
  VolumeX,
} from './icons'
import { Keyboard } from './Keyboard'
import { Alphabet } from './Alphabet'
import { Account } from './Account'
import { currentUser, makeStore, Store, useStore, type User } from './storage'
import { Dialog, Importer, Library, Settings } from './Panels'
import { Daily } from './Daily'
import { Training, createTraining, useTraining } from './training'
import { Game } from './Game'
import { MoleGame } from './MoleGame'
import { books } from './words'
import { defaults, example, getWords, names, size, splitText, time, type Options } from './library'
import { tone, speak, stopSpeech } from './sound'
import '@fontsource-variable/dm-sans'
import './style.css'
import './keyboard.css'

const modes = ['字母入门', '单词练习', '长文练习', '飞行游戏', '打地鼠', '每日挑战']
const emptyHit = { code: '', bad: false }
const zero = { correct: 0, total: 0, finished: 0 }
function App() {
  const [user, setUser] = useState(currentUser)
  const [failed, setFailed] = useState(false)
  const store = useMemo(() => makeStore(user?.id ?? '', () => setFailed(true)), [user?.id])
  const api = useMemo(() => createTraining(store), [store])
  useEffect(() => {
    window.addEventListener('storage', api.refresh)
    return () => window.removeEventListener('storage', api.refresh)
  }, [api])
  return (
    <Store.Provider value={store}>
      <Training.Provider value={api}>
        <Workspace key={user?.id ?? 'guest'} user={user} change={setUser} />
      </Training.Provider>
      {failed && (
        <div className="toast" role="alert">
          无法保存部分练习记录，请检查浏览器存储空间。
          <button onClick={() => setFailed(false)}>知道了</button>
        </div>
      )}
    </Store.Provider>
  )
}

function Workspace({ user, change }: { user: User | null; change: (user: User | null) => void }) {
  const { read, save } = useStore()
  const [mode, setMode] = useState(() => read('mode', 1))
  const [accountOpen, showAccount] = useState(false)
  const [opts, setOpts] = useState(() => ({ ...defaults, ...read('opts', defaults) }))
  const [settings, showSettings] = useState(false)
  const blocked = settings || accountOpen
  const [full, setFull] = useState(!!document.fullscreenElement)
  const [toast, setToast] = useState('')
  const timer = useRef(0)
  function notify(text: string) {
    setToast(text)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(''), 2400)
  }
  function update(o: Options) {
    if (!o.sound || !o.auto) stopSpeech()
    save('opts', o)
    setOpts(o)
  }
  useEffect(() => {
    const change = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', change)
    window.speechSynthesis?.getVoices()
    return () => {
      document.removeEventListener('fullscreenchange', change)
      clearTimeout(timer.current)
    }
  }, [])
  function navigate(next: number) {
    stopSpeech()
    setMode(next)
    save('mode', next)
  }
  const volume = opts.sound ? '关闭声音' : '开启声音'
  return (
    <>
      <header>
        <div className="headerInner">
          <div className="brand">
            <img src="/wing.svg" alt="" />
            TypePilot
          </div>
          <nav>
            {[Keys, BookOpen, FileText, Gamepad2, Hammer, CalendarCheck].map((Icon, i) => (
              <button key={i} aria-current={i === mode ? 'page' : undefined} onClick={() => navigate(i)}>
                <Icon />
                {modes[i]}
              </button>
            ))}
          </nav>
          <div className="tools">
            <button
              className="accountButton"
              aria-haspopup="dialog"
              title={user ? user.name + ' · 切换用户或退出登录' : '登录或创建本机账号'}
              onClick={() => {
                stopSpeech()
                showAccount(true)
              }}
            >
              <UserRound />
              <span>{user?.name ?? '登录'}</span>
            </button>
            <button
              title={volume}
              aria-label={volume}
              className="icon"
              onClick={() => {
                update({ ...opts, sound: !opts.sound })
                if (!opts.sound) tone('win')
              }}
            >
              {opts.sound ? <Volume2 /> : <VolumeX />}
            </button>
            <button
              title="练习设置"
              aria-label="练习设置"
              className="icon"
              onClick={() => {
                stopSpeech()
                showSettings(true)
              }}
            >
              <Settings2 />
            </button>
            {document.fullscreenEnabled && (
              <>
                <i />
                <button
                  className="icon"
                  title={full ? '退出全屏' : '全屏'}
                  aria-label={full ? '退出全屏' : '全屏'}
                  onClick={async () => {
                    try {
                      if (document.fullscreenElement) await document.exitFullscreen()
                      else await document.documentElement.requestFullscreen()
                    } catch {
                      notify('浏览器未能切换全屏')
                    }
                  }}
                >
                  {full ? <Minimize /> : <Maximize />}
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      {mode === 5 ? (
        <Daily opts={opts} blocked={blocked} fly={() => navigate(3)} />
      ) : mode === 4 ? (
        <MoleGame sound={opts.sound} blocked={blocked} />
      ) : mode === 3 ? (
        <Game opts={opts} blocked={blocked} />
      ) : mode === 0 ? (
        <Alphabet layout={opts.layout} onWords={() => navigate(1)} />
      ) : (
        <Practice key={mode} textMode={mode === 2} opts={opts} blocked={blocked} notify={notify} />
      )}
      {accountOpen && <Account user={user} change={change} close={() => showAccount(false)} />}
      {settings && (
        <Dialog title="练习设置" close={() => showSettings(false)}>
          <Settings opts={opts} set={update} />
        </Dialog>
      )}
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </>
  )
}

function Practice({
  textMode,
  opts,
  blocked,
  notify,
}: {
  textMode: boolean
  opts: Options
  blocked: boolean
  notify: (msg: string) => void
}) {
  const { read, save } = useStore()
  const train = useTraining()
  const [book, setBook] = useState(() => read('book', 0))
  const [stars, setStars] = useState(() => read<string[]>('stars', []))
  const [errors, setErrors] = useState(() => read<string[]>('errors', []))
  const lists = useMemo(
    () => [...books.map((b) => b.words), getWords(stars), getWords(errors)],
    [stars, errors],
  )
  const [text, setText] = useState(() => read('text', example))
  const lines = useMemo(() => splitText(text), [text])
  const [progress, setProgress] = useState(() => read('progress', [0, 0, 0, 0, 0, 0]))

  const list = lists[book]
  const slot = textMode ? 5 : book
  const length = textMode ? lines.length : list.length
  const index = Math.min(length - 1, progress[slot] || 0)
  const word = list[index] ?? books[0].words[0]
  const target = textMode ? lines[index] : word.en
  const sessionKey = textMode ? 'textSession' : 'wordSession'
  const [resume] = useState(() => {
    const empty = { slot, index, target, count: 0, stats: zero, seconds: 0, done: false }
    const last = read(sessionKey, empty)
    return last.slot === slot && last.index === index && last.target === target ? last : empty
  })
  const [count, setCount] = useState(resume.count)
  const [hidden, hide] = useState(false)
  const [hit, setHit] = useState(emptyHit)
  const [modal, setModal] = useState('')
  const [spoken, setSpoken] = useState(-1)
  useEffect(() => {
    if (!opts.sound || !opts.auto || blocked) setSpoken(-1)
  }, [opts.sound, opts.auto, blocked])
  const [stats, setStats] = useState(resume.stats)
  const [seconds, setSeconds] = useState(resume.seconds)
  const [done, setDone] = useState(resume.done)
  const [started, setStarted] = useState(false)
  const [persist, setPersist] = useState(true)
  useEffect(() => {
    if (persist) save(sessionKey, { slot, index, target, count, stats, seconds, done })
  }, [sessionKey, slot, index, target, count, stats, seconds, done, save, persist])
  const [ready, setReady] = useState(false)
  const flash = useRef(0)
  const groupStart = textMode ? 0 : index - (index % size)
  const groupSize = textMode ? length : Math.min(length - groupStart, size)
  const paused = !!modal || blocked || done
  const complete = count === target.length
  const accuracy = stats.total ? Math.round((100 * stats.correct) / stats.total) : 100
  const wpm = Math.round((stats.correct * 12) / Math.max(seconds, 1))
  const isStar = stars.includes(word.en)
  function say(value = target, manual = false) {
    if (manual) setReady(true)
    if (!opts.sound) {
      if (manual) notify('声音已关闭，请先打开右上角声音开关')
      return
    }
    setSpoken(-1)
    speak(
      value,
      opts.rate,
      () => {
        if (manual) notify('未能朗读，请检查浏览器的英语语音设置')
      },
      textMode ? setSpoken : undefined,
    )
  }
  function jump(i: number, b = book, reset = false) {
    const updated = [...progress]
    updated[textMode ? 5 : b] = i
    setProgress(updated)
    if (persist) save('progress', updated)
    if (!textMode) {
      setBook(b)
      save('book', b)
    }
    setCount(0)
    setDone(false)
    setModal('')
    setSpoken(-1)
    stopSpeech()
    if (reset) {
      setSeconds(0)
      setStats(zero)
    }
    if (opts.auto && opts.sound) {
      setReady(true)
      say(textMode ? lines[i] : lists[b][i].en)
    }
  }
  function next() {
    if (index + 1 >= groupStart + groupSize) {
      setDone(true)
      stopSpeech()
      return
    }
    jump(index + 1)
  }
  function toggleStar() {
    const updated = isStar ? stars.filter((s) => s !== word.en) : [...stars, word.en]
    if (book === 3) {
      const p = [...progress]
      p[3] = Math.max(0, Math.min(index, updated.length - 1))
      setProgress(p)
      save('progress', p)
      if (!updated.length) {
        setBook(0)
        save('book', 0)
      }
      setCount(0)
      stopSpeech()
    }
    setStars(updated)
    save('stars', updated)
    notify(isStar ? '已取消收藏' : '已加入我的收藏')
  }
  function toggleHidden() {
    hide(!hidden)
    setReady(true)
    if (!hidden) say(target, true)
  }
  function press(key: string, code: string) {
    if (paused) return
    if (complete) {
      if (key === 'Enter' || key === ' ' || key === 'ArrowRight') {
        next()
        return
      }
      if (key.length !== 1 || index + 1 >= groupStart + groupSize) return
    }
    let bad = false
    if (key === 'Tab' && !textMode) toggleHidden()
    else if (key === 'Backspace') setCount(Math.max(0, count - 1))
    else if (key === 'Escape') {
      setCount(0)
      stopSpeech()
      setSpoken(-1)
    } else if (key === 'Enter' || key === 'ArrowRight') next()
    else if (key === 'ArrowLeft' && index > 0) jump(index - 1, book, !textMode && index === groupStart)
    else if (key === ' ' && !textMode && target[count] !== ' ' && !complete) say(target, true)
    else if (key.length === 1) {
      setStarted(true)
      let cursor = count,
        expected = target,
        position = index
      if (complete) {
        position++
        expected = textMode ? lines[position] : list[position].en
        cursor = 0
        jump(position)
      }
      if (!ready) {
        setReady(true)
        if (opts.auto && opts.sound) say(expected)
      }
      bad = key !== expected[cursor]
      const finish = !bad && cursor + 1 === expected.length
      if (opts.sound && opts.click) tone(bad ? 'miss' : finish ? 'win' : 'click')
      if (!textMode && (bad || finish)) train.study(expected, finish)
      if (textMode && finish) train.activity()
      if (bad && !textMode && !errors.includes(expected)) {
        const updated = [...errors, expected]
        setErrors(updated)
        save('errors', updated)
      }
      if (!bad) setCount(cursor + 1)
      setStats((s) => ({
        total: s.total + 1,
        correct: s.correct + Number(!bad),
        finished: s.finished + Number(finish),
      }))
    }
    setHit({ code, bad })
    clearTimeout(flash.current)
    flash.current = window.setTimeout(() => setHit(emptyHit), bad ? 300 : 135)
  }
  useEffect(() => {
    if (!started || !stats.total || paused) return
    const interval = setInterval(() => {
      if (!document.hidden) setSeconds((n) => n + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [started, !!stats.total, paused])
  useEffect(() => {
    if (!complete || paused) return
    const delay = setTimeout(next, 330)
    return () => clearTimeout(delay)
  }, [complete, paused, index])
  useEffect(
    () => () => {
      stopSpeech()
      clearTimeout(flash.current)
    },
    [],
  )
  useLayoutEffect(() => {
    function handle(e: KeyboardEvent) {
      if (paused || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
      if (e.key === 'Tab' && (textMode || e.shiftKey)) return
      if (
        (e.key === 'Enter' || e.key === ' ') &&
        document.activeElement?.matches('button:focus-visible:not(.key)')
      )
        return
      if (
        e.key.length === 1 ||
        ['Backspace', 'Tab', 'Enter', 'Escape', 'ArrowRight', 'ArrowLeft'].includes(e.key)
      ) {
        e.preventDefault()
        if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur()
        if (!e.repeat || e.key === 'Backspace') press(e.key, e.code)
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  })
  function openPanel(name: string) {
    setModal(name)
    stopSpeech()
    setSpoken(-1)
  }
  function importText(value: string) {
    const p = [...progress]
    p[5] = 0
    setText(value)
    setCount(0)
    setProgress(p)
    setModal('')
    setStats(zero)
    setSeconds(0)
    setReady(false)
    const saved = save('text', value)
    setPersist(saved)
    if (saved) save('progress', p)
  }
  const sentence = word.example.split(new RegExp('(' + word.en + ')', 'i'))
  const small = Math.min(
    1,
    8.1 /
      Array.from(target).reduce(
        (n, ch) => n + (/[mwMW]/.test(ch) ? 1.5 : /[ilt]/.test(ch) ? 0.68 : 1),
        0,
      ),
  )
  const nextKey = complete ? '' : target[count]
  return (
    <main>
      <div className="status">
        <div className="source">
          <button className="pick" onClick={() => openPanel(textMode ? 'import' : 'library')}>
            {textMode ? <Upload /> : <BookOpen />}
            {textMode ? '导入长文' : names[book]}
            {!textMode && <ChevronDown />}
          </button>
          <button
            className="progress"
            title={
              textMode ? '重新练习长文' : '第 ' + (groupStart / size + 1) + ' 组，共 ' + length + ' 词'
            }
            onClick={() => (textMode ? jump(0, book, true) : openPanel('library'))}
          >
            <div>
              <span style={{ width: ((index - groupStart + 1) / groupSize) * 100 + '%' }} />
            </div>
            <b>{index - groupStart + 1}</b> / {groupSize}
          </button>
        </div>
        <div className="stats">
          <span title="练习时长">
            <Clock3 />
            {time(seconds)}
          </span>
          <span title="每分钟输入词数">
            <Gauge />
            {wpm} <small>WPM</small>
          </span>
          <span title="正确率">
            <Target />
            {accuracy}%
          </span>
          <button
            aria-label="重新练习本组"
            title="重新练习本组"
            onClick={() => jump(groupStart, book, true)}
          >
            <RotateCcw />
          </button>
        </div>
      </div>
      <div className={'scene ' + (textMode ? 'textScene' : '')}>
        <div className="art plane" />
        <div className="art peaks" />
        {textMode ? (
          <div className="reading">
            <div className="context">{lines[index - 1] || '第 1 句'}</div>
            <div className={'line ' + (hit.bad ? 'wrong' : '')}>
              {Array.from(target, (char, i) => (
                <span
                  key={i}
                  className={
                    (i < count ? 'typed ' : i === count ? 'cursor ' : '') +
                    (spoken >= 0 && i >= spoken && !target.slice(spoken, i + 1).includes(' ')
                      ? 'speaking'
                      : '')
                  }
                >
                  {char}
                </span>
              ))}
            </div>
            <div className="context">{lines[index + 1]}</div>
            <button className="sayLine" onClick={() => say(target, true)}>
              <Volume2 /> 朗读本句
            </button>
          </div>
        ) : (
          <div className="prompt" key={index + '-' + book}>
            <div
              className={'word ' + (hit.bad ? 'wrong' : '')}
              style={{ '--factor': small } as React.CSSProperties}
            >
              {Array.from(target, (char, i) => (
                <span key={i} className={i < count ? 'typed' : i === count ? 'cursor' : ''}>
                  {hidden && i >= count && char !== ' ' ? '·' : char}
                </span>
              ))}
            </div>
            <div className="pronounce">
              <span>/{word.ipa}/</span>
              <button
                className="listen"
                aria-label="朗读单词"
                title="朗读单词"
                onClick={() => say(target, true)}
              >
                <Volume2 />
              </button>
              <button
                aria-label={isStar ? '取消收藏' : '收藏单词'}
                title={isStar ? '取消收藏' : '收藏单词'}
                className={isStar ? 'starred' : ''}
                onClick={toggleStar}
              >
                <Star />
              </button>
            </div>
            <div className="meaning">
              <em>{word.pos}</em> {word.cn}
            </div>
            {word.example && (
              <button className="example" title="朗读例句" onClick={() => say(word.example, true)}>
                {sentence.map((s, i) => (i % 2 ? <strong key={i}>{hidden ? '_____' : s}</strong> : s))}
              </button>
            )}
          </div>
        )}
      </div>
      <Keyboard
        target={opts.hints && !hidden ? nextKey : ''}
        press={press}
        hit={hit}
        layout={opts.layout}
      />
      <div className="shortcuts">
        {!textMode && (
          <button onClick={() => say(target, true)}>
            <kbd>Space</kbd>朗读单词
          </button>
        )}
        {!textMode && (
          <button onClick={toggleHidden} className={hidden ? 'selected' : ''}>
            <kbd>Tab</kbd>
            {hidden ? '显示单词' : '听写模式'}
          </button>
        )}
        <button
          onClick={() => index > 0 && jump(index - 1, book, !textMode && index === groupStart)}
          disabled={!index}
        >
          <kbd>←</kbd>上一{textMode ? '句' : '词'}
        </button>
        <button onClick={next}>
          <kbd>→</kbd>下一{textMode ? '句' : '词'}
        </button>
        {textMode && (
          <button onClick={() => press('Escape', 'Escape')}>
            <kbd>Esc</kbd>重练本句
          </button>
        )}
      </div>
      {modal === 'library' && (
        <Dialog large title="选择词库" close={() => setModal('')}>
          <Library
            lists={lists}
            book={book}
            index={index}
            progress={progress}
            start={(b, i) => jump(i, b, true)}
          />
        </Dialog>
      )}
      {modal === 'import' && (
        <Dialog large title="导入长文" close={() => setModal('')}>
          <Importer initial={text === example ? '' : text} submit={importText} />
        </Dialog>
      )}
      {done && (
        <Dialog
          title={textMode ? '长文练习结束' : '第 ' + (groupStart / size + 1) + ' 组练习结束'}
          close={() => {
            setCount(0)
            setDone(false)
          }}
        >
          <p>
            完成 {stats.finished} {textMode ? '句' : '词'}　·　{time(seconds)}　·　{wpm} WPM　·　正确率{' '}
            {accuracy}%
          </p>
          <div className="actions">
            <button onClick={() => jump(groupStart, book, true)}>重新练习</button>
            {index + 1 < length ? (
              <button className="primary" onClick={() => jump(index + 1, book, true)}>
                下一组
              </button>
            ) : (
              <button
                className="primary"
                onClick={() => {
                  setDone(false)
                  setCount(0)
                  openPanel(textMode ? 'import' : 'library')
                }}
              >
                {textMode ? '导入新长文' : '切换词库'}
              </button>
            )}
          </div>
        </Dialog>
      )}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
