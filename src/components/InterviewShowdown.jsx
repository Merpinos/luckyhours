import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Award, Flame, RotateCcw, Shield, Sparkles, Timer, Trophy, X, Zap } from 'lucide-react'
import BarnabyAvatar from './BarnabyAvatar'

const INTERVIEW_QUESTIONS = [
  {
    id: 'q1',
    question: 'Lucky Hours gives every rookie 1,000 free chips. Why should VegasByte hire you over a toaster?',
    replies: [
      {
        text: 'A toaster burns bread; I burn rival leaderboards while staying strictly cash-free.',
        type: 'witty',
        patienceDelta: -25,
        confidenceDelta: 0,
        rexReaction: 'Hmph. Sharp claws for a feathered pit boss.',
      },
      {
        text: 'I manage live table occupancy and keep players entertained at the fest.',
        type: 'safe',
        patienceDelta: -10,
        confidenceDelta: 0,
        rexReaction: 'Safe, corporate, mildly dull. Next.',
      },
      {
        text: 'Because I can unplug the toaster and tell players the server is down.',
        type: 'cringe',
        patienceDelta: 0,
        confidenceDelta: -20,
        rexReaction: 'Did you just brag about sabotaging uptime?!',
      },
    ],
  },
  {
    id: 'q2',
    question: 'Your Auto-Roulette wheel never stops spinning. Where do you see yourself in 5 minutes?',
    replies: [
      {
        text: 'Landing cleanly on 17 Black while your analysts are still rebooting Excel.',
        type: 'witty',
        patienceDelta: -25,
        confidenceDelta: 0,
        rexReaction: 'Okay, that stung my spreadsheet pride.',
      },
      {
        text: 'Hosting another smooth round with synced Postgres payouts.',
        type: 'safe',
        patienceDelta: -10,
        confidenceDelta: 0,
        rexReaction: 'Predictable—just like a 1:1 coin flip.',
      },
      {
        text: 'Probably dizzy and lying face-down on the green felt.',
        type: 'cringe',
        patienceDelta: 0,
        confidenceDelta: -20,
        rexReaction: 'Security, note that this owl has motion sickness.',
      },
    ],
  },
  {
    id: 'q3',
    question: 'Explain why Lucky Hours puts game outcomes in SQL RPC instead of trusting the browser.',
    replies: [
      {
        text: 'Because DevTools shouldn’t print free chips—only Postgres holds the house keys.',
        type: 'witty',
        patienceDelta: -25,
        confidenceDelta: 0,
        rexReaction: 'Annoyingly solid engineering. I hate that I respect it.',
      },
      {
        text: 'It validates stakes and updates balances atomically on the server.',
        type: 'safe',
        patienceDelta: -10,
        confidenceDelta: 0,
        rexReaction: 'Correct textbook answer. Zero flair, though.',
      },
      {
        text: 'Honestly, JavaScript math scared me so I hid it in SQL.',
        type: 'cringe',
        patienceDelta: 0,
        confidenceDelta: -20,
        rexReaction: 'That is the worst architecture pitch I have ever heard.',
      },
    ],
  },
  {
    id: 'q4',
    question: 'Two friends tap "Join Table" on Lucky Coin at the exact same millisecond. What happens?',
    replies: [
      {
        text: 'Advisory xact-lock steps in like a velvet bouncer—six seats max, zero chaos.',
        type: 'witty',
        patienceDelta: -25,
        confidenceDelta: 0,
        rexReaction: 'A velvet bouncer with Postgres locks? Fair play.',
      },
      {
        text: 'The database checks seat count inside a transaction lock.',
        type: 'safe',
        patienceDelta: -10,
        confidenceDelta: 0,
        rexReaction: 'Acceptable. Barely woke my shark instincts.',
      },
      {
        text: 'They fight over one chair until somebody’s Wi-Fi drops.',
        type: 'cringe',
        patienceDelta: 0,
        confidenceDelta: -20,
        rexReaction: 'So your concurrency model is Thunderdome?!',
      },
    ],
  },
  {
    id: 'q5',
    question: 'Your chips have zero cash value. How do you keep a college fest crowd hyped?',
    replies: [
      {
        text: 'Bragging rights on a live Realtime leaderboard outlast any pocket change.',
        type: 'witty',
        patienceDelta: -25,
        confidenceDelta: 0,
        rexReaction: 'College ego really is stronger than fiat currency.',
      },
      {
        text: 'Three table games plus Auto-Roulette and live seat counts keep it social.',
        type: 'safe',
        patienceDelta: -10,
        confidenceDelta: 0,
        rexReaction: 'Solid feature list, missing some bite.',
      },
      {
        text: 'I threaten to lock them in the Time Machine era 1999 forever.',
        type: 'cringe',
        patienceDelta: 0,
        confidenceDelta: -20,
        rexReaction: 'Please don’t threaten customers with Comic Sans.',
      },
    ],
  },
  {
    id: 'q6',
    question: 'What is your biggest weakness during a 2 AM fest rush?',
    replies: [
      {
        text: 'I get sarcastic after 15 seconds of idle silence—ask my mood meter.',
        type: 'witty',
        patienceDelta: -25,
        confidenceDelta: 0,
        rexReaction: 'Self-awareness AND shade. Dangerous combo.',
      },
      {
        text: 'Occasionally a stale seat takes 90 seconds to expire after disconnect.',
        type: 'safe',
        patienceDelta: -10,
        confidenceDelta: 0,
        rexReaction: 'Honest, at least. Carry on.',
      },
      {
        text: 'My "Join" button literally runs away from users three times.',
        type: 'cringe',
        patienceDelta: 0,
        confidenceDelta: -20,
        rexReaction: 'You built a button with commitment issues?!',
      },
    ],
  },
  {
    id: 'q7',
    question: 'Dice Duel lands on a 7, High Card ties. Why return the stake instead of taking it?',
    replies: [
      {
        text: 'A push keeps friends at the table longer—good hosts don’t mug guests on a tie.',
        type: 'witty',
        patienceDelta: -25,
        confidenceDelta: 0,
        rexReaction: 'Ugh, hospitality actually works. Fine, point taken.',
      },
      {
        text: 'Fair fest rules: ties are a push so your chips come right back.',
        type: 'safe',
        patienceDelta: -10,
        confidenceDelta: 0,
        rexReaction: 'Standard house courtesy. Moving on.',
      },
      {
        text: 'I panicked and forgot how subtraction works on ties.',
        type: 'cringe',
        patienceDelta: 0,
        confidenceDelta: -20,
        rexReaction: 'An accountant shark is crying somewhere right now.',
      },
    ],
  },
  {
    id: 'q8',
    question: 'Last question: why should VegasByte choose Lucky Hours talent over our own bot?',
    replies: [
      {
        text: 'Your bot has spreadsheets; I have a monocle, 60fps roulette physics, and style.',
        type: 'witty',
        patienceDelta: -25,
        confidenceDelta: 0,
        rexReaction: 'Touché, feathers. You’ve got presence.',
      },
      {
        text: 'I already run Realtime multiplayer, error recovery, and mobile layouts.',
        type: 'safe',
        patienceDelta: -10,
        confidenceDelta: 0,
        rexReaction: 'Competent, though my tie is still sharper.',
      },
      {
        text: 'Because my mom uses our site more than I do?',
        type: 'cringe',
        patienceDelta: 0,
        confidenceDelta: -20,
        rexReaction: 'Thank you for reading a random user review out loud.',
      },
    ],
  },
]

