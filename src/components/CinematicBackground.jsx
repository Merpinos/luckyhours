import React, { useEffect, useState } from 'react'
import emeraldLoungeImg from '../assets/emerald-lounge.jpg'

export default function CinematicBackground() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return undefined

    let rafId = 0
    const handleMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        setParallax({
          x: Math.round(nx * -10 * 10) / 10,
          y: Math.round(ny * -8 * 10) / 10,
        })
      })
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', handleMove)
    }
  }, [])

  return (
    <div className="cinematic-bg" aria-hidden="true">
      <div
        className="cinematic-bg-parallax"
        style={{
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
        }}
      >
        <img
          src={emeraldLoungeImg}
          alt=""
          className="cinematic-bg-photo"
          decoding="async"
        />
      </div>
      <div className="cinematic-bg-chandelier" />
      <div className="cinematic-bg-vignette" />
    </div>
  )
}
