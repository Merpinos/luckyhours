export const WHEEL_NUMBERS = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
  5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
]

export const RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
])

export const getNumberColor = (num) => {
  if (num === 0) return 'green'
  return RED_NUMBERS.has(num) ? 'red' : 'black'
}

export const TABLE_ROWS = [
  [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36],
  [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35],
  [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34],
]

// Racetrack oval layout matching European wheel sequence around the stadium track
export const RACETRACK_TOP = [5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3]
export const RACETRACK_RIGHT = [26, 0, 32]
export const RACETRACK_BOTTOM = [15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8]
export const RACETRACK_LEFT = [23, 10]

export const RACETRACK_SECTORS = [
  {
    id: 'tier',
    label: 'TIER',
    numbers: [27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33],
  },
  {
    id: 'orphelins',
    label: 'ORPHELINS',
    numbers: [1, 20, 14, 31, 9, 17, 34, 6],
  },
  {
    id: 'voisins',
    label: 'VOISINS',
    numbers: [22, 18, 29, 7, 28, 12, 35, 3, 26, 0, 32, 15, 19, 4, 21, 2, 25],
  },
  {
    id: 'zero',
    label: 'ZERO',
    numbers: [12, 35, 3, 26, 0, 32, 15],
  },
]

export const CHIP_DENOMS = [
  { value: 10, bg: '#6e7b8b', ring: '#e4eaf2', text: '#ffffff' },
  { value: 25, bg: '#228b59', ring: '#d8f6e5', text: '#ffffff' },
  { value: 50, bg: '#d4702f', ring: '#fde1ca', text: '#ffffff' },
  { value: 100, bg: '#1e222b', ring: '#dfb865', text: '#f6e7c1' },
  { value: 250, bg: '#7b3fb5', ring: '#eedbfa', text: '#ffffff' },
  { value: 500, bg: '#b62834', ring: '#f9d4d7', text: '#ffffff' },
]

export function getNeighbors(num, count = 2) {
  const idx = WHEEL_NUMBERS.indexOf(num)
  if (idx === -1) return [num]
  const total = WHEEL_NUMBERS.length
  const out = []
  for (let offset = -count; offset <= count; offset += 1) {
    out.push(WHEEL_NUMBERS[(idx + offset + total) % total])
  }
  return out
}

export function getCoveredNumbers(betKey) {
  const covered = new Set()
  if (!betKey) return covered
  if (betKey.startsWith('straight:')) {
    covered.add(Number(betKey.split(':')[1]))
    return covered
  }
  if (betKey === 'red') return new Set(RED_NUMBERS)
  if (betKey === 'black') {
    for (let n = 1; n <= 36; n += 1) if (!RED_NUMBERS.has(n)) covered.add(n)
    return covered
  }
  if (betKey === 'even') {
    for (let n = 2; n <= 36; n += 2) covered.add(n)
    return covered
  }
  if (betKey === 'odd') {
    for (let n = 1; n <= 35; n += 2) covered.add(n)
    return covered
  }
  if (betKey === 'low') {
    for (let n = 1; n <= 18; n += 1) covered.add(n)
    return covered
  }
  if (betKey === 'high') {
    for (let n = 19; n <= 36; n += 1) covered.add(n)
    return covered
  }
  if (betKey === 'dozen:1') {
    for (let n = 1; n <= 12; n += 1) covered.add(n)
    return covered
  }
  if (betKey === 'dozen:2') {
    for (let n = 13; n <= 24; n += 1) covered.add(n)
    return covered
  }
  if (betKey === 'dozen:3') {
    for (let n = 25; n <= 36; n += 1) covered.add(n)
    return covered
  }
  if (betKey === 'col:1') {
    for (let n = 1; n <= 34; n += 3) covered.add(n)
    return covered
  }
  if (betKey === 'col:2') {
    for (let n = 2; n <= 35; n += 3) covered.add(n)
    return covered
  }
  if (betKey === 'col:3') {
    for (let n = 3; n <= 36; n += 3) covered.add(n)
    return covered
  }
  return covered
}

export function getChipStyleForAmount(amount) {
  for (let i = CHIP_DENOMS.length - 1; i >= 0; i -= 1) {
    if (amount >= CHIP_DENOMS[i].value) return CHIP_DENOMS[i]
  }
  return CHIP_DENOMS[0]
}

export function formatChipLabel(amount) {
  if (amount >= 1000) {
    const k = amount / 1000
    return Number.isInteger(k) ? `${k}K` : `${k.toFixed(1)}K`
  }
  return String(amount)
}

let audioCtx = null
export function playRouletteSound(type, enabled = true) {
  if (!enabled || typeof window === 'undefined') return
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    if (!audioCtx) audioCtx = new Ctx()
    if (audioCtx.state === 'suspended') audioCtx.resume()

    const now = audioCtx.currentTime
    const osc = audioCtx.createOscillator()
    const gain = audioCtx.createGain()
    osc.connect(gain)
    gain.connect(audioCtx.destination)

    if (type === 'chip') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(1150, now)
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.05)
      gain.gain.setValueAtTime(0.08, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
      osc.start(now)
      osc.stop(now + 0.065)
    } else if (type === 'spin') {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(320, now)
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.18)
      gain.gain.setValueAtTime(0.06, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22)
      osc.start(now)
      osc.stop(now + 0.23)
    } else if (type === 'drop') {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(640, now)
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.09)
      gain.gain.setValueAtTime(0.09, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1)
      osc.start(now)
      osc.stop(now + 0.11)
    } else if (type === 'win') {
      const notes = [523.25, 659.25, 783.99, 1046.5]
      notes.forEach((freq, idx) => {
        const o = audioCtx.createOscillator()
        const g = audioCtx.createGain()
        o.type = 'triangle'
        o.connect(g)
        g.connect(audioCtx.destination)
        const start = now + idx * 0.075
        o.frequency.setValueAtTime(freq, start)
        g.gain.setValueAtTime(0.07, start)
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.28)
        o.start(start)
        o.stop(start + 0.3)
      })
      osc.disconnect()
      gain.disconnect()
    }
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}