const COUNTER_QUESTIONS = [
  'Counter-Question, Rex: Does VegasByte even have a moving European wheel, or just a static PNG?',
  'Wait—why does VegasByte need a shark in sunglasses when your Realtime latency lags behind dial-up?',
  'Tell me, Rex: how many of your users actually trust a platform without atomic SQL payouts?',
]

const DIFFICULTIES = {
  easy: { label: 'Easy', seconds: 12, timeoutPenalty: -10, cringeMultiplier: 0.75 },
  normal: { label: 'Normal', seconds: 10, timeoutPenalty: -15, cringeMultiplier: 1 },
  hard: { label: 'Hard', seconds: 7, timeoutPenalty: -25, cringeMultiplier: 1.25 },
}

const STORAGE_KEY = 'lucky_hours_interview_record'

function shuffleArray(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function loadRecord() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { wins: 0, losses: 0 }
    const parsed = JSON.parse(raw)
    return { wins: Number(parsed.wins) || 0, losses: Number(parsed.losses) || 0 }
  } catch {
    return { wins: 0, losses: 0 }
  }
}

function saveRecord(record) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record))
  } catch {
    // Ignore storage quota issues
  }
}

function RexAvatar({ patience, hitFlash }) {
  const moodClass = patience <= 25 ? 'rex-rattled' : patience <= 60 ? 'rex-tense' : 'rex-smug'
  return (
    <div className={`rex-avatar ${moodClass} ${hitFlash ? 'is-hit' : ''}`} aria-label="Rex the VegasByte Shark">
      <svg viewBox="0 0 120 120" className="rex-svg">
        {/* Dorsal Fin */}
        <path d="M58 8 C66 22, 74 30, 74 38 L46 38 C48 24, 52 16, 58 8 Z" fill="#475569" stroke="#e11d48" strokeWidth="2" />
        {/* Shark Head */}
        <ellipse cx="60" cy="60" rx="36" ry="34" fill="#64748b" stroke="#a855f7" strokeWidth="2.5" />
        {/* Underbelly / Jaw */}
        <path d="M30 68 Q60 94 90 68 Q75 88 60 88 Q45 88 30 68 Z" fill="#e2e8f0" />
        {/* Corporate Sunglasses */}
        <rect x="31" y="45" width="24" height="13" rx="3" fill="#09090b" stroke="#f43f5e" strokeWidth="2" />
        <rect x="65" y="45" width="24" height="13" rx="3" fill="#09090b" stroke="#f43f5e" strokeWidth="2" />
        <line x1="55" y1="50" x2="65" y2="50" stroke="#f43f5e" strokeWidth="2" />
        {/* Smirk / Teeth */}
        <path d="M40 70 Q60 77 80 70" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        <polygon points="48,72 52,77 56,72" fill="#ffffff" />
        <polygon points="64,72 68,77 72,72" fill="#ffffff" />
        {/* Suit Collar & Crimson Tie */}
        <polygon points="34,92 60,115 86,92 78,118 42,118" fill="#1e1b4b" />
        <polygon points="56,93 64,93 66,115 60,119 54,115" fill="#e11d48" />
      </svg>
    </div>
  )
}

