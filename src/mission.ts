import { deck, lessons, shuffled } from './course'
import { books } from './words'
import cet from './cet.txt?raw'

export const maps = [
  ['热带群岛', '赤潮飞翼'],
  ['河谷铁路', '铁轨猎鹰'],
  ['沙漠遗迹', '金砂圣甲'],
  ['霓虹都市', '霓虹魅影'],
  ['极地冰川', '极光霜刃'],
  ['火山要塞', '熔岩巨兽'],
  ['海上舰队', '深海航母'],
  ['雷暴云层', '风暴之眼'],
  ['太空基地', '轨道卫星'],
  ['外星母舰', '虚空母舰'],
].map(([name, boss], i) => ({ name, boss, no: String(i + 1).padStart(2, '0') }))
export const scenes = [
  '/sky0.jpg',
  '/sky1.jpg',
  '/sky2.jpg',
  '/sky3.jpg',
  '/sky4.jpg',
  '/sky5.jpg',
  '/sky6.jpg',
  '/sky7.jpg',
  '/sky8.jpg',
  '/sky9.jpg',
]
export const tiers = [
  '随关递进',
  '入门 · 基准排',
  '新手 · A–Z',
  '初级 · 初中',
  '中级 · 高中',
  '高级 · 四六级',
  '专家 · 雅思',
  '大师 · 反向拼写',
]
export const modes = ['航线闯关', '无尽生存', '错词复仇', '双人对战', '王牌试炼']
export const items = [
  '火力强化',
  '贯穿激光',
  '追踪导弹',
  '能量护盾',
  '超级炸弹',
  '维修包',
  '时间减速',
  '双翼僚机',
]
const college = cet.trim().toUpperCase().split(' ')
const ielts = books[0].words.map((w) => w.en.toUpperCase())
export const spelling = (word: string) => word.toUpperCase().replace(/[^A-Z]/g, '')
export function mission(map: number, tier: number, mode: number) {
  const rank =
    mode === 2 ? 2 : tier ? [0, 0, 1, 2, 4, 6, 7, 8][tier] : [0, 1, 2, 3, 4, 5, 6, 7, 7, 8][map]
  const revenge = mode === 2,
    endless = mode === 1
  const title = revenge ? '错题专练' : tier ? tiers[tier] : (lessons[rank]?.skill ?? tiers[rank - 1])
  function deal(mistakes: string[]) {
    if (revenge) {
      const v = shuffled(mistakes.filter((w) => spelling(w)).map((w) => w.toUpperCase())).slice(0, 18)
      if (v.length) while (v.length < 3) v.push(v[v.length % Math.max(1, mistakes.length)] ?? v[0])
      return v
    }
    if ((!tier && rank < 6) || rank <= 1) return deck(rank)
    if (rank === 2 || rank === 4) {
      const words = shuffled([...lessons[rank].pool, ...lessons[rank + 1].pool])
      return deck(rank).map((w) => (w.length === 1 ? w : words.pop()!))
    }
    return shuffled(rank === 6 ? college : ielts).slice(0, rank === 8 ? 10 : 14)
  }
  function targets(mistakes: string[]) {
    const list = deal(mistakes)
    return mode === 4 ? list.slice(-3) : list
  }
  return {
    map,
    tier,
    mode,
    rank,
    title,
    revenge,
    endless,
    duel: mode === 3,
    gauntlet: mode === 4,
    reverse: rank === 8 && !revenge,
    targets,
  }
}
export type Mission = ReturnType<typeof mission>
