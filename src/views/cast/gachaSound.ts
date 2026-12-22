/** ガチャの効果音。音声ファイルは使わず、その場で音を作る。最初は消音 */
const KEY = 'sokubai-cast-gacha-sound'
let context: AudioContext | null = null

export function soundEnabled(): boolean {
  return localStorage.getItem(KEY) === 'on'
}

export function setSoundEnabled(on: boolean) {
  localStorage.setItem(KEY, on ? 'on' : 'off')
}

function tone(
  frequency: number,
  delay: number,
  length: number,
  volume: number,
  type: OscillatorType = 'sine',
  endFrequency = frequency,
) {
  if (!context) return
  const start = context.currentTime + delay
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, start)
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + length)
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + length)
}

const SOUNDS = {
  /** 玉が落ちる */
  ball: () => {
    tone(1500, 0, 0.08, 0.2, 'triangle')
    tone(1250, 0.13, 0.06, 0.12, 'triangle')
  },
  /** のれんが開く（太鼓） */
  drum: () => tone(150, 0, 0.35, 0.5, 'sine', 55),
  /** はんこ */
  stamp: () => tone(220, 0, 0.12, 0.4, 'triangle', 70),
  /** 大当たりの鐘 */
  bell: () => {
    for (let i = 0; i < 6; i++) {
      tone(i % 2 ? 1865 : 2093, i * 0.13, 0.5, 0.13)
    }
  },
}

function ready(): boolean {
  if (!soundEnabled()) return false
  context ??= new AudioContext()
  void context.resume()
  return true
}

export function playSound(name: keyof typeof SOUNDS) {
  if (ready()) SOUNDS[name]()
}

/** ガラポンが回っている間の、玉がころがる音。返り値を呼ぶと止まる */
export function startRattle(): () => void {
  const timer = window.setInterval(() => {
    if (ready()) tone(500 + Math.random() * 500, 0, 0.04, 0.07, 'square')
  }, 70)
  return () => window.clearInterval(timer)
}
