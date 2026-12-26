// Small, locally synthesised effects. Each mounted game owns its ambience.
export function flightAudio(map: number, enabled: () => boolean) {
  let ctx: AudioContext | undefined, wind: GainNode | undefined, noise: AudioBuffer | undefined
  function start() {
    if (!enabled() || !window.AudioContext) return
    if (!ctx) {
      const c = (ctx = new AudioContext())
      const buffer = (noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate))
      const channel = buffer.getChannelData(0)
      for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1
      const loop = c.createBufferSource(),
        filter = c.createBiquadFilter()
      loop.buffer = buffer
      loop.loop = true
      filter.type = 'lowpass'
      filter.frequency.value = [420, 330, 500, 160, 680, 250, 330, 990, 120, 190][map]
      wind = c.createGain()
      wind.gain.value = 0
      loop.connect(filter).connect(wind).connect(c.destination)
      loop.start()
      const sweep = c.createOscillator(),
        amount = c.createGain()
      sweep.frequency.value = 0.23 + map * 0.013
      amount.gain.value = filter.frequency.value * 0.43
      sweep.connect(amount).connect(filter.frequency)
      sweep.start()
    }
    if (ctx.state === 'suspended') void ctx.resume()
  }
  function ambience(active: boolean) {
    if (active) start()
    if (wind && ctx) wind.gain.setTargetAtTime(enabled() && active ? 0.038 : 0, ctx.currentTime, 0.025)
  }
  function cue(name: 'boom' | 'laser' | 'pickup' | 'blast' | 'alert' | 'pulse') {
    if (!ctx || !enabled()) return
    const c = ctx,
      t = c.currentTime
    const gain = c.createGain(),
      blast = name === 'blast'
    let length = blast ? 0.85 : 0.29
    if (blast || name === 'boom') {
      const n = c.createBufferSource(),
        f = c.createBiquadFilter()
      n.buffer = noise!
      f.frequency.setValueAtTime(1450, t)
      f.frequency.exponentialRampToValueAtTime(95, t + length)
      n.connect(f).connect(gain)
      n.start(t)
      n.stop(t + length)
    } else {
      const n = c.createOscillator()
      const [a, b, d] = {
        pulse: [720, 94, 0.115],
        laser: [1230, 180, 0.15],
        pickup: [460, 1390, 0.24],
        alert: [130, 340, 0.52],
      }[name]
      length = d
      n.type = 'triangle'
      n.frequency.setValueAtTime(a, t)
      n.frequency.exponentialRampToValueAtTime(b, t + d)
      n.connect(gain)
      n.start(t)
      n.stop(t + d)
    }
    gain.gain.setValueAtTime(blast ? 0.42 : name === 'boom' ? 0.24 : 0.09, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
    gain.connect(c.destination)
  }
  return {
    cue,
    ambience,
    stop() {
      void ctx?.close()
    },
  }
}
