import React, { useEffect, useMemo, useRef, useState } from 'react'
import { WHEEL_NUMBERS, getNumberColor } from '../utils/roulette'

const CX = 200
const CY = 200
const SLICE_DEG = 360 / WHEEL_NUMBERS.length
const OUTER_POCKET_R = 152
const NUMBER_R = 136
const INNER_POCKET_R = 104
const BALL_TRACK_R = 168
const BALL_POCKET_R = 113
const SPIN_DURATION_MS = 4300

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180
  return {
    x: cx + r * Math.sin(rad),
    y: cy - r * Math.cos(rad),
  }
}

function wedgePath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg)
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg)
  const p3 = polarToCartesian(cx, cy, rInner, endDeg)
  const p4 = polarToCartesian(cx, cy, rInner, startDeg)
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ')
}

export default function RouletteWheel({
  spinning,
  winningNumber,
  spinId,
  onSpinComplete,
  onBallDrop,
}) {
  const [frame, setFrame] = useState({
    wheelDeg: 0,
    ballDeg: 0,
    ballR: BALL_POCKET_R,
    settled: true,
  })

  const stateRef = useRef({
    wheelDeg: 0,
    ballDeg: 0,
    ballR: BALL_POCKET_R,
    lastTime: 0,
    spinningActive: false,
    spinStart: 0,
    startRelTravel: 0,
    targetIndex: 0,
    droppedNotified: false,
    completeNotified: false,
  })

  const callbacksRef = useRef({ onSpinComplete, onBallDrop })
  callbacksRef.current = { onSpinComplete, onBallDrop }

  useEffect(() => {
    if (!spinId || winningNumber === null || winningNumber === undefined) return
    const s = stateRef.current
    const targetIdx = WHEEL_NUMBERS.indexOf(winningNumber)
    if (targetIdx === -1) return

    const targetWorldNow = s.wheelDeg + targetIdx * SLICE_DEG
    let diff = ((s.ballDeg - targetWorldNow) % 360 + 360) % 360
    if (diff > 180) diff -= 360

    s.targetIndex = targetIdx
    s.spinStart = performance.now()
    s.startRelTravel = diff - 5 * 360
    s.spinningActive = true
    s.droppedNotified = false
    s.completeNotified = false
  }, [spinId, winningNumber])

  useEffect(() => {
    let rafId = 0

    const tick = (now) => {
      const s = stateRef.current
      if (!s.lastTime) s.lastTime = now
      const dt = Math.min((now - s.lastTime) / 1000, 0.05)
      s.lastTime = now

      let speed = 22
      if (s.spinningActive) {
        const elapsed = now - s.spinStart
        const p = Math.min(elapsed / SPIN_DURATION_MS, 1)
        speed = 22 + 95 * Math.pow(1 - p, 1.4)
        s.wheelDeg = (s.wheelDeg + speed * dt) % 360000

        const ease = 1 - Math.pow(1 - p, 3)
        const rel = s.startRelTravel * (1 - ease)
        s.ballDeg = s.wheelDeg + s.targetIndex * SLICE_DEG + rel

        if (p < 0.58) {
          s.ballR = BALL_TRACK_R
        } else if (p < 0.86) {
          const dp = (p - 0.58) / 0.28
          const dropEase = dp * dp * (3 - 2 * dp)
          s.ballR = BALL_TRACK_R - (BALL_TRACK_R - BALL_POCKET_R) * dropEase
        } else {
          if (!s.droppedNotified) {
            s.droppedNotified = true
            callbacksRef.current.onBallDrop?.()
          }
          const bp = (p - 0.86) / 0.14
          const bounce = Math.abs(Math.sin(bp * Math.PI * 2.5)) * (1 - bp) * 6.5
          s.ballR = BALL_POCKET_R + bounce
        }

        if (p >= 1) {
          s.spinningActive = false
          s.ballR = BALL_POCKET_R
          s.ballDeg = s.wheelDeg + s.targetIndex * SLICE_DEG
          if (!s.completeNotified) {
            s.completeNotified = true
            callbacksRef.current.onSpinComplete?.()
          }
        }
      } else {
        s.wheelDeg = (s.wheelDeg + speed * dt) % 360000
        s.ballDeg = s.wheelDeg + s.targetIndex * SLICE_DEG
        s.ballR = BALL_POCKET_R
      }

      setFrame({
        wheelDeg: s.wheelDeg,
        ballDeg: s.ballDeg,
        ballR: s.ballR,
        settled: !s.spinningActive,
      })

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  const slices = useMemo(() => {
    return WHEEL_NUMBERS.map((num, idx) => {
      const startDeg = idx * SLICE_DEG - SLICE_DEG / 2
      const endDeg = startDeg + SLICE_DEG
      const midDeg = idx * SLICE_DEG
      const color = getNumberColor(num)
      const fill = color === 'green' ? '#168743' : color === 'red' ? '#b81f24' : '#15181e'
      const innerFill = color === 'green' ? '#106632' : color === 'red' ? '#8f171b' : '#0d0f14'
      const numPos = polarToCartesian(CX, CY, NUMBER_R, midDeg)

      return {
        num,
        idx,
        midDeg,
        numPos,
        outerPath: wedgePath(CX, CY, OUTER_POCKET_R, 121, startDeg, endDeg),
        pocketPath: wedgePath(CX, CY, 121, INNER_POCKET_R, startDeg, endDeg),
        fretStart: polarToCartesian(CX, CY, OUTER_POCKET_R, startDeg),
        fretEnd: polarToCartesian(CX, CY, INNER_POCKET_R, startDeg),
        fill,
        innerFill,
      }
    })
  }, [])

  const deflectors = useMemo(() => {
    return Array.from({ length: 8 }, (_, idx) => {
      const angle = idx * 45 + 22.5
      const pos = polarToCartesian(CX, CY, 161, angle)
      return { idx, angle, pos }
    })
  }, [])

  const ballPos = polarToCartesian(CX, CY, frame.ballR, frame.ballDeg)

  return (
    <div className={`roulette-wheel-wrap ${spinning ? 'is-spinning' : ''}`}>
      <div className="wheel-shadow-plate" aria-hidden="true" />
      <svg
        className="roulette-wheel-svg"
        viewBox="0 0 400 400"
        role="img"
        aria-label={
          spinning
            ? 'European roulette wheel spinning'
            : winningNumber !== null && winningNumber !== undefined
              ? `European roulette wheel, ball resting on ${winningNumber}`
              : 'European roulette wheel continuously rotating'
        }
      >
        <defs>
          <radialGradient id="mahoganyBowl" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#9e451b" />
            <stop offset="48%" stopColor="#6b280c" />
            <stop offset="82%" stopColor="#3d1404" />
            <stop offset="100%" stopColor="#1b0903" />
          </radialGradient>
          <radialGradient id="ballTrackGrad" cx="50%" cy="50%" r="50%">
            <stop offset="72%" stopColor="#261007" />
            <stop offset="88%" stopColor="#5a2c15" />
            <stop offset="96%" stopColor="#b08846" />
            <stop offset="100%" stopColor="#3d2210" />
          </radialGradient>
          <radialGradient id="innerConeGrad" cx="44%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#8a3c19" />
            <stop offset="55%" stopColor="#4f1c08" />
            <stop offset="100%" stopColor="#240b03" />
          </radialGradient>
          <radialGradient id="chromeHub" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="28%" stopColor="#dfe5ec" />
            <stop offset="65%" stopColor="#8f9aa8" />
            <stop offset="100%" stopColor="#3d4551" />
          </radialGradient>
          <linearGradient id="brassGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5de9d" />
            <stop offset="45%" stopColor="#c99c4a" />
            <stop offset="100%" stopColor="#77551f" />
          </linearGradient>
          <radialGradient id="ivoryBall" cx="32%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#f2eee4" />
            <stop offset="100%" stopColor="#9fa2a8" />
          </radialGradient>
          <radialGradient id="studioSheen" cx="35%" cy="25%" r="65%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.03)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.22)" />
          </radialGradient>
        </defs>

        {/* Outer Mahogany Bowl */}
        <circle cx={CX} cy={CY} r="196" fill="url(#mahoganyBowl)" stroke="#150703" strokeWidth="4" />
        <circle cx={CX} cy={CY} r="186" fill="none" stroke="rgba(245, 200, 128, 0.28)" strokeWidth="1.5" />

        {/* Ball Track */}
        <circle cx={CX} cy={CY} r="176" fill="url(#ballTrackGrad)" stroke="#b38840" strokeWidth="2" />
        <circle cx={CX} cy={CY} r="154" fill="#170b06" stroke="#c89f52" strokeWidth="2" />

        {/* Brass Deflectors */}
        {deflectors.map((d) => (
          <g key={d.idx} transform={`translate(${d.pos.x}, ${d.pos.y}) rotate(${d.angle})`}>
            <polygon
              points={d.idx % 2 === 0 ? '0,-5 9,0 0,5 -9,0' : '0,-8 4,0 0,8 -4,0'}
              fill="url(#brassGold)"
              stroke="#4f3611"
              strokeWidth="0.7"
            />
          </g>
        ))}

        {/* Continuously Rotating Wheel Rotor */}
        <g transform={`rotate(${frame.wheelDeg} ${CX} ${CY})`}>
          {slices.map((s) => {
            const isWin =
              frame.settled &&
              winningNumber !== null &&
              winningNumber !== undefined &&
              s.num === winningNumber
            return (
              <g key={s.num}>
                <path
                  d={s.outerPath}
                  fill={s.fill}
                  stroke={isWin ? '#f7d97e' : 'rgba(229, 198, 125, 0.65)'}
                  strokeWidth={isWin ? '1.8' : '0.65'}
                />
                <path
                  d={s.pocketPath}
                  fill={s.innerFill}
                  stroke={isWin ? '#f7d97e' : 'rgba(229, 198, 125, 0.5)'}
                  strokeWidth={isWin ? '1.8' : '0.65'}
                />
                {isWin && (
                  <path
                    d={wedgePath(CX, CY, OUTER_POCKET_R, INNER_POCKET_R, s.idx * SLICE_DEG - SLICE_DEG / 2, s.idx * SLICE_DEG + SLICE_DEG / 2)}
                    fill="rgba(255, 224, 120, 0.22)"
                  />
                )}
                <line
                  x1={s.fretStart.x}
                  y1={s.fretStart.y}
                  x2={s.fretEnd.x}
                  y2={s.fretEnd.y}
                  stroke="url(#brassGold)"
                  strokeWidth="1.2"
                />
                <text
                  x={s.numPos.x}
                  y={s.numPos.y}
                  fill="#f7f5ee"
                  fontSize="10.2"
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(${s.midDeg} ${s.numPos.x} ${s.numPos.y})`}
                >
                  {s.num}
                </text>
              </g>
            )
          })}

          {/* Gold Separator Rings */}
          <circle cx={CX} cy={CY} r={OUTER_POCKET_R} fill="none" stroke="url(#brassGold)" strokeWidth="2.2" />
          <circle cx={CX} cy={CY} r="121" fill="none" stroke="url(#brassGold)" strokeWidth="1.5" />
          <circle cx={CX} cy={CY} r={INNER_POCKET_R} fill="none" stroke="url(#brassGold)" strokeWidth="2.2" />

          {/* Inner Wood Cone */}
          <circle cx={CX} cy={CY} r="102" fill="url(#innerConeGrad)" />
          <circle cx={CX} cy={CY} r="84" fill="none" stroke="rgba(229, 189, 114, 0.25)" strokeWidth="1" />

          {/* Rotating Turret Arms */}
          <g>
            {[0, 90, 180, 270].map((deg) => {
              const tip = polarToCartesian(CX, CY, 44, deg)
              return (
                <g key={deg}>
                  <line
                    x1={CX}
                    y1={CY}
                    x2={tip.x}
                    y2={tip.y}
                    stroke="url(#chromeHub)"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <circle cx={tip.x} cy={tip.y} r="5.5" fill="url(#chromeHub)" stroke="#4c5561" strokeWidth="0.8" />
                </g>
              )
            })}
          </g>
        </g>

        {/* Center Metallic Spindle (stationary specular highlight) */}
        <circle cx={CX} cy={CY} r="28" fill="url(#brassGold)" stroke="#3e2c0f" strokeWidth="1.5" />
        <circle cx={CX} cy={CY} r="21" fill="url(#chromeHub)" stroke="#58616e" strokeWidth="1" />
        <circle cx={CX} cy={CY} r="9" fill="url(#chromeHub)" />

        {/* Ivory Roulette Ball */}
        <g>
          <circle cx={ballPos.x + 1.5} cy={ballPos.y + 2} r="6.4" fill="rgba(0,0,0,0.45)" />
          <circle
            cx={ballPos.x}
            cy={ballPos.y}
            r="6"
            fill="url(#ivoryBall)"
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="0.6"
          />
        </g>

        {/* Studio Gloss Overlay */}
        <circle cx={CX} cy={CY} r="194" fill="url(#studioSheen)" pointerEvents="none" />
      </svg>
    </div>
  )
}