export default function InterviewShowdown({ era = 'now', ceoUnlocked, onHireSuccess, onClose }) {
  const [difficulty, setDifficulty] = useState('normal')
  const [deck, setDeck] = useState(() =>
    shuffleArray(INTERVIEW_QUESTIONS).map((q) => ({ ...q, replies: shuffleArray(q.replies) })),
  )
  const [roundIdx, setRoundIdx] = useState(0)
  const [confidence, setConfidence] = useState(100)
  const [patience, setPatience] = useState(100)
  const [wittyStreak, setWittyStreak] = useState(0)
  const [superUsed, setSuperUsed] = useState(false)
  const [timeLeft, setTimeLeft] = useState(DIFFICULTIES.normal.seconds)
  const [typedQuestion, setTypedQuestion] = useState('')
  const [typingDone, setTypingDone] = useState(false)
  const [reaction, setReaction] = useState('Rex adjusts his crimson tie. "Show me why Lucky Hours deserves a pulse."')
  const [shakeTarget, setShakeTarget] = useState(null)
  const [outcome, setOutcome] = useState(null) // 'hired' | 'fired' | null
  const [record, setRecord] = useState(loadRecord)
  const [lockedRound, setLockedRound] = useState(false)

  const timerRef = useRef(null)
  const typeRef = useRef(null)
  const nextTimeoutRef = useRef(null)

  const currentQuestion = deck[roundIdx % deck.length]
  const diffConfig = DIFFICULTIES[difficulty]

  const candidateMood = useMemo(() => {
    if (confidence < 30) return 'PANICKING'
    if (confidence < 60) return 'NERVOUS'
    return 'HAPPY'
  }, [confidence])

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (typeRef.current) {
      clearInterval(typeRef.current)
      typeRef.current = null
    }
    if (nextTimeoutRef.current) {
      clearTimeout(nextTimeoutRef.current)
      nextTimeoutRef.current = null
    }
  }, [])

  const finishMatch = useCallback(
    (result) => {
      clearTimers()
      setOutcome(result)
      setRecord((prev) => {
        const next = {
          wins: prev.wins + (result === 'hired' ? 1 : 0),
          losses: prev.losses + (result === 'fired' ? 1 : 0),
        }
        saveRecord(next)
        return next
      })
      if (result === 'hired') onHireSuccess?.()
    },
    [clearTimers, onHireSuccess],
  )

  const advanceRound = useCallback(
    (nextConfidence, nextPatience) => {
      if (nextPatience <= 0) {
        finishMatch('hired')
        return
      }
      if (nextConfidence <= 0) {
        finishMatch('fired')
        return
      }
      setLockedRound(true)
      nextTimeoutRef.current = setTimeout(() => {
        setRoundIdx((r) => {
          const next = r + 1
          if (next >= deck.length) {
            setDeck(shuffleArray(INTERVIEW_QUESTIONS).map((q) => ({ ...q, replies: shuffleArray(q.replies) })))
            return 0
          }
          return next
        })
        setLockedRound(false)
      }, 950)
    },
    [deck.length, finishMatch],
  )

  // Typewriter effect per question
  useEffect(() => {
    if (outcome || !currentQuestion) return undefined
    clearTimers()
    const full = currentQuestion.question
    let idx = 0
    setTypedQuestion('')
    setTypingDone(false)
    setTimeLeft(diffConfig.seconds)

    typeRef.current = setInterval(() => {
      idx += 1
      setTypedQuestion(full.slice(0, idx))
      if (idx >= full.length) {
        clearInterval(typeRef.current)
        typeRef.current = null
        setTypingDone(true)
      }
    }, 20)

    return () => clearTimers()
  }, [roundIdx, outcome, currentQuestion, diffConfig.seconds, clearTimers])

  // Countdown timer once typing finishes (or immediately active)
  useEffect(() => {
    if (outcome || !typingDone || lockedRound) return undefined
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          timerRef.current = null
          const nextConf = Math.max(0, confidence + diffConfig.timeoutPenalty)
          setConfidence(nextConf)
          setWittyStreak(0)
          setShakeTarget('confidence')
          setReaction('Time up! Rex taps his Rolex: "Silence is not a product roadmap."')
          advanceRound(nextConf, patience)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [outcome, typingDone, lockedRound, confidence, patience, diffConfig.timeoutPenalty, advanceRound])

  const handleReply = (reply) => {
    if (outcome || lockedRound) return
    clearTimers()

    let nextPatience = patience
    let nextConfidence = confidence
    let nextStreak = wittyStreak
    let reactionLine = reply.rexReaction

    if (reply.type === 'witty') {
      nextStreak = wittyStreak + 1
      const isCombo = nextStreak >= 3
      const dmg = isCombo ? reply.patienceDelta * 2 : reply.patienceDelta
      nextPatience = Math.max(0, patience + dmg)
      setShakeTarget('patience')
      if (isCombo) {
        reactionLine = `COMBO x3! Double damage (${dmg})! ${reply.rexReaction}`
        nextStreak = 0
      }
    } else if (reply.type === 'safe') {
      nextStreak = 0
      nextPatience = Math.max(0, patience + reply.patienceDelta)
      setShakeTarget('patience')
    } else {
      nextStreak = 0
      const confDmg = Math.round(reply.confidenceDelta * diffConfig.cringeMultiplier)
      nextConfidence = Math.max(0, confidence + confDmg)
      setShakeTarget('confidence')
    }

    setPatience(nextPatience)
    setConfidence(nextConfidence)
    setWittyStreak(nextStreak)
    setReaction(reactionLine)
    advanceRound(nextConfidence, nextPatience)
  }

  const handleCounterQuestion = () => {
    if (outcome || lockedRound || superUsed || wittyStreak < 2) return
    clearTimers()
    const nextPatience = Math.max(0, patience - 35)
    const nextConfidence = Math.min(100, confidence + 15)
    const line = COUNTER_QUESTIONS[Math.floor(Math.random() * COUNTER_QUESTIONS.length)]
    setSuperUsed(true)
    setPatience(nextPatience)
    setConfidence(nextConfidence)
    setWittyStreak(0)
    setShakeTarget('patience')
    setReaction(`SUPER COUNTER-QUESTION! Barnaby: "${line}" — Rex is rattled!`)
    advanceRound(nextConfidence, nextPatience)
  }

  const rematch = (newDiff = difficulty) => {
    clearTimers()
    setDifficulty(newDiff)
    setDeck(shuffleArray(INTERVIEW_QUESTIONS).map((q) => ({ ...q, replies: shuffleArray(q.replies) })))
    setRoundIdx(0)
    setConfidence(100)
    setPatience(100)
    setWittyStreak(0)
    setSuperUsed(false)
    setTimeLeft(DIFFICULTIES[newDiff].seconds)
    setShakeTarget(null)
    setOutcome(null)
    setLockedRound(false)
    setReaction('Rematch! Rex straightens his VegasByte lapel pin.')
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <section className={`interview-modal office-era-${era}`} role="dialog" aria-modal="true" aria-labelledby="interview-title">
        <header className="interview-header">
          <div className="rival-brand">
            <span className="rival-badge">VEGASBYTE HQ</span>
            <h2 id="interview-title">Hire or Fire — Interview Showdown</h2>
          </div>
          <div className="interview-header-right">
            <span className="record-pill" title="Saved in localStorage">
              <Trophy size={13} /> {record.wins}W – {record.losses}L
            </span>
            <button type="button" className="icon-button" onClick={onClose} aria-label="Close interview">
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Difficulty + Combo Bar */}
        <div className="interview-subbar">
          <div className="diff-group" role="group" aria-label="Interview difficulty">
            {Object.entries(DIFFICULTIES).map(([key, cfg]) => (
              <button
                key={key}
                type="button"
                className={difficulty === key ? 'active' : ''}
                onClick={() => rematch(key)}
              >
                {cfg.label} ({cfg.seconds}s)
              </button>
            ))}
          </div>
          <div className="combo-readout">
            <Flame size={14} /> Witty Streak: <strong>{wittyStreak}/3</strong>
          </div>
        </div>

        {/* Confidence & Patience Meters */}
        <div className="meters-grid">
          <div className={`meter-card ${shakeTarget === 'confidence' ? 'is-shaking' : ''}`}>
            <div className="meter-top">
              <span><Shield size={13} /> BARNABY CONFIDENCE ({candidateMood})</span>
              <strong>{confidence}/100</strong>
            </div>
            <div className="meter-track">
              <div className="meter-fill confidence" style={{ width: `${confidence}%` }} />
            </div>
          </div>

          <div className={`meter-card ${shakeTarget === 'patience' ? 'is-shaking' : ''}`}>
            <div className="meter-top">
              <span>REX PATIENCE (VEGASBYTE)</span>
              <strong>{patience}/100</strong>
            </div>
            <div className="meter-track">
              <div className="meter-fill patience" style={{ width: `${patience}%` }} />
            </div>
          </div>
        </div>

        {outcome ? (
          <div className={`interview-end ${outcome}`}>
            <div className="end-avatars">
              <BarnabyAvatar
                mood={outcome === 'hired' ? 'HAPPY' : 'PANICKING'}
                era={era}
                ceoUnlocked={ceoUnlocked || outcome === 'hired'}
                size="md"
              />
            </div>
            <h3>{outcome === 'hired' ? "YOU'RE HIRED!" : "We'll get back to you…"}</h3>
            <p>
              {outcome === 'hired'
                ? 'Rex slams the offer letter on the desk. Barnaby unlocked the "Employee of the Month" CEO Top Hat!'
                : 'Rex flips his sunglasses down. Shake it off and run it back!'}
            </p>
            {outcome === 'hired' && (
              <div className="hire-reward-banner">
                <Award size={16} /> Reward active: Employee of the Month CEO outfit unlocked on Barnaby!
              </div>
            )}
            <div className="end-actions">
              <button type="button" className="play-button" onClick={() => rematch(difficulty)}>
                <RotateCcw size={16} /> Rematch
              </button>
              <button type="button" className="secondary-btn" onClick={onClose}>
                Back to Casino
              </button>
            </div>
          </div>
        ) : (
          <div className="interview-arena">
            {/* Characters Facing Off */}
            <div className="arena-fighters">
              <div className="fighter candidate">
                <BarnabyAvatar mood={candidateMood} era={era} ceoUnlocked={ceoUnlocked} size="md" />
                <span className="fighter-tag">Barnaby · Lucky Hours</span>
              </div>

              <div className={`arena-timer ${timeLeft <= 3 ? 'urgent' : ''}`}>
                <Timer size={15} />
                <strong>{timeLeft}s</strong>
              </div>

              <div className="fighter interviewer">
                <RexAvatar patience={patience} hitFlash={shakeTarget === 'patience'} />
                <span className="fighter-tag">Rex · VegasByte</span>
              </div>
            </div>

            {/* Typewriter Question Box */}
            <div className="question-box">
              <span className="q-label">REX ASKS (ROUND {roundIdx + 1}):</span>
              <p className="q-text">{typedQuestion || '…'}</p>
            </div>

            {/* Reaction Feed */}
            <div className="reaction-bar" role="status">
              <Sparkles size={14} /> <span>{reaction}</span>
            </div>

            {/* Super Move unlocked at 2+ witty streak */}
            {wittyStreak >= 2 && !superUsed && (
              <button
                type="button"
                className="super-move-btn"
                onClick={handleCounterQuestion}
                disabled={lockedRound}
              >
                <Zap size={16} /> SUPER MOVE: Counter-Question (−35 Rex Patience, +15 Confidence)
              </button>
            )}

            {/* 3 Reply Choices */}
            <div className="replies-stack">
              {currentQuestion.replies.map((reply, idx) => (
                <button
                  key={`${currentQuestion.id}-${idx}`}
                  type="button"
                  className="reply-btn"
                  disabled={lockedRound}
                  onClick={() => handleReply(reply)}
                >
                  <span className="reply-index">{idx + 1}</span>
                  <span>{reply.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
