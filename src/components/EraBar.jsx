import React from 'react'
import { Award, Clock, MessageSquare, Swords, ThumbsUp } from 'lucide-react'

const ERAS = [
  { id: '1999', label: '1999' },
  { id: '2010', label: '2010' },
  { id: '2077', label: '2077' },
  { id: 'now', label: 'Now' },
]

export default function EraBar({
  era,
  onChangeEra,
  onOpenInterview,
  onOpenFeedback,
  onOpenRoastForm,
  ceoUnlocked,
}) {
  return (
    <>
      {era === '1999' && (
        <div className="retro-1999-banner" role="region" aria-label="1999 Guestbook Banner">
          <span className="retro-marquee">
            ★ WELCOME TO LUCKY HOURS CASINO NIGHT ★ NO REAL MONEY ★ FREE 1,000 CHIPS ★ BEST VIEWED IN 800x600 ★
          </span>
          <span className="retro-counter">You are visitor #000042</span>
        </div>
      )}

      <div className="fest-drops-bar" role="toolbar" aria-label="Time Machine and Fest Drops">
        <div className="era-switcher" role="group" aria-label="Time Machine era switcher">
          <span className="era-label">
            <Clock size={12} /> ERA
          </span>
          {ERAS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`era-btn ${era === item.id ? 'active' : ''}`}
              onClick={() => onChangeEra(item.id)}
              aria-pressed={era === item.id}
            >
              {item.label}
            </button>
          ))}
          {era === '2010' && <span className="web2-badge">Web 2.0</span>}
        </div>

        <div className="drops-actions">
          <button type="button" className="drop-nav-btn" onClick={onOpenInterview}>
            <Swords size={13} />
            <span>Hire or Fire</span>
            {ceoUnlocked && <Award size={12} className="ceo-mini-icon" />}
          </button>
          <button type="button" className="drop-nav-btn" onClick={onOpenFeedback}>
            <MessageSquare size={13} />
            <span>Feedback Ledger</span>
          </button>
          <button type="button" className="drop-nav-btn" onClick={onOpenRoastForm}>
            <ThumbsUp size={13} />
            <span>Roast My Form</span>
          </button>
        </div>
      </div>
    </>
  )
}
