import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronLeft, ChevronRight, FileUp, Search, X } from 'lucide-react'
import { names, size, splitText, type Options } from './library'
import type { Word } from './words'

export function Dialog({
  title,
  close,
  children,
  large = false,
}: {
  title: string
  close: () => void
  children: ReactNode
  large?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      className={large ? 'wide' : ''}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="panel">
        <div className="panelHead">
          <h2>{title}</h2>
          <button className="icon" aria-label="关闭" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Settings({ opts, set }: { opts: Options; set: (opts: Options) => void }) {
  return (
    <div>
      {(
        [
          ['sound', '声音总开关'],
          ['click', '按键音效'],
          ['auto', '自动朗读新单词和新句子'],
          ['hints', '显示下一键提示'],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          role="switch"
          aria-checked={opts[id]}
          className="option"
          onClick={() => set({ ...opts, [id]: !opts[id] })}
        >
          {label}
          <span className="switch" />
        </button>
      ))}
      <label className="option">
        朗读语速
        <select value={opts.rate} onChange={(e) => set({ ...opts, rate: +e.target.value })}>
          {[0.6, 0.75, 0.9, 1, 1.2].map((n) => (
            <option value={n} key={n}>
              {n} ×
            </option>
          ))}
        </select>
      </label>
      <label className="option">
        键盘布局
        <select
          aria-label="键盘布局"
          value={opts.layout}
          onChange={(e) => set({ ...opts, layout: e.target.value as Options['layout'] })}
        >
          <option value="mac">Mac</option>
          <option value="win">Windows</option>
        </select>
      </label>
      <p className="note">按键图会按所选设备显示 Command / Option 或 Win / Alt。输入时请使用英文输入法。</p>
    </div>
  )
}

export function Importer({ initial, submit }: { initial: string; submit: (text: string) => void }) {
  const [draft, setDraft] = useState(initial)
  const [error, setError] = useState('')
  const ref = useRef<HTMLInputElement>(null)
  const count = splitText(draft).length
  return (
    <>
      <div className="importToolbar">
        <button onClick={() => ref.current?.click()}>
          <FileUp size={17} />
          选择 TXT 或 Markdown 文件
        </button>
        <button
          onClick={() => {
            setDraft('')
            setError('')
          }}
        >
          清空
        </button>
      </div>
      <input
        hidden
        ref={ref}
        type="file"
        accept=".txt,.md,text/plain,text/markdown"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (!file) return
          e.target.value = ''
          if (file.size > 2_000_000) return setError('请选择小于 2 MB 的文本文件。')
          try {
            const data = await file.text()
            if (data.length > 500000 || data.includes('\0'))
              return setError('请导入 50 万字符以内的纯文本。')
            setDraft(data)
            setError('')
          } catch {
            setError('读取失败，请选择 UTF-8 文本。')
          }
        }}
      />
      <textarea
        value={draft}
        maxLength={500000}
        aria-label="练习原文"
        onChange={(e) => {
          setDraft(e.target.value)
          setError('')
        }}
        placeholder="在这里粘贴英文长文…"
      />
      <p className="note">
        {error ||
          (draft && !count
            ? '没有可练习的英文内容。'
            : '自动分句，保留英文、数字和常用半角标点，忽略中文等其他字符。')}
      </p>
      <div className="actions">
        <span>
          {draft.length.toLocaleString()} 字符 · {count.toLocaleString()} 句
        </span>
        <button className="primary" disabled={!count || !!error} onClick={() => submit(draft)}>
          开始练习
        </button>
      </div>
    </>
  )
}

export function Library({
  lists,
  book,
  index,
  progress,
  start,
}: {
  lists: Word[][]
  book: number
  index: number
  progress: number[]
  start: (b: number, i: number) => void
}) {
  const [b, setB] = useState(book)
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState(Math.floor(index / size))
  const words = lists[b]
  const groups = Math.ceil(words.length / size)
  const q = query.trim().toLowerCase()
  const matches = q
    ? words
        .map((word, i) => ({ word, i }))
        .filter(({ word }) => word.en.toLowerCase().includes(q) || word.cn.includes(q))
        .sort((a, b) => Number(b.word.en.toLowerCase() === q) - Number(a.word.en.toLowerCase() === q))
    : words.slice(group * size, group * size + size).map((word, i) => ({ word, i: i + group * size }))
  return (
    <>
      <div className="bookChoices">
        {lists.map((list, i) => (
          <button
            key={i}
            className={i === b ? 'chosen' : ''}
            onClick={() => {
              setB(i)
              setGroup(Math.floor((progress[i] || 0) / size))
              setQuery('')
            }}
          >
            {names[i]} <small>{list.length.toLocaleString()}</small>
          </button>
        ))}
      </div>
      {words.length > 0 ? (
        <>
          <div className="finder">
            <label>
              <Search size={17} />
              <input
                placeholder="查找英文或释义"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            {!q ? (
              <div>
                <button aria-label="上一组" disabled={!group} onClick={() => setGroup(group - 1)}>
                  <ChevronLeft />
                </button>
                <select aria-label="选择分组" value={group} onChange={(e) => setGroup(+e.target.value)}>
                  {Array.from({ length: groups }, (_, i) => (
                    <option key={i} value={i}>
                      第 {i + 1} / {groups} 组
                    </option>
                  ))}
                </select>
                <button
                  aria-label="下一组"
                  disabled={group + 1 >= groups}
                  onClick={() => setGroup(group + 1)}
                >
                  <ChevronRight />
                </button>
              </div>
            ) : (
              <span>{matches.length} 条结果</span>
            )}
          </div>
          <div className="wordList" key={b + '-' + group + '-' + q}>
            {matches.slice(0, 150).map(({ word: w, i }) => (
              <button
                key={i}
                className={b === book && index === i ? 'current' : ''}
                onClick={() => start(b, i)}
              >
                <small>{i + 1}</small>
                <strong>{w.en}</strong>
                <span>
                  {w.pos} {w.cn}
                </span>
                {b === book && index === i && <Check size={16} />}
              </button>
            ))}
            {!matches.length && <p>未找到匹配词条</p>}
            {matches.length > 150 && <p>仅显示前 150 条，请缩小搜索范围。</p>}
          </div>
          <div className="actions">
            <span>
              {b === 0 ? (
                <a href="/ECDICT-LICENSE.txt" target="_blank" rel="noreferrer">
                  ECDICT 雅思 5,040 条 + 补充 40 条
                </a>
              ) : (
                '点击单词可从该词开始'
              )}
            </span>
            {!q && (
              <button
                className="primary"
                onClick={() =>
                  start(
                    b,
                    Math.floor((progress[b] || 0) / size) === group ? progress[b] || 0 : group * size,
                  )
                }
              >
                {progress[b] && Math.floor(progress[b] / size) === group ? '继续练习' : '练习本组'}
              </button>
            )}
          </div>
        </>
      ) : (
        <p className="empty">
          {b === 3 ? '点按单词旁的星标，就能在这里复习收藏的词。' : '练习时拼错的单词会自动收录到这里。'}
        </p>
      )}
    </>
  )
}
