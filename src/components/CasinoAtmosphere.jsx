import React from 'react'

const FLOATING_CARDS = [
  { rank: 'A', suit: '♥', color: 'red', cls: 'fc-1' },
  { rank: 'A', suit: '♣', color: 'dark', cls: 'fc-2', cornerAccent: '♦' },
  { rank: '♦', suit: '♦', color: 'red', cls: 'fc-3' },
  { rank: 'K', suit: '♠', color: 'dark', cls: 'fc-4' },
]

const FLOATING_CHIPS = [
  { tone: 'crimson', cls: 'fchip-1' },
  { tone: 'teal', cls: 'fchip-2' },
  { tone: 'crimson', cls: 'fchip-3' },
  { tone: 'gold', cls: 'fchip-4' },
  { tone: 'noir', cls: 'fchip-5' },
  { tone: 'teal', cls: 'fchip-6' },
]

const FOIL_SHARDS = [
  { tone: 'copper', cls: 'shard-1' },
  { tone: 'ice', cls: 'shard-2' },
  { tone: 'copper', cls: 'shard-3' },
  { tone: 'crimson', cls: 'shard-4' },
  { tone: 'ice', cls: 'shard-5' },
  { tone: 'copper', cls: 'shard-6' },
  { tone: 'amber', cls: 'shard-7' },
  { tone: 'ice', cls: 'shard-8' },
]

const CRYSTAL_GEMS = [
  'gem-1', 'gem-2', 'gem-3', 'gem-4', 'gem-5', 'gem-6',
]

function FacetedGem({ className }) {
  return (
    <svg
      className={`atmo-gem ${className}`}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <polygon
        points="18,2 31,10 34,21 24,33 12,33 2,21 5,10"
        fill="rgba(225, 244, 255, 0.24)"
        stroke="rgba(255, 255, 255, 0.78)"
        strokeWidth="1"
      />
      <polygon points="18,8 26,14 23,26 13,26 10,14" fill="rgba(255, 255, 255, 0.26)" />
      <line x1="18" y1="2" x2="18" y2="8" stroke="rgba(255,255,255,0.65)" strokeWidth="0.8" />
      <line x1="31" y1="10" x2="26" y2="14" stroke="rgba(255,255,255,0.65)" strokeWidth="0.8" />
      <line x1="5" y1="10" x2="10" y2="14" stroke="rgba(255,255,255,0.65)" strokeWidth="0.8" />
      {/* 4-point starburst glint */}
      <path d="M18 3 L19 10 L26 11 L19 12 L18 19 L17 12 L10 11 L17 10 Z" fill="#ffffff" opacity="0.9" />
    </svg>
  )
}

export default function CasinoAtmosphere({ variant = 'welcome', burst = false }) {
  return (
    <div className={`casino-atmo atmo-${variant} ${burst ? 'is-burst' : ''}`} aria-hidden="true">
      {/* Depth-of-field studio bokeh */}
      <span className="atmo-bokeh bokeh-1" />
      <span className="atmo-bokeh bokeh-2" />
      <span className="atmo-bokeh bokeh-3" />

      {/* Geometric foil confetti shards (copper-gold, ice-blue, crimson) */}
      {FOIL_SHARDS.map((s) => (
        <span key={s.cls} className={`atmo-shard tone-${s.tone} ${s.cls}`} />
      ))}

      {/* Brilliant-cut faceted crystal gems with starburst glints */}
      {CRYSTAL_GEMS.map((cls) => (
        <FacetedGem key={cls} className={cls} />
      ))}

      {/* Glossy 3D-tilted beveled poker chips with white edge stripes */}
      {FLOATING_CHIPS.map((chip) => (
        <div key={chip.cls} className={`atmo-chip tone-${chip.tone} ${chip.cls}`}>
          <span className="chip-inner-ring" />
        </div>
      ))}

      {/* Mid-air tumbling playing cards */}
      {variant !== 'table' &&
        FLOATING_CARDS.map((card) => (
          <div key={card.cls} className={`atmo-card suit-${card.color} ${card.cls}`}>
            <span className="atmo-card-corner">
              {card.rank}
              <small>{card.suit}</small>
            </span>
            {card.cornerAccent && (
              <span className="atmo-card-accent">{card.cornerAccent}</span>
            )}
            <span className="atmo-card-center">{card.suit}</span>
            <span className="atmo-card-corner bottom">
              {card.rank}
              <small>{card.suit}</small>
            </span>
          </div>
        ))}
    </div>
  )
}
