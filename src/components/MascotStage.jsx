import React, { useEffect, useRef, useState } from 'react'
import { Award, ChevronDown, ChevronUp, MessageSquare, Sparkles, ThumbsUp } from 'lucide-react'
import BarnabyAvatar from './BarnabyAvatar'
import { MASCOT_NAME, MASCOT_TITLE } from '../utils/mascot'

export default function MascotStage({
  mood,
  era,
  bubbleText,
  bubbleVisible,
  animKey,
  ceoUnlocked,
  onOpenInterview,
  onOpenFeedback,
  onOpenRoastForm,
  onPingMascot,
}) {
  const [minimized, setMinimized] = useState(false)
  const prevMoodRef = useRef(mood)

  useEffect(() => {
    if (prevMoodRef.current !== mood) {
      prevMoodRef.current = mood
    }
  }, [mood])

  return (
    <aside
      className={`mascot-dock ${minimized ? 'is-minimized' : ''}`}
      aria-label="Barnaby mascot companion"
    >
      {!minimized && bubbleVisible && bubbleText && (
        <div className="mascot-bubble" role="status" aria-live="polite">
          <p>{bubbleText}</p>
        </div>
      )}

      <div className="mascot-card">
        <button
          type="button"
          className="mascot-avatar-btn"
          onClick={onPingMascot}
          title="Click Barnaby for a pit-boss remark"
        >
          <BarnabyAvatar
            mood={mood}
            era={era}
            ceoUnlocked={ceoUnlocked}
            size="sm"
            animKey={animKey}
          />
        </button>

        {!minimized && (
          <div className="mascot-meta">
            <div className="mascot-name-row">
              <strong>{MASCOT_NAME}</strong>
              <span className={`mood-pill mood-${mood.toLowerCase().replace(/\s+/g, '-')}`}>
                {mood}
              </span>
            </div>
            <span className="mascot-role">
              {ceoUnlocked ? (
                <>
                  <Award size={11} /> Employee of the Month
                </>
              ) : (
                MASCOT_TITLE
              )}
            </span>
            <div className="mascot-quick-links">
              <button type="button" onClick={onOpenInterview}>
                <Sparkles size={11} /> Interview
              </button>
              <button type="button" onClick={onOpenFeedback}>
                <MessageSquare size={11} /> Reviews
              </button>
              <button type="button" onClick={onOpenRoastForm}>
                <ThumbsUp size={11} /> Form
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          className="mascot-toggle-btn"
          onClick={() => setMinimized((m) => !m)}
          aria-label={minimized ? 'Expand Barnaby' : 'Minimize Barnaby'}
          title={minimized ? 'Expand Barnaby' : 'Minimize Barnaby'}
        >
          {minimized ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>
    </aside>
  )
}
