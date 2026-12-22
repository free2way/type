import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Command,
  CornerDownLeft,
  Delete,
  MoveRight,
  ArrowBigUp,
} from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import type { KeyboardLayout } from './library'

type Key = { code: string; label: ReactNode; key: string; size: number; alt?: string; mod?: boolean }
const mod = (code: string, label: ReactNode, size = 1, key = code): Key => ({
  code,
  label,
  key,
  size,
  mod: true,
})
const letter = (key: string): Key => ({ code: 'Key' + key, key: key.toLowerCase(), label: key, size: 1 })
const symbol = (code: string, key: string, alt: string, size = 1): Key => ({
  code,
  label: key,
  alt,
  key,
  size,
})
const rows = [
  [
    mod('Escape', 'Esc'),
    ...Array.from('1234567890', (n, i) => symbol('Digit' + n, n, '!@#$%^&*()'[i])),
    symbol('Minus', '-', '_'),
    symbol('Equal', '=', '+'),
    mod(
      'Backspace',
      <>
        Backspace <Delete />
      </>,
      2,
    ),
  ],
  [
    mod(
      'Tab',
      <>
        Tab <MoveRight />
      </>,
      1.5,
    ),
    ...Array.from('QWERTYUIOP', letter),
    symbol('BracketLeft', '[', '{'),
    symbol('BracketRight', ']', '}'),
    symbol('Backslash', '\\', '|', 1.5),
  ],
  [
    mod('CapsLock', 'Caps Lock', 1.75),
    ...Array.from('ASDFGHJKL', letter),
    symbol('Semicolon', ';', ':'),
    symbol('Quote', "'", '"'),
    mod(
      'Enter',
      <>
        Enter <CornerDownLeft />
      </>,
      2.25,
    ),
  ],
  [
    mod(
      'ShiftLeft',
      <>
        <ArrowBigUp /> Shift
      </>,
      2.25,
      'Shift',
    ),
    ...Array.from('ZXCVBNM', letter),
    symbol('Comma', ',', '<'),
    symbol('Period', '.', '>'),
    symbol('Slash', '/', '?'),
    mod(
      'ShiftRight',
      <>
        Shift <ArrowBigUp />
      </>,
      2.75,
      'Shift',
    ),
  ],
  [
    mod('ControlLeft', 'Ctrl', 1.25),
    symbol('Backquote', String.fromCharCode(96), '~'),
    mod('AltLeft', 'Alt'),
    mod(
      'MetaLeft',
      <>
        <Command /> Cmd
      </>,
      1.25,
    ),
    {
      ...mod(
        'Space',
        <span className="spaceLogo">
          <img src="/wing.svg" alt="" />
        </span>,
        5,
        ' ',
      ),
      mod: false,
    },
    mod(
      'MetaRight',
      <>
        <Command /> Cmd
      </>,
      1.25,
    ),
    mod('AltRight', 'Alt', 1.25),
    mod('ArrowLeft', <ArrowLeft />),
    mod('ArrowUp', <ArrowUp />),
    mod('ArrowDown', <ArrowDown />),
    mod('ArrowRight', <ArrowRight />),
  ],
]
const keyList = rows.flat()
export function Keyboard({
  target,
  hit,
  press,
  layout,
}: {
  target: string
  hit: { code: string; bad: boolean }
  press: (key: string, code: string) => void
  layout: KeyboardLayout
}) {
  const [shift, setShift] = useState(false)
  const [caps, setCaps] = useState(false)
  const [held, setHeld] = useState<string[]>([])
  useEffect(() => {
    function down(e: KeyboardEvent) {
      if (e.repeat || document.querySelector('dialog[open]')) return
      setHeld((prev) => [...prev, e.code])
      setCaps(e.getModifierState('CapsLock'))
    }
    function up(e: KeyboardEvent) {
      setHeld((prev) => prev.filter((code) => code !== e.code))
    }
    function blur() {
      setHeld([])
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [])
  const next = target && keyList.find((k) => k.key === target.toLowerCase() || k.alt === target)
  const needsShift =
    next &&
    (next.alt === target || (next.code.startsWith('Key') && (target !== target.toLowerCase()) !== caps))
  const shifted = shift || held.some((k) => k.startsWith('Shift'))
  return (
    <div className="keyboardArea">
      <div className="keyboard" aria-label={layout === 'mac' ? 'Mac 屏幕键盘' : 'Windows 屏幕键盘'}>
        {rows.map((row, i) => (
          <div key={i} className="row">
            {row.map((k) => {
              const isShift = k.key === 'Shift'
              const active =
                held.includes(k.code) ||
                hit.code === k.code ||
                (shift && isShift) ||
                (caps && k.code === 'CapsLock')
              const hint = k === next || (isShift && needsShift)
              const classes = [
                'key',
                k.mod ? 'modifier' : '',
                k.alt ? 'symbol' : '',
                hint ? 'hint' : '',
                active ? 'pressed' : '',
                hit.code === k.code && hit.bad ? 'bad' : '',
              ].join(' ')
              const label =
                k.code.startsWith('Meta')
                  ? layout === 'mac'
                    ? <><Command /> Cmd</>
                    : '⊞ Win'
                  : k.code.startsWith('Alt')
                    ? layout === 'mac'
                      ? '⌥ Option'
                      : 'Alt'
                    : k.label
              return (
                <div className="slot" key={k.code} style={{ flex: k.size }}>
                  <button
                    tabIndex={-1}
                    aria-label={k.code}
                    data-code={k.code}
                    className={classes}
                    onClick={() => {
                      if (isShift) {
                        setShift(!shift)
                        return
                      }
                      if (k.code === 'CapsLock') {
                        setCaps(!caps)
                        return
                      }
                      const key =
                        shifted && k.alt ? k.alt : shifted !== caps ? k.key.toUpperCase() : k.key
                      press(k.key.length === 1 ? key : k.key, k.code)
                      if (k.key.length === 1) setShift(false)
                    }}
                  >
                    <span className="face">
                      {k.alt ? (
                        <>
                          <small>{k.alt}</small>
                          {k.label}
                        </>
                      ) : (
                        label
                      )}
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
