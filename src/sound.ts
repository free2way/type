import type { MoleSound } from './moleRound'

let context: AudioContext | undefined
function audio() {
  if (!window.AudioContext) return
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}
export function tone(type: 'click' | 'miss' | 'win' | 'shot' | 'boom') {
  const ctx = audio()
  if (!ctx) return
  const [a, b, duration, level] = {
    click: [850, 310, 0.038, 0.045],
    miss: [184, 96, 0.14, 0.08],
    win: [620, 980, 0.12, 0.05],
    shot: [880, 105, 0.1, 0.035],
    boom: [165, 35, 0.25, 0.085],
  }[type]
  const t = ctx.currentTime,
    osc = ctx.createOscillator(),
    gain = ctx.createGain()
  osc.type = type === 'boom' ? 'sawtooth' : type === 'win' ? 'sine' : 'triangle'
  osc.frequency.setValueAtTime(a, t)
  osc.frequency.exponentialRampToValueAtTime(b, t + duration)
  gain.gain.setValueAtTime(level, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + duration)
}
export function moleSound(cue: MoleSound) {
  const ctx = audio()
  if (!ctx) return
  function note(
    hz: number,
    end: number,
    duration: number,
    gain: number,
    delay = 0,
    wave: OscillatorType = 'sine',
  ) {
    const t = ctx!.currentTime + delay
    const osc = ctx!.createOscillator()
    const volume = ctx!.createGain()
    osc.type = wave
    osc.frequency.setValueAtTime(hz, t)
    osc.frequency.exponentialRampToValueAtTime(end, t + duration)
    volume.gain.setValueAtTime(0, t)
    volume.gain.linearRampToValueAtTime(gain, t + 0.004)
    volume.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(volume).connect(ctx!.destination)
    osc.start(t)
    osc.stop(t + duration)
  }
  if (cue === 'pop') return note(320, 1080, 0.16, 0.07)
  if (cue === 'escape') return note(480, 130, 0.24, 0.05)
  if (cue === 'oops') return note(185, 80, 0.17, 0.085, 0, 'triangle')
  if (cue === 'tap') return note(620, 820, 0.09, 0.05)
  if (cue === 'clear' || cue === 'timeout') {
    const melody = cue === 'clear' ? [523, 659, 784, 1047, 1319] : [392, 330, 262]
    melody.forEach((hz, i) => note(hz, hz, 0.36, 0.075, 0.16 + i * 0.11, 'triangle'))
    return
  }
  // A soft wooden knock with a short pitched rebound.
  note(240, 48, 0.16, 0.22, 0.065, 'triangle')
  note(920, 260, 0.06, 0.12, 0.065)
  note(380, 620, 0.13, 0.055, 0.115)
  if (cue !== 'whack') {
    const root = cue === 'gold' ? 988 : 659
    note(root, root, 0.25, 0.065, 0.15)
    note(root * 1.5, root * 1.5, 0.32, 0.055, 0.23)
  }
}

let serial = 0
export function stopSpeech() {
  serial++
  window.speechSynthesis?.cancel()
}
export function speak(text: string, rate: number, failed: () => void, onWord?: (index: number) => void) {
  stopSpeech()
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return failed()
  const id = serial
  const msg = new SpeechSynthesisUtterance(text)
  msg.lang = 'en-US'
  msg.rate = rate
  const voices = speechSynthesis.getVoices()
  const us = voices.filter((v) => v.lang.replace('_', '-') === 'en-US')
  msg.voice =
    us.find((v) => v.name.includes('Samantha')) ?? us.find((v) => v.localService) ?? us[0] ?? null
  msg.onboundary = (e) => {
    if (serial === id && e.name === 'word') onWord?.(e.charIndex)
  }
  msg.onend = () => {
    if (serial === id) onWord?.(-1)
  }
  msg.onerror = () => {
    if (serial === id) {
      onWord?.(-1)
      failed()
    }
  }
  speechSynthesis.speak(msg)
}
