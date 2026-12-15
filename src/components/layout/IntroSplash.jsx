import { useCallback, useEffect, useRef, useState } from 'react'
import introVideo from '../../assets/pauly-jr-intro.mp4'

const PLAYBACK_RATE = 1.5
const FADE_MS = 300
const FALLBACK_TIMEOUT_MS = 3800

/**
 * Full-screen Pauly Jr. Pictures studio intro played cleanly on initial app entry.
 * On portrait mobile screens, pairs a full-bleed blurred ambient spotlight layer
 * with a softly feathered foreground video so 100% of the screen is covered
 * without cropping the logo; on landscape screens, covers edge-to-edge directly.
 */
export default function IntroSplash({ onComplete }) {
  const [exiting, setExiting] = useState(false)
  const mainVideoRef = useRef(null)
  const ambientVideoRef = useRef(null)
  const completedRef = useRef(false)

  const finish = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    onComplete()
  }, [onComplete])

  const startExit = useCallback(() => {
    setExiting(true)
  }, [])

  const applyPlaybackRate = useCallback((el) => {
    if (!el) return
    el.defaultPlaybackRate = PLAYBACK_RATE
    el.playbackRate = PLAYBACK_RATE
  }, [])

  useEffect(() => {
    applyPlaybackRate(mainVideoRef.current)
    applyPlaybackRate(ambientVideoRef.current)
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
      className={`fixed inset-0 z-[100] h-dvh w-screen overflow-hidden bg-[#060505] transition-opacity duration-300 print:hidden ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Crisp foreground reveal, vertically feathered on portrait to merge into ambient light */}
      <video
        ref={mainVideoRef}
        src={introVideo}
        autoPlay
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={(e) => applyPlaybackRate(e.currentTarget)}
        onPlay={(e) => applyPlaybackRate(e.currentTarget)}
        onEnded={startExit}
        onError={finish}
        className="relative z-10 h-full w-full object-contain object-center [mask-image:linear-gradient(to_bottom,transparent_0%,black_20%,black_80%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_20%,black_80%,transparent_100%)] [@media(min-aspect-ratio:4/3)]:object-cover [@media(min-aspect-ratio:4/3)]:[mask-image:none] [@media(min-aspect-ratio:4/3)]:[-webkit-mask-image:none]"
      />

      {/* Ambient full-screen layer behind so portrait mobile screens have full spotlight & bokeh coverage */}
      <video
        ref={ambientVideoRef}
        src={introVideo}
        autoPlay
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        onLoadedMetadata={(e) => applyPlaybackRate(e.currentTarget)}
        onPlay={(e) => applyPlaybackRate(e.currentTarget)}
        className="pointer-events-none absolute inset-0 z-0 h-full w-full scale-125 object-cover object-center opacity-85 blur-xl [@media(min-aspect-ratio:4/3)]:hidden"
      />
    </div>
  )
}
