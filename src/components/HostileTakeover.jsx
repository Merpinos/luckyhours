import React, { useEffect, useState } from 'react'
import { LockKeyhole, ShieldAlert, X } from 'lucide-react'
import BarnabyAvatar from './BarnabyAvatar'

export default function HostileTakeover({ phase, era, onSpeak, onRescue }) {
  const [typed, setTyped] = useState('')
  const [hintOpen, setHintOpen] = useState(false)

  useEffect(() => {
    if (phase !== 'intrusion') return undefined
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.key.length !== 1) return
      if (event.target?.matches?.('input, textarea, select, [contenteditable="true"]')) return
      const next = `${typed}${event.key}`.toUpperCase().slice(-7)
      setTyped(next)
      if (next === 'BARNABY') onRescue()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase, typed, onRescue])

  useEffect(() => {
    if (phase === 'intrusion') onSpeak('Psst… my name is the key. Seven letters. You can also try the little lock.', 'SCARED')
    if (phase === 'rescuing') onSpeak('You came back for me! Let’s put this place together.', 'HAPPY')
  }, [phase, onSpeak])

  if (!phase) return null
  if (phase === 'breaking') return <div className="takeover-warning" role="status" aria-live="assertive"><span>⚠</span> SIGNAL BREACH DETECTED</div>

  return (
    <div className={`takeover-backdrop takeover-${phase}`} role="dialog" aria-modal="true" aria-labelledby="takeover-title">
      <section className="takeover-card">
        {phase === 'intrusion' ? (
          <>
            <div className="takeover-brand"><span className="rex-emblem">V</span><span className="rex-mascot" role="img" aria-label="Rex the cyber fox">🦊</span><span>VEGASBYTE <small>REX · RIVAL PIT FOX · UNAUTHORIZED TAKEOVER</small></span><button type="button" aria-label="Toggle rescue hint" onClick={() => setHintOpen((value) => !value)}><X size={16} /></button></div>
            <div className="takeover-broken">SYSTEM OVERRIDE · 0xB4RN</div>
            <p className="takeover-eyebrow"><ShieldAlert size={14} /> VEGASBYTE HAS ENTERED THE BUILDING</p>
            <h1 id="takeover-title">Don’t worry.<br /><em>We fixed it.</em></h1>
            <p className="takeover-tagline">— Rex, Chief Vibe Auditor. Your owl was running on vibes and lint.</p>
            <div className="takeover-capture">
              <div className="takeover-cage"><BarnabyAvatar mood="SCARED" era={era} size="md" /></div>
              <div><span className="captive-label">BARNABY · SCARED</span><p>“The site is all yours… but I’m not great at cage doors.”</p></div>
              <button type="button" className="hidden-lock" aria-label="Secret rescue control: free Barnaby" title="Try the lock" onClick={onRescue}><LockKeyhole size={17} /></button>
            </div>
            <button type="button" className="takeover-hint" onClick={() => setHintOpen((value) => !value)}>{hintOpen ? 'Hint: type BARNABY anywhere, or click the little lock.' : 'A tiny whisper from the cage… show hint'}</button>
            <div className="takeover-footer"><span>HOSTILE TAKEOVER · REVERSIBLE</span><span>{typed ? `${typed.length}/7 LETTERS` : 'THE HOUSE IS STILL LIVE'}</span></div>
          </>
        ) : (
          <div className="rescue-message"><span className="rescue-star">✦</span><p>{phase === 'rescuing' ? 'REPAIRING THE VELVET…' : 'THE CASINO IS BACK'}</p><h2>Barnaby’s free.</h2></div>
        )}
      </section>
    </div>
  )
}
