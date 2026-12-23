export const meadows = [
  {
    name: '新芽草地',
    skill: '基准键',
    pool: [...'FJDKSLAGH'],
    seconds: 45,
    goal: 10,
    life: 4600,
    count: 1,
  },
  {
    name: '果园追击',
    skill: '全部字母',
    pool: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
    seconds: 40,
    goal: 16,
    life: 3800,
    count: 2,
  },
  {
    name: '双键山丘',
    skill: '双字母组合',
    pool: 'TH HE IN ER AN RE ON AT EN ND TI ES OR TE OF ED IS IT AL AR ST TO NT NG EA OU'.split(' '),
    seconds: 45,
    goal: 12,
    life: 4600,
    count: 2,
  },
  {
    name: '星光农场',
    skill: '短单词',
    pool: 'SUN BEE HAY PEAR TREE BIRD CORN SEED POND LEAF APPLE GRASS DAISY RAIN WORM MINT FOX NUT ROSE FARM ROOT CLOUD BEAN PLUM PIG DUCK WIND'.split(
      ' ',
    ),
    seconds: 60,
    goal: 10,
    life: 6500,
    count: 2,
  },
]
export type MoleSound =
  | 'pop'
  | 'tap'
  | 'whack'
  | 'gold'
  | 'oops'
  | 'escape'
  | 'clear'
  | 'timeout'
  | 'combo'
export type Mole = {
  id: number
  hole: number
  word: string
  typed: number
  gold: boolean
  left: number
  points: number
}
type Status = 'idle' | 'playing' | 'paused' | 'won' | 'lost'
export function initialRound(level: number) {
  return {
    status: 'idle' as Status,
    remaining: meadows[level].seconds * 1000,
    hits: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    keys: 0,
    errors: 0,
    moles: [] as Mole[],
    feedback: '',
    missed: false,
    feedbackId: 0,
  }
}
export type Round = ReturnType<typeof initialRound>

function pick<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)]
}

// The clock advances only during play. A struck mole stays in its hole for the hammer animation.
export function createRound(
  level: number,
  render: (state: Round) => void,
  sound: (cue: MoleSound) => void,
) {
  const stage = meadows[level]
  let state = initialRound(level)
  let last = 0,
    serial = 0,
    lastHole = -1,
    lastWord = '',
    messageTime = 0
  let bag: string[] = []
  function publish() {
    render({ ...state, moles: state.moles.map((m) => ({ ...m })) })
  }
  function feedback(text: string, missed = false) {
    state.feedback = text
    state.missed = missed
    state.feedbackId++
    messageTime = 850
  }
  function spawn() {
    const holes = Array.from({ length: 9 }, (_, i) => i).filter(
      (i) => i !== lastHole && !state.moles.some((m) => m.hole === i),
    )
    const available = (word: string) =>
      word !== lastWord && !state.moles.some((m) => m.word[0] === word[0])
    if (!bag.some(available)) bag = [...stage.pool]
    const word = pick(bag.filter(available))
    bag.splice(bag.indexOf(word), 1)
    lastWord = word
    lastHole = pick(holes)
    serial++
    state.moles.push({
      id: serial,
      hole: lastHole,
      word,
      typed: 0,
      gold: serial % 5 === 0,
      left: stage.life,
      points: 0,
    })
  }
  function advance() {
    if (state.status !== 'playing') return
    const now = performance.now()
    const dt = now - last
    last = now
    state.remaining = Math.max(0, state.remaining - dt)
    if (!state.remaining) {
      state.status = 'lost'
      sound('timeout')
      return
    }
    messageTime -= dt
    if (messageTime <= 0) state.feedback = ''
    const locked = state.moles.find((m) => m.typed && !m.points)
    for (const m of state.moles) {
      if (locked && m !== locked && !m.points) continue
      m.left -= dt
      if (m.left <= 0 && !m.points) {
        m.points = -1
        m.left = 320
        state.combo = 0
        feedback('溜走了！留意倒计时', true)
        sound('escape')
      }
    }
    state.moles = state.moles.filter((m) => m.left > 0)
    if (state.moles.length < stage.count) {
      while (state.moles.length < stage.count) spawn()
      sound('pop')
    }
  }
  function start() {
    if (state.status === 'playing') return
    if (state.status !== 'paused') {
      state = initialRound(level)
      serial = 0
      bag = []
      while (state.moles.length < stage.count) spawn()
    }
    state.status = 'playing'
    last = performance.now()
    sound('pop')
    publish()
  }
  function pause() {
    if (state.status !== 'playing') return
    advance()
    if (state.remaining) state.status = 'paused'
    publish()
  }
  function press(letter: string) {
    if (state.status !== 'playing') return
    advance()
    if (!state.remaining) return publish()
    const active = state.moles.filter((m) => !m.points)
    if (!active.length) return publish()
    const mole = active.find((m) => m.typed) ?? active.find((m) => m.word[0] === letter)
    state.keys++
    if (!mole || mole.word[mole.typed] !== letter) {
      state.combo = 0
      state.errors++
      feedback(letter + ' 没打中，再试一次', true)
      sound('oops')
    } else if (++mole.typed < mole.word.length) {
      state.feedback = ''
      sound('tap')
    } else {
      state.combo++
      state.bestCombo = Math.max(state.bestCombo, state.combo)
      state.hits++
      mole.points = (100 + Math.min(10, state.combo - 1) * 10) * (mole.gold ? 2 : 1)
      mole.left = 500
      state.score += mole.points
      const chain = state.combo % 5 === 0
      feedback(mole.gold ? '金色地鼠！双倍得分' : chain ? state.combo + ' 连击！' : '打中了！')
      sound(mole.gold ? 'gold' : chain ? 'combo' : 'whack')
      if (state.hits === stage.goal) {
        state.status = 'won'
        sound('clear')
      }
    }
    publish()
  }
  return {
    start,
    press,
    pause,
    tick() {
      if (state.status !== 'playing') return
      advance()
      publish()
    },
    reset() {
      state = initialRound(level)
      publish()
    },
  }
}
