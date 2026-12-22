let context: AudioContext | undefined
export function tone(type: 'click' | 'miss' | 'win' | 'shot' | 'boom') {
  if (!window.AudioContext) return
  context ??= new AudioContext()
  const ctx = context
  if (ctx.state === 'suspended') void ctx.resume()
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
