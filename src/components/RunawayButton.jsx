import React, { useRef, useState } from 'react'

const SAFE_JUMPS = [
  { x: 32, y: -22 },
  { x: -32, y: 18 },
  { x: 22, y: 24 },
]

export default function RunawayButton({
  children,
  className = '',
  onChase,
  onClick,
  type = 'button',
  disabled = false,
  ...rest
}) {
  const [attempts, setAttempts] = useState(0)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [surrendered, setSurrendered] = useState(false)
  const keyboardFocusRef = useRef(false)

  const handlePointerEnter = () => {
    if (disabled || surrendered || keyboardFocusRef.current) return
    if (attempts < 3) {
      const nextAttempt = attempts + 1
      const jump = SAFE_JUMPS[attempts % SAFE_JUMPS.length]
      setAttempts(nextAttempt)
      setOffset(jump)
      onChase?.(nextAttempt, false)
    } else {
      setSurrendered(true)
      setOffset({ x: 0, y: 0 })
      onChase?.(4, true)
    }
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${className} runaway-btn ${attempts > 0 && !surrendered ? 'is-dodging' : ''}`}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
      onMouseEnter={handlePointerEnter}
      onFocus={() => {
        keyboardFocusRef.current = true
      }}
      onBlur={() => {
        keyboardFocusRef.current = false
      }}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  )
}
