import React from 'react'

export default function BarnabyAvatar({
  mood = 'HAPPY',
  era = 'now',
  ceoUnlocked = false,
  size = 'md',
  animKey = 0,
}) {
  const moodSlug = mood.toLowerCase().replace(/\s+/g, '-')

  return (
    <div
      key={`${moodSlug}-${animKey}`}
      className={`barnaby-3d-wrap size-${size} mood-${moodSlug} era-look-${era}`}
      aria-label={`Barnaby mascot looking ${mood.toLowerCase()}`}
    >
      <div className="barnaby-3d-head">
        {/* CEO Top Hat unlocked by winning Hire or Fire */}
        {ceoUnlocked && (
          <div className="barnaby-ceo-hat" title="Employee of the Month CEO Outfit">
            <span className="hat-crown" />
            <span className="hat-band" />
            <span className="hat-brim" />
          </div>
        )}

        {/* Owl Ear Tufts */}
        <span className="barnaby-tuft left" />
        <span className="barnaby-tuft right" />

        {/* Face Disc */}
        <div className="barnaby-face">
          <div className="barnaby-brows">
            <span className="brow left" />
            <span className="brow right" />
          </div>

          <div className="barnaby-eyes">
            <span className="eye left">
              <span className="pupil" />
              <span className="eyelid" />
            </span>
            <span className="eye right">
              <span className="pupil" />
              <span className="eyelid" />
              {/* Gold Pit-Boss Monocle */}
              <span className="monocle" />
            </span>
          </div>

          {/* 2077 Cyber Visor */}
          {era === '2077' && <span className="barnaby-visor" />}

          <span className="barnaby-beak" />
          <span className="barnaby-mouth" />
        </div>

        {/* Velvet Bow Tie */}
        <div className="barnaby-bowtie">
          <span className="bow-wing left" />
          <span className="bow-knot" />
          <span className="bow-wing right" />
        </div>
      </div>
    </div>
  )
}
