import React, { useMemo, useState } from 'react'
import { MessageSquareQuote, Star, X } from 'lucide-react'
import BarnabyAvatar from './BarnabyAvatar'
import { getDecodedFeedback } from '../utils/feedback'

function StarRow({ count, max = 5 }) {
  return (
    <span className="ledger-stars" aria-label={`${count} out of ${max} stars`}>
      {Array.from({ length: max }, (_, idx) => (
        <Star
          key={idx}
          size={14}
          className={idx < count ? 'star-filled' : 'star-empty'}
          fill={idx < count ? 'currentColor' : 'none'}
        />
      ))}
    </span>
  )
}

function ProfileAvatar({ src, label }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div className="ledger-avatar-fallback" aria-label={`${label} avatar`}>
        {label.slice(0, 2)}
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={`${label} profile`}
      className="ledger-avatar-img"
      onError={() => setFailed(true)}
    />
  )
}

export default function FeedbackLedger({ era = 'now', ceoUnlocked, onClose }) {
  const { records, average, overallMood } = useMemo(() => getDecodedFeedback(), [])
  const avgPercent = Math.round((average / 5) * 100)

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <section
        className={`ledger-modal office-era-${era}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ledger-title"
      >
        <header className="ledger-header">
          <div>
            <p className="eyebrow">DECODED LEGACY ARCHIVE</p>
            <h2 id="ledger-title">The Feedback Ledger</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close Feedback Ledger"
          >
            <X size={18} />
          </button>
        </header>

        {/* Summary + Hand-Built Average Rating Bar + Mascot Overall Mood */}
        <div className="ledger-summary">
          <div className="ledger-avg-block">
            <span className="ledger-avg-label">AVERAGE RATING ({records.length} REVIEWS)</span>
            <div className="ledger-avg-score-row">
              <strong>{average.toFixed(1)}</strong>
              <span>/ 5.0</span>
              <StarRow count={Math.round(average)} />
            </div>
            <div className="ledger-bar-track" aria-label={`Average rating bar: ${avgPercent}%`}>
              <div className="ledger-bar-fill" style={{ width: `${avgPercent}%` }} />
            </div>
            <small className="ledger-threshold-note">
              Mood scale: ≥ 4.0 HAPPY · 3.0–3.99 NEUTRAL · &lt; 3.0 SAD
            </small>
          </div>

          <div className="ledger-mascot-mood">
            <BarnabyAvatar
              mood={overallMood}
              era={era}
              ceoUnlocked={ceoUnlocked}
              size="sm"
            />
            <div>
              <span className={`mood-pill mood-${overallMood.toLowerCase()}`}>
                MOOD: {overallMood}
              </span>
              <p>
                {overallMood === 'HAPPY'
                  ? 'Barnaby is beaming—the velvet VIP lounge approves!'
                  : overallMood === 'NEUTRAL'
                    ? 'Barnaby is thoughtfully adjusting his monocle at 3.8 stars.'
                    : 'Barnaby looks downcast—time to win back the crowd!'}
              </p>
            </div>
          </div>
        </div>

        {/* Newest-First Decoded Feedback Cards */}
        <div className="ledger-cards">
          {records.map((item) => (
            <article className="ledger-card" key={item.id}>
              <div className="ledger-card-top">
                <ProfileAvatar src={item.photoUrl} label={item.authorLabel} />
                <div className="ledger-card-meta">
                  <div className="ledger-card-author">
                    <strong>GUEST · {item.authorLabel}</strong>
                    <span className="roman-badge" title={`Roman numeral ${item.roman}`}>
                      {item.roman} / V
                    </span>
                    {item.wasReversed && (
                      <span className="decoded-pill">UN-REVERSED</span>
                    )}
                  </div>
                  <div className="ledger-card-sub">
                    <StarRow count={item.rating} />
                    <time dateTime={new Date(item.timestamp * 1000).toISOString()}>
                      {item.dateIst}
                    </time>
                  </div>
                </div>
              </div>

              <p className="ledger-comment">“{item.comment}”</p>

              <div className="ledger-mascot-reply">
                <MessageSquareQuote size={13} />
                <span>{item.mascotReaction}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
