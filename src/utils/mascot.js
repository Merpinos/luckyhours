export const MASCOT_NAME = 'Barnaby'
export const MASCOT_TITLE = 'Velvet Pit Boss'

export const ERA_LINES = {
  1999: [
    'Hold on, this is loading on dial-up…',
    'Please do not pick up the landline, I am mid-spin!',
    'Best viewed in Netscape Navigator 4.0 at 800×600.',
    'Wait—did my MIDI soundtrack just stop playing?',
  ],
  2010: [
    'Look at those glossy Web 2.0 gradients. Pure luxury.',
    'Beta badge unlocked! Drop shadows make every chip 40% shinier.',
    'Poke me on Facebook if you hit 17 Black.',
  ],
  2077: [
    'Neural link synced. House odds rendered in 0.004ms.',
    'Hologram Barnaby online. Watch the neon chips hover.',
    'Cyber-felt calibrated. Zero latency across Night City.',
  ],
}

const ACTION_LINES = {
  click: {
    HAPPY: [
      'Bold click! Fortune favors decisive fingers.',
      'Another tap, another spin of fate.',
      'I saw that click—high-roller energy!',
    ],
    BORED: [
      'Oh, look who remembered their mouse works.',
      'Clicking randomly is one strategy, I suppose.',
      'Finally! I was about to start counting ceiling tiles.',
    ],
    ANNOYED: [
      'Easy on the mouse, pal. My monocle is rattling.',
      'Tap gently—this velvet table is imported.',
      'Yes, yes, click everything. See if I care.',
    ],
  },
  scrollBottom: {
    HAPPY: [
      'Made it to the velvet basement! Checking the fine print?',
      'Down to the footer—no hidden cash, just pure fest vibes!',
      'Looking for secret chips under the table?',
    ],
    BORED: [
      'Nothing down here except dust and footer links.',
      'Scrolling all the way down just to check on me?',
    ],
    ANNOYED: [
      'Bottom of the page reached. Happy now?',
      'There are no free chips hiding in the footer.',
    ],
  },
  typing: {
    HAPPY: [
      'Ooh, a fresh alias! Pick something legendary.',
      'Typing away—are you writing your winning speech?',
      'Make it catchy. The leaderboard is watching!',
    ],
    BORED: [
      'Searching for your dignity too, or just typing?',
      'Take your time. I only have all night.',
      'Fascinating keystrokes. Truly riveting.',
    ],
    ANNOYED: [
      'Type quieter! Owls have sensitive ears.',
      'Wait—are you typing a complaint about me?',
    ],
  },
  hoverImage: {
    HAPPY: [
      'Admiring the table hardware? Hand-polished every pixel.',
      'Watch that wheel glide—pure Monte Carlo craft.',
      'Careful staring too long, those chips might hypnotize you.',
    ],
    BORED: [
      'Yes, it is a very pretty casino. Going to play or just window-shop?',
      'Looking is free. Spinning costs at least 10 chips.',
    ],
    ANNOYED: [
      'Look with your eyes, don’t smudge the glass.',
      'Stop poking the artwork and place a chip!',
    ],
  },
  copy: {
    HAPPY: [
      'Ctrl+C! Taking notes on my pit boss wisdom?',
      'Copying the secrets of the house? Respect.',
      'Paste responsibly—fictional chips only!',
    ],
    BORED: [
      'Copying text? Must be writing a thriller about this idle screen.',
      'Stealing my lines already? Flattering, honestly.',
    ],
    ANNOYED: [
      'Hey! At least credit Barnaby when you paste that.',
      'Clipboard thief! Put those pixels back.',
    ],
  },
  dblclick: {
    HAPPY: [
      'Double-click! Going all-in on enthusiasm!',
      'Twice as fast, twice as lucky.',
      'Steady there, quick-draw!',
    ],
    BORED: [
      'Double-clicking won’t wake me up faster—actually, it might.',
      'Two clicks? Someone’s caffeinated.',
    ],
    ANNOYED: [
      'One click was plenty, thank you very much!',
      'Stop double-tapping my glass!',
    ],
  },
  resize: {
    HAPPY: [
      'Rearranging the furniture? Everything fits like a tailored tux.',
      'Window resize! Adapting the felt faster than a card sharp.',
      'Desktop, tablet, or phone—Barnaby looks crisp anywhere.',
    ],
    BORED: [
      'Oh good, now we’re doing viewport calisthenics.',
      'Squishing the casino just for entertainment?',
    ],
    ANNOYED: [
      'Whoa! Watch the corners, you almost pinched my feathers!',
      'Stop shaking the casino room!',
    ],
  },
}

export const RUNAWAY_QUIPS = [
  'Whoa—too slow! Try catching me on the left!',
  'Commitment issues, darling. Chase a little harder!',
  'Almost! My wings are faster than your cursor.',
]

export const BORED_QUIPS = [
  'Hello? Anyone there? Even the roulette ball is getting dizzy waiting.',
  '15 seconds of silence… should I deal myself a hand of solitaire?',
  'Wake me up when you decide to risk 10 fictional chips.',
]

export const MISSED_YOU_QUIPS = [
  'You left me alone at the table?! Never wander tabs like that again!',
  'Oh, you’re back! Did the other tab even have velvet felt?',
  'Missed you! I kept your seat warm and guarded your chips.',
]

export function pickMascotLine(action, mood = 'HAPPY', era = 'now', prevLine = '') {
  if (era !== 'now' && Math.random() < 0.35) {
    const eraPool = ERA_LINES[era] || []
    const filtered = eraPool.filter((l) => l !== prevLine)
    if (filtered.length) return filtered[Math.floor(Math.random() * filtered.length)]
  }

  const byAction = ACTION_LINES[action]
  if (!byAction) return prevLine

  const moodKey = byAction[mood] ? mood : 'HAPPY'
  const pool = byAction[moodKey]
  const candidates = pool.filter((l) => l !== prevLine)
  const list = candidates.length ? candidates : pool
  return list[Math.floor(Math.random() * list.length)]
}
