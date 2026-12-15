import { useCallback, useEffect, useRef, useState } from 'react'
import introVideo from '../../assets/pauly-jr-intro.mp4'

const PLAYBACK_RATE = 1.5
const FADE_MS = 300
const FALLBACK_TIMEOUT_MS = 3800

/**
 * Full-screen Pauly Jr. Pictures studio intro played cleanly on initial app entry.
 * Plays at 1.5x speed, covers the entire viewport edge-to-edge, and fades smoothly into the app.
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
    const video = videoRef.current
    if (!video) return
    video.defaultPlaybackRate = PLAYBACK_RATE
    video.playbackRate = PLAYBACK_RATE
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
    const fallback = window.setTimeout(startExit, FALLBACK_TIMEOUT_MS)
    return () => window.clearTimeout(fallback)
  }, [startExit])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pauly Jr. Pictures studio intro"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black transition-opacity duration-300 print:hidden ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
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
        className="h-full w-full object-contain object-center [@media(min-aspect-ratio:4/3)]:object-cover"
      />
    </div>
  )
}
