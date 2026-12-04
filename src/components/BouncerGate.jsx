import React, { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import BarnabyAvatar from './BarnabyAvatar'

const WRONG_LINES = [
  'That answer missed the velvet rope. Try the number from your welcome chips.',
  'No entry yet—the house gives every new player a stack. How many?',
  'The chips are free, but the answer needs a little more counting.',
]

function isCorrectAnswer(value) {
  const normalized = value.trim().toLowerCase().replace(/[\s,.-]/g, '')
  return ['1000', '1000chips', 'onethousand', 'onethousandchips'].includes(normalized)
}

export default function BouncerGate({ onPass, onSpeak }) {
  const [answer, setAnswer] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [lockUntil, setLockUntil] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState('')
  const [lineIndex, setLineIndex] = useState(-1)

  useEffect(() => {
    if (!lockUntil) return undefined
    const tick = () => {
      const left = Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000))
      setSeconds(left)
      if (left === 0) {
        setLockUntil(0)
        setAttempts(0)
        setError('The velvet rope is open again. Give it another try.')
      }
    }
    tick()
    const timer = window.setInterval(tick, 250)
    return () => window.clearInterval(timer)
  }, [lockUntil])

  const submit = (event) => {
    event.preventDefault()
    if (lockUntil > Date.now()) return
    if (isCorrectAnswer(answer)) {
      try { window.sessionStorage.setItem('lucky_hours_bouncer_passed', '1') } catch { /* storage can be disabled */ }
      onSpeak('Right answer. The velvet rope parts—welcome to Lucky Hours!', 'HAPPY')
      onPass()
      return
    }
    const nextAttempt = attempts + 1
    const nextIndex = (lineIndex + 1) % WRONG_LINES.length
    setAttempts(nextAttempt)
    setLineIndex(nextIndex)
    setAnswer('')
    setError(nextAttempt >= 3 ? 'Three misses. The bouncer is taking a 15-second break.' : WRONG_LINES[nextIndex])
    onSpeak(WRONG_LINES[nextIndex], 'ANNOYED')
    if (nextAttempt >= 3) setLockUntil(Date.now() + 15_000)
  }

  const locked = seconds > 0
  return (
    <main className="bouncer-screen">
      <section className="bouncer-card" role="dialog" aria-modal="true" aria-labelledby="bouncer-title">
        <div className="bouncer-seal"><ShieldCheck size={20} /></div>
        <p className="eyebrow">BARNABY’S VELVET ROPE</p>
        <div className="bouncer-owl"><BarnabyAvatar mood={locked ? 'ANNOYED' : 'HAPPY'} era="now" size="md" /></div>
        <h1 id="bouncer-title">Quick question<br /><em>before you come in.</em></h1>
        <p className="bouncer-riddle">How many free play chips does every new Lucky Hours player start with?</p>
        <form onSubmit={submit}>
          <label htmlFor="bouncer-answer">YOUR ANSWER</label>
          <div className="bouncer-input-row">
            <input id="bouncer-answer" value={answer} onChange={(event) => setAnswer(event.target.value)} disabled={locked} autoComplete="off" aria-describedby="bouncer-feedback" placeholder="A number is fine" />
            <button type="submit" disabled={locked || !answer.trim()}>{locked ? `Wait ${seconds}s` : 'Answer'}</button>
          </div>
          <p id="bouncer-feedback" className={error ? 'bouncer-feedback error' : 'bouncer-feedback'} role="status" aria-live="polite">
            {locked ? `The rope opens again in ${seconds} seconds.` : error || 'A little house trivia earns your way in.'}
          </p>
        </form>
        <div className="bouncer-foot">Three wrong guesses means a short breather. No hard feelings.</div>
      </section>
    </main>
  )
}
