import React, { useState } from 'react'
import emeraldLoungeImg from '../assets/emerald-lounge.jpg'

export default function LoginVideoBackground() {
  const [videoFailed, setVideoFailed] = useState(false)

  return (
    <div className="login-video-bg" aria-hidden="true">
      {/* Fallback poster backdrop if no video file exists yet or playback fails */}
      <img
        src={emeraldLoungeImg}
        alt=""
        className={`login-video-fallback ${videoFailed ? 'is-visible' : ''}`}
      />

      {!videoFailed && (
        <video
          className="login-video-media"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster={emeraldLoungeImg}
          onError={() => setVideoFailed(true)}
        >
          <source src="/videos/casino-login.webm" type="video/webm" />
          <source
            src="/videos/casino-login.mp4"
            type="video/mp4"
            onError={() => setVideoFailed(true)}
          />
        </video>
      )}

      {/* Subtle Monte Carlo emerald, black & warm brass/gold overlay for form contrast */}
      <div className="login-video-overlay" />
    </div>
  )
}
