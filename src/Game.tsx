import { useEffect, useMemo, useRef, useState } from 'react'
import { Heart, Pause, Play, RotateCcw, Headphones, Coins, Keyboard, Volume2, Plane } from './icons'
import { createGame, H, W, type Hud, type Result } from './arcade'
import type { Options } from './library'
import { useStore } from './storage'
import { maps, modes, tiers, mission, scenes } from './mission'
import { Dialog } from './Panels'
import { Check, BookOpen } from './icons'
import { Review } from './GameTools'
import { Hangar } from './Hangar'
import { useTraining, useLog, aircraft } from './training'
import { tone } from './sound'
import './game.css'

function winner(a: Result, b: Result) {
  const d = a.score - b.score || a.accuracy - b.accuracy || b.seconds - a.seconds
  return d === 0 ? '平局' : (d > 0 ? '一号' : '二号') + '玩家胜出'
}
const summary = (n: string, r: Result) =>
  n + '　' + r.score + ' 分 · ' + r.accuracy + '% · ' + r.seconds + ' 秒'
const labels = { idle: '飞行中队', paused: '已暂停', won: '关卡完成', lost: '挑战结束', playing: '' }
export function Game({ opts, blocked }: { opts: Options; blocked: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const game = useRef<ReturnType<typeof createGame> | null>(null)
  const sound = useRef(opts.sound)
  sound.current = opts.sound
  const { read, save } = useStore()
  const train = useTraining()
  const { ship, coins, cards, career, paint = 0 } = useLog()
  const [listening, listen] = useState(() => read('listening', false))
  const [hangar, showHangar] = useState(false)
  const rate = useRef(opts.rate)
  rate.current = opts.rate
  const [help, showHelp] = useState(false)
  const [pref, change] = useState(() => read('flightPrefs', { tier: 0, mode: 0, retro: false }))
  const unlocked = (career?.maps.length ?? 0) >= 3
  const { tier, retro } = pref
  const mode = pref.mode === 4 && !unlocked ? 0 : pref.mode
  function choose(update: Partial<typeof pref>) {
    const value = { ...pref, ...update }
    save('flightPrefs', value)
    change(value)
  }
  const [stats, record] = useState(() =>
    read<Record<string, { won: boolean; best: number }>>('flightStats', {}),
  )
  const bucket = [Number(listening), mode, mode === 2 ? 0 : tier].join('/') + '/'
  const classic = mode === 0 && tier === 0
  const winsKey = listening ? 'listeningWins' : 'wins'
  const bestKey = listening ? 'listeningBest' : 'flightBest'
  const [level, select] = useState(() => read('level', 0))
  const [wins, setWins] = useState(() => read<number[]>(winsKey, []))
  const [best, setBest] = useState(() => read<number[]>(bestKey, []))
  const stage = useMemo(() => mission(level, tier, mode), [level, tier, mode])
  const hidden = listening || stage.reverse
  const empty = stage.revenge && !Object.keys(cards).length
  const maxScore = classic ? best[level] : stats[bucket + level]?.best
  const [hud, set] = useState<Hud>({
    score: 0,
    opponent: null,
    result: { score: 0, accuracy: 0, seconds: 0 },
    kills: 0,
    hp: 5,
    goal: 0,
    wave: 1,
    phase: 0,
    bombs: 1,
    buff: '',
    peak: 0,
    drops: 0,
    hint: '',
    combo: 0,
    missed: [],
    voiceError: '',
    keys: [],
    targets: [],
    status: 'idle',
  })
  useEffect(() => {
    save('level', level)
    setWins(read<number[]>(winsKey, []))
    setBest(read<number[]>(bestKey, []))
    const engine = createGame(
      ref.current!,
      stage,
      (next) => {
        set(next)
        if (next.status !== 'won' && next.status !== 'lost') return
        if (stage.duel) return
        train.finish(level, next.status === 'won', next.peak, mode, next.wave, !next.missed.length)
        if (!classic) {
          const all = read<typeof stats>('flightStats', {})
          const old = all[bucket + level]
          all[bucket + level] = {
            won: old?.won || next.status === 'won',
            best: Math.max(old?.best || 0, next.score),
          }
          save('flightStats', all)
          record(all)
          return
        }
        const scores = read<number[]>(bestKey, [])
        scores[level] = Math.max(scores[level] || 0, next.score)
        setBest(scores)
        save(bestKey, scores)
        if (next.status === 'won') {
          const cleared = read<number[]>(winsKey, [])
          if (cleared.includes(level)) return
          const updated = [...cleared, level]
          save(winsKey, updated)
          setWins(updated)
        }
      },
      (s) => {
        if (sound.current) tone(s)
      },
      {
        listening,
        retro,
        mistakes: () => train.snapshot().cards,
        repeat: (k) => (train.snapshot().misses?.[k] ?? 0) > 1,
        ship: train.snapshot().ship,
        paint: train.snapshot().paint ?? 0,
        volume: () => sound.current,
        rate: () => rate.current,
        answer: stage.duel ? () => {} : train.study,
      },
    )
    game.current = engine
    return () => engine.stop()
  }, [level, read, save, listening, train, stage, retro])
  useEffect(() => {
    game.current?.equip(ship, paint)
  }, [ship, paint])
  useEffect(() => {
    if (blocked || help || hangar || (listening && !opts.sound)) game.current?.pause()
    game.current?.volume()
  }, [blocked, help, hangar, opts.sound, listening])
  const { status, score, hp, kills, goal } = hud
  const finished = status === 'won' || status === 'lost'
  const results = stage.duel && finished
  const running = status === 'playing'
  return (
    <main className={'arcade ' + (retro ? 'pixel' : 'painted')}>
      {help && (
        <Dialog title="飞行指南" close={() => showHelp(false)} large>
          <div className="guide">
            <h3>输入与防御</h3>
            <p>
              拼写目标即可发射追踪弹。单词只输入英文字母，忽略空格与连字符。大师难度根据中文拼写，听音模式根据发音拼写，Tab
              可重听。
            </p>
            <p>
              按住空格连射拦截，方向键移动，Shift 消耗一枚炸弹清除敌弹。触屏可拖动战机。按 Esc 暂停。
            </p>
            <h3>敌机与首领</h3>
            <p>
              侦察机速度快，战斗机会左右机动，轰炸机发射扇形弹。装甲机要接连击破两层。精英机在 7
              秒内击破可得双倍金币。每波最后三题依次摧毁首领的防空炮、动力舱和核心。
            </p>
            <h3>自动补给与连击</h3>
            <p>
              运输机必掉补给。火力最多五发，激光贯穿拦截，导弹追踪敌弹，僚机自动射击。护盾抵挡三次，维修包恢复生命，炸弹增加一次清屏，减速持续
              8 秒。
            </p>
            <p>每 5 连击回血，10 连击得分翻倍，20 连击强化火力，30 连击召唤僚机，50 连击无敌 10 秒。</p>
            <h3>特别任务</h3>
            <p>
              无尽生存中每波敌机更快，暂停后可主动结算。错词复仇从复习计划抽取最多 18
              题，反复出错的目标会升级为精英机。少于 3 题时会重复练习。
            </p>
            <p>
              双人对战用相同题目和补给轮流飞行，按得分、准确率、用时依次决胜。对战不计入个人金币和复习进度。
            </p>
            <p>航线闯关通过三张不同地图后解锁王牌试炼，连续挑战三轮首领。机库可以查看勋章和切换涂装。</p>
          </div>
        </Dialog>
      )}
      <div className="flightTools">
        <div className="fireModes">
          {[Keyboard, Headphones].map((Icon, i) => (
            <button
              key={i}
              disabled={running && i !== Number(listening)}
              aria-pressed={listening === !!i}
              onClick={() => {
                save('listening', !!i)
                listen(!!i)
              }}
            >
              <Icon />
              {i ? '听音射击' : '拼写射击'}
            </button>
          ))}
        </div>
        <div className="choices">
          <select
            aria-label="玩法"
            value={mode}
            disabled={running}
            onChange={(e) => choose({ mode: +e.target.value })}
          >
            {modes.slice(0, unlocked ? 5 : 4).map((v, i) => (
              <option key={v} value={i}>
                {v}
              </option>
            ))}
          </select>
          <select
            aria-label="英语难度"
            value={stage.revenge ? -1 : tier}
            disabled={running || stage.revenge}
            onChange={(e) => choose({ tier: +e.target.value })}
          >
            {stage.revenge ? (
              <option value={-1}>错题专练</option>
            ) : (
              tiers.map((v, i) => (
                <option key={v} value={i}>
                  {v}
                </option>
              ))
            )}
          </select>
          <select
            aria-label="画面风格"
            value={Number(retro)}
            disabled={running}
            onChange={(e) => choose({ retro: !!+e.target.value })}
          >
            <option value={0}>高清</option>
            <option value={1}>复古</option>
          </select>
        </div>
        <button aria-label="飞行指南" title="飞行指南" className="manual" onClick={() => showHelp(true)}>
          <BookOpen />
        </button>
        <button
          disabled={stage.duel && status !== 'idle' && !(finished && hud.opponent)}
          className="garageBtn"
          aria-label="战机机库"
          onClick={() => showHangar(true)}
        >
          <Coins />
          {coins}
          <i />
          <Plane />
          {aircraft[ship].name} · 机库
        </button>
      </div>
      {hangar && <Hangar retro={retro} close={() => showHangar(false)} />}
      <div className="levels mapList" aria-label="飞行地图">
        {maps.map(({ name, no, boss }, i) => (
          <button
            key={name}
            onClick={() => select(i)}
            disabled={running && level !== i}
            aria-pressed={level === i}
            title={name + ' · ' + boss}
          >
            <img src={scenes[i]} alt="" />
            <b>{no}</b>
            <span>{name}</span>
            {(classic ? wins.includes(i) : stats[bucket + i]?.won) && <Check aria-label="已通关" />}
          </button>
        ))}
      </div>
      <div className="machine" data-phase={hud.phase} data-wave={hud.wave} data-drops={hud.drops}>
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
            {stage.duel
              ? hud.opponent
                ? '二号'
                : '一号'
              : stage.endless || stage.gauntlet
                ? '第 ' + hud.wave + ' 波'
                : '目标'}
            <b>
              {kills}
              {!stage.endless && ' / ' + goal}
            </b>
          </span>
          <span className="combo">
            {status === 'idle' ? '最高' : '连击'}
            <b>{status === 'idle' ? maxScore || 0 : hud.combo}</b>
          </span>
          <button
            disabled={(!running && status !== 'paused') || (listening && !opts.sound)}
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
          {running && hud.buff && <div className="buff">{hud.buff}</div>}
          {!running && (
            <div className={'gameMenu ' + status}>
              <div className="mission">
                ★　
                {stage.duel
                  ? hud.opponent
                    ? 'PLAYER 02'
                    : 'PLAYER 01'
                  : stage.gauntlet
                    ? 'ACE 0' + hud.wave
                    : stage.endless
                      ? 'WAVE ' + hud.wave
                      : stage.revenge
                        ? 'REMATCH'
                        : 'MISSION ' + maps[level].no}
                　★
              </div>
              <h1>
                {stage.endless && status === 'lost'
                  ? '生存结算'
                  : results && hud.opponent
                    ? winner(hud.opponent, hud.result)
                    : status === 'idle'
                      ? maps[level].name
                      : labels[status]}
              </h1>
              <p className="missionText">
                {results ? (
                  <>
                    {hud.opponent && (
                      <>
                        {summary('一号', hud.opponent)}
                        <br />
                      </>
                    )}
                    {summary(hud.opponent ? '二号' : '一号', hud.result)}
                  </>
                ) : status === 'idle' && empty ? (
                  '暂时没有错题，练习中拼错的目标会出现在这里'
                ) : listening && !opts.sound ? (
                  '请先打开右上角声音开关'
                ) : (
                  hud.voiceError ||
                  (status === 'idle'
                    ? (listening
                        ? '听发音拼写 · Tab 重听'
                        : stage.reverse
                          ? '看中文拼写 · Tab 提示'
                          : stage.title) +
                      '　/　' +
                      (stage.endless ? '无限波次' : stage.gauntlet ? '三轮首领' : goal + ' 个目标')
                    : '得分 ' + score + '　·　最高连击 ' + hud.peak + '　·　补给 ' + hud.drops)
                )}
              </p>
              <div>
                {(status === 'won' || status === 'lost') && (
                  <Review key={level} missed={hud.missed} sound={opts.sound} />
                )}
                {status === 'paused' && stage.endless && (
                  <button className="restart" onClick={() => game.current?.retire()}>
                    结束结算
                  </button>
                )}
                {status === 'paused' && !stage.endless && (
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
                  disabled={listening && !opts.sound && !empty}
                  onClick={() => {
                    if (empty) {
                      choose({ mode: 0 })
                      return
                    }
                    if (status === 'won' && mode === 0 && level < maps.length - 1) select(level + 1)
                    else game.current?.setStatus('playing')
                  }}
                >
                  <Play fill="currentColor" />
                  {empty
                    ? '返回闯关'
                    : results && !hud.opponent
                      ? '二号玩家开始'
                      : status === 'won' && mode === 0 && level < maps.length - 1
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
          <button className="useBomb" disabled={!hud.bombs} onClick={() => game.current?.bomb()}>
            <kbd>Shift</kbd> 炸弹 × {hud.bombs}
          </button>
        )}
        {running && (
          <div className="mobileFire">
            {hidden ? (
              <div className="earKeys">
                {hud.hint && <p className="mobileGloss">{hud.hint}</p>}
                {['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((row) => (
                  <div key={row}>
                    {[...row].map((k) => (
                      <button key={k} onClick={() => game.current?.fire(k)}>
                        {k}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="targetStrip">
                  {hud.targets.map(({ word, typed }) => (
                    <span key={word}>
                      <s>{word.slice(0, typed)}</s>
                      <b>{word[typed]}</b>
                      {word.slice(typed + 1)}
                    </span>
                  ))}
                </div>
                {hud.keys.map((k) => (
                  <button key={k} onClick={() => game.current?.fire(k)}>
                    {k}
                  </button>
                ))}
              </>
            )}
            <button onClick={() => game.current?.fire(' ')}>开火</button>
          </div>
        )}
        {hidden ? (
          <button
            className="repeatTarget"
            disabled={!running || !opts.sound}
            onClick={() => game.current?.replay()}
          >
            <Volume2 />
            <kbd>Tab</kbd> {listening ? '重听目标' : '发音提示'}
          </button>
        ) : (
          <span>
            <kbd>A–Z</kbd> 输入红色字母
          </span>
        )}
        <span>
          <kbd>Space</kbd> 拦截子弹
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
