let ctx: AudioContext | null = null
let enabled = true
let masterVol = 0.7
function ensureCtx() {
  if (!ctx) {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext
    ctx = new Ctx()
  }
}
function beep(freq: number, type: OscillatorType, durationMs: number, volume: number) {
  if (!enabled) return
  ensureCtx()
  if (!ctx) return
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.value = volume * masterVol
  osc.connect(gain)
  gain.connect(ctx.destination)
  const now = ctx.currentTime
  osc.start(now)
  osc.stop(now + durationMs / 1000)
}
export function sfx(event: 'move' | 'rotate' | 'lock' | 'clear' | 'drop' | 'gameover' | 'pause' | 'resume') {
  switch (event) {
    case 'move': beep(520, 'triangle', 40, 0.05); break
    case 'rotate': beep(640, 'square', 50, 0.06); break
    case 'drop': beep(440, 'sawtooth', 60, 0.06); break
    case 'lock': beep(300, 'square', 80, 0.08); break
    case 'clear': beep(800, 'triangle', 120, 0.08); break
    case 'pause': beep(220, 'sine', 80, 0.06); break
    case 'resume': beep(440, 'sine', 80, 0.06); break
    case 'gameover': beep(160, 'square', 200, 0.1); break
  }
}
export function setSfxEnabled(v: boolean) { enabled = v }
export function getSfxEnabled() { return enabled }
export function setSfxVolume(v: number) { masterVol = Math.max(0, Math.min(1, v)) }
export function getSfxVolume() { return masterVol }
