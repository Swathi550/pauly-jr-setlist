import { useCallback, useEffect, useRef, useState } from 'react'
import introVideo from '../../assets/pauly-jr-intro.mp4'
import goldEmblem from '../../assets/pauly-jr-emblem-gold.png'

const PLAYBACK_RATE = 1.5
const FADE_MS = 300
const PORTRAIT_DURATION_MS = 2700
const FALLBACK_TIMEOUT_MS = 3800

const BOKEH_PARTICLES = [
  { left: '12%', top: '18%', size: 6, delay: '0.1s' },
  { left: '82%', top: '14%', size: 8, delay: '0.3s' },
  { left: '26%', top: '34%', size: 5, delay: '0.2s' },
  { left: '72%', top: '28%', size: 10, delay: '0.4s' },
  { left: '18%', top: '62%', size: 9, delay: '0.15s' },
  { left: '85%', top: '58%', size: 6, delay: '0.35s' },
  { left: '34%', top: '76%', size: 7, delay: '0.25s' },
  { left: '66%', top: '78%', size: 8, delay: '0.05s' },
  { left: '48%', top: '20%', size: 5, delay: '0.45s' },
  { left: '14%', top: '84%', size: 6, delay: '0.2s' },
  { left: '78%', top: '86%', size: 7, delay: '0.3s' },
  { left: '54%', top: '88%', size: 5, delay: '0.1s' },
]

/**
 * Full-screen Pauly Jr. Pictures studio intro played on initial app entry.
 * - Portrait / mobile (< 4:3 aspect ratio): dedicated full-screen vertical 9:16
 *   golden spotlight & bokeh animation revealing the Pauly Jr. Pictures emblem.
 * - Landscape / desktop (>= 4:3 aspect ratio): full-screen widescreen MP4 video at 1.5x speed.
 */
export default function IntroSplash({ onComplete }) {
  const [exiting, setExiting] = useState(false)
  const videoRef = useRef(null)
  const completedRef = useRef(false)

  const finish = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    onComplete()
  }, [onComplete])

  const startExit = useCallback(() => {
    setExiting(true)
  }, [])

  const applyPlaybackRate = useCallback(() => {
    const el = videoRef.current
    if (!el) return
    el.defaultPlaybackRate = PLAYBACK_RATE
    el.playbackRate = PLAYBACK_RATE
  }, [])

  useEffect(() => {
    applyPlaybackRate()
  }, [applyPlaybackRate])

  useEffect(() => {
    if (!exiting) return undefined
    const timer = window.setTimeout(finish, FADE_MS)
    return () => window.clearTimeout(timer)
  }, [exiting, finish])

  useEffect(() => {
    const isLandscape =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(min-aspect-ratio: 4/3)').matches

    const timeoutMs = isLandscape ? FALLBACK_TIMEOUT_MS : PORTRAIT_DURATION_MS
    const fallback = window.setTimeout(startExit, timeoutMs)
    return () => window.clearTimeout(fallback)
  }, [startExit])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pauly Jr. Pictures studio intro"
      className={`fixed inset-0 z-[100] h-dvh w-screen overflow-hidden bg-[#050403] transition-opacity duration-300 print:hidden ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Widescreen / desktop video (landscape viewports) */}
      <video
        ref={videoRef}
        src={introVideo}
        autoPlay
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={applyPlaybackRate}
        onPlay={applyPlaybackRate}
        onEnded={startExit}
        onError={finish}
        className="hidden h-full w-full object-cover object-center [@media(min-aspect-ratio:4/3)]:block"
      />

      {/* Native vertical studio intro animation (portrait / mobile viewports) */}
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_42%,#2A1F0A_0%,#0B0804_55%,#040302_100%)] [@media(min-aspect-ratio:4/3)]:hidden">
        {/* Sweeping golden spotlight beam spanning full vertical height */}
        <div
          aria-hidden="true"
          className="intro-beam-sweep pointer-events-none absolute -top-1/4 left-[-25%] h-[160%] w-[150%] bg-[conic-gradient(from_145deg_at_25%_12%,transparent_0deg,rgba(255,213,13,0.28)_18deg,rgba(255,235,140,0.42)_28deg,rgba(255,213,13,0.16)_42deg,transparent_64deg)] blur-2xl"
        />

        {/* Warm golden center flare behind emblem */}
        <div
          aria-hidden="true"
          className="intro-flare-pulse pointer-events-none absolute h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(255,220,90,0.45)_0%,rgba(255,213,13,0.16)_42%,transparent_72%)] blur-xl"
        />

        {/* Floating golden bokeh dust particles */}
        {BOKEH_PARTICLES.map((p, index) => (
          <span
            key={index}
            aria-hidden="true"
            style={{ left: p.left, top: p.top, width: p.size, height: p.size, animationDelay: p.delay }}
            className="intro-dust pointer-events-none absolute rounded-full bg-[#FFD50D] blur-[1px]"
          />
        ))}

        {/* Pauly Jr. Pictures golden emblem */}
        <img
          src={goldEmblem}
          alt="Pauly Jr. Pictures"
          className="intro-emblem-reveal relative z-10 w-[76vw] max-w-[340px] select-none object-contain"
        />
      </div>
    </div>
  )
}
