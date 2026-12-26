import { useEffect, useRef } from 'react'
import { sprite } from './pixel'
import { airframe } from './airspace'
import { Dialog } from './Panels'
import { aircraft, useTraining, useLog, longest, colors } from './training'
import { Check, Coins } from './icons'

function Preview({ index, retro, paint }: { index: number; retro: boolean; paint: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const g = canvas.getContext('2d')!
    g.clearRect(0, 0, 108, 80)
    g.imageSmoothingEnabled = !retro
    g.drawImage(retro ? sprite(0, index, paint) : airframe('player', 0, index, 0, paint), 0, 0, 108, 80)
  }, [index, retro, paint])
  return (
    <canvas
      style={{ imageRendering: retro ? 'pixelated' : 'auto' }}
      width={108}
      height={80}
      aria-hidden="true"
      ref={ref}
    />
  )
}
export function Hangar({ close, retro }: { close: () => void; retro: boolean }) {
  const train = useTraining()
  const { coins, ship, owned, career: c, paint = 0, days } = useLog()
  const clears = c?.maps.length ?? 0
  const badges = [
    ['首次通关', clears > 0],
    ['十连击', (c?.peak ?? 0) >= 10],
    ['零失误', c?.perfect],
    ['生存三波', (c?.survival ?? 0) >= 4],
    ['全地图', clears === 10],
    ['试炼王牌', c?.ace],
  ] as const
  const count = badges.filter((b) => b[1]).length
  const paints = [
    ['原装', true],
    ['碧海', clears > 0],
    ['蔷薇', longest(days) >= 3],
    ['鎏金', !!c?.ace],
  ] as const
  return (
    <Dialog title="战机机库" close={close} large>
      <div className="wallet">
        <Coins />
        {coins} 金币
      </div>
      <details className="pilotBadges">
        <summary>
          飞行员 Lv.{1 + count}　·　勋章 {count} / 6　·　涂装
        </summary>
        <div>
          {badges.map(([label, ok]) => (
            <span key={label} className={ok ? 'earned' : ''}>
              {label}
            </span>
          ))}
        </div>
        <p className="note">
          航线已通过 {clears} / 10 张地图。
          {clears < 3 ? '通过三张不同地图后开启王牌试炼。' : '已解锁王牌试炼。'}
        </p>
        <div>
          {paints.map(([name, ok], i) => (
            <button key={name} disabled={!ok} aria-pressed={paint === i} onClick={() => train.paint(i)}>
              <i style={{ background: colors[i] || aircraft[ship].body }} />
              {name}
            </button>
          ))}
        </div>
        <p className="note">首次通关解锁碧海，连续学习三天解锁蔷薇，完成王牌试炼解锁鎏金。</p>
      </details>
      <div className="hangarList">
        {aircraft.map((plane, index) => {
          const have = owned.includes(index),
            selected = ship === index
          return (
            <div key={plane.name} className={selected ? 'airframe selectedPlane' : 'airframe'}>
              <Preview index={index} retro={retro} paint={paint} />
              <div>
                <h3>{plane.name}</h3>
                <p>{plane.desc}</p>
              </div>
              <button
                disabled={selected || (!have && coins < plane.price)}
                onClick={() => train.equip(index)}
              >
                {selected ? (
                  <>
                    <Check />
                    已装备
                  </>
                ) : have ? (
                  '装备'
                ) : (
                  '解锁 · ' + plane.price + ' 金币'
                )}
              </button>
            </div>
          )
        })}
      </div>
      <p className="note">
        完成一个单词可得 2 金币，游戏中完成单个字母可得 1 金币。每日挑战另奖 20
        金币。解锁后自动装备，已拥有的战机可自由更换。
      </p>
    </Dialog>
  )
}
