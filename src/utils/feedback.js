const RAW_FEEDBACK_LINES = [
  'III;1796235900;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW93bC8xMjA=;Used it at 2 AM. It judged me silently. Still useful.',
  'IV;1795870800;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW1vbS8xMjA=;My mom found this site. Now she uses it more than me.',
  'V;1796262600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWJvc3MvMTIw;Found what I needed faster than my excuses.',
  'II;1795967100;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLXNwaW4vMTIw;.won sdneirf tseb era I dna rennips gnidaol ehT',
  'V;1796112600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWVuZW15LzEyMA==;Recommended it to my enemies. Now they\'re productive.',
]

const ROMAN_VALUES = { I: 1, V: 5, X: 10 }

export function parseRomanRating(roman = '') {
  const clean = roman.trim().toUpperCase()
  let total = 0
  for (let i = 0; i < clean.length; i += 1) {
    const curr = ROMAN_VALUES[clean[i]] || 0
    const next = ROMAN_VALUES[clean[i + 1]] || 0
    total += curr < next ? -curr : curr
  }
  return Math.min(5, Math.max(1, total || 1))
}

export function decodeBase64Url(encoded = '') {
  try {
    const decoded = window.atob(encoded.trim())
    const url = new URL(decoded)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : ''
  } catch {
    return ''
  }
}

export function formatIstDate(unixSeconds) {
  const date = new Date(Number(unixSeconds) * 1000)
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date) + ' IST'
}

function fixReversedComment(text = '') {
  const trimmed = text.trim()
  // Detect reversed sentence starting with punctuation or reversed English pattern
  const looksReversed =
    /^[.!?]/.test(trimmed) ||
    /\s(ehT|dna|era)\b/.test(trimmed)
  if (!looksReversed) return { text: trimmed, wasReversed: false }
  return {
    text: [...trimmed].reverse().join(''),
    wasReversed: true,
  }
}

const MASCOT_REACTIONS_BY_SEED = {
  'sns-owl': 'Barnaby: "At 2 AM, owls are legally required to judge gently."',
  'sns-mom': 'Barnaby: "Tell your mom the VIP roulette seat is always open for her!"',
  'sns-boss': 'Barnaby: "Faster than an excuse, smoother than a Monte Carlo shuffle."',
  'sns-spin': 'Barnaby: "Fixed your backwards text—and yes, the spinner loves you too."',
  'sns-enemy': 'Barnaby: "Turning rivals into regulars is Peak Pit Boss diplomacy."',
}

export function getDecodedFeedback() {
  const records = RAW_FEEDBACK_LINES.map((line, idx) => {
    const [roman, tsRaw, b64Photo, rawComment] = line.split(';')
    const rating = parseRomanRating(roman)
    const timestamp = Number(tsRaw)
    const photoUrl = decodeBase64Url(b64Photo)
    const { text: comment, wasReversed } = fixReversedComment(rawComment)

    const seedMatch = photoUrl.match(/seed\/([^/]+)/)
    const seed = seedMatch ? seedMatch[1] : `guest-${idx}`
    const authorLabel = seed.replace('sns-', '').toUpperCase()

    return {
      id: `${timestamp}-${idx}`,
      roman,
      rating,
      timestamp,
      dateIst: formatIstDate(timestamp),
      photoUrl,
      authorLabel,
      comment,
      wasReversed,
      mascotReaction:
        MASCOT_REACTIONS_BY_SEED[seed] ||
        (rating >= 4
          ? 'Barnaby: "Tip of the monocle for the generous stars!"'
          : 'Barnaby: "Fair critique. Adjusting the felt immediately."'),
    }
  }).sort((a, b) => b.timestamp - a.timestamp)

  const average =
    records.reduce((sum, item) => sum + item.rating, 0) / (records.length || 1)

  const overallMood = average >= 4 ? 'HAPPY' : average >= 3 ? 'NEUTRAL' : 'SAD'

  return {
    records,
    average,
    overallMood,
  }
}
