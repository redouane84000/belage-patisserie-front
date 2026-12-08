import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import Playerjs from 'player.js'
import { creditEffectiveWatch, WATCH_HEARTBEAT_INTERVAL_MS } from '../../../server/legal/watchTime.js'

const ALLOW = 'accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen'

function watchTimeClientEnabled() {
  const value = String(import.meta.env.VITE_WATCH_TIME_ENABLED || '').trim().toLowerCase()
  return value === '1' || value === 'true' || value === 'yes' || value === 'on'
}

function newHeartbeatId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const value = Math.random() * 16 | 0
    const picked = char === 'x' ? value : (value & 0x3 | 0x8)
    return picked.toString(16)
  })
}

export default function BunnyLessonPlayer({ src, title, onTimeUpdate, playerRef }) {
  const frameRef = useRef(null)
  const instanceRef = useRef(null)
  const timeRef = useRef(onTimeUpdate)
  const playReported = useRef(false)
  const secondReported = useRef(false)
  const { courseId } = useParams()
  const [playing, setPlaying] = useState(false)
  timeRef.current = onTimeUpdate

  const watchEnabled = useRef(watchTimeClientEnabled())
  const tabIdRef = useRef(newHeartbeatId())
  const playingRef = useRef(false)
  const rateRef = useRef(1)
  const lastMediaRef = useRef(null)
  const lastWallRef = useRef(Date.now())
  const pendingRef = useRef(0)
  const inflightRef = useRef(null)
  const seekGraceRef = useRef(false)
  const seekTimerRef = useRef(0)

  function reportPlayback(mark) {
    if (!courseId) return
    fetch('/api/legal/playback', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, mark }),
    }).catch(() => {})
  }

  function lockKey() {
    return `belage-watch-lock:${courseId || 'none'}`
  }

  function claimWatchLock() {
    if (!courseId) return false
    try {
      const now = Date.now()
      const raw = localStorage.getItem(lockKey())
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed?.tabId && parsed.tabId !== tabIdRef.current && now - Number(parsed.at || 0) < 4000) {
          return false
        }
      }
      localStorage.setItem(lockKey(), JSON.stringify({ tabId: tabIdRef.current, at: now }))
      return true
    } catch {
      return true
    }
  }

  function flushWatch() {
    if (!watchEnabled.current || !courseId) return
    if (!claimWatchLock()) return

    if (!inflightRef.current) {
      const delta = Math.floor(pendingRef.current)
      if (delta < 1) return
      pendingRef.current -= delta
      inflightRef.current = { id: newHeartbeatId(), delta }
    }

    const current = inflightRef.current
    fetch('/api/legal/playback', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId,
        kind: 'watch',
        heartbeatId: current.id,
        deltaSeconds: current.delta,
      }),
    })
      .then((response) => {
        if (response.ok || response.status === 204) {
          inflightRef.current = null
          return
        }
        if (response.status === 401 || response.status === 403) {
          inflightRef.current = null
        }
      })
      .catch(() => {
        // Keep inflight for an idempotent retry after network failure.
      })
  }

  function onEffectiveSample(seconds) {
    if (!watchEnabled.current) return
    const nowMs = Date.now()
    if (!claimWatchLock()) {
      lastMediaRef.current = seconds
      lastWallRef.current = nowMs
      return
    }
    const result = creditEffectiveWatch({
      playing: playingRef.current,
      visible: typeof document === 'undefined' ? true : document.visibilityState === 'visible',
      mediaSeconds: seconds,
      lastMediaSeconds: lastMediaRef.current,
      lastWallMs: lastWallRef.current,
      nowMs,
      playbackRate: rateRef.current,
      seekGrace: seekGraceRef.current,
    })
    lastMediaRef.current = result.nextMediaSeconds
    lastWallRef.current = result.nextWallMs
    if (result.credit > 0) pendingRef.current += result.credit
  }

  useEffect(() => {
    if (!frameRef.current) return undefined
    const player = new Playerjs.Player(frameRef.current)
    instanceRef.current = player
    if (playerRef) playerRef.current = player

    const markSeekGrace = () => {
      seekGraceRef.current = true
      window.clearTimeout(seekTimerRef.current)
      seekTimerRef.current = window.setTimeout(() => {
        seekGraceRef.current = false
      }, 700)
    }

    player.on('play', () => {
      playingRef.current = true
      setPlaying(true)
      lastWallRef.current = Date.now()
      if (!playReported.current) {
        playReported.current = true
        reportPlayback('play')
      }
    })
    player.on('pause', () => {
      playingRef.current = false
      setPlaying(false)
      flushWatch()
    })
    player.on('ended', () => {
      playingRef.current = false
      setPlaying(false)
      flushWatch()
    })
    player.on('seeked', () => {
      markSeekGrace()
      lastMediaRef.current = null
      lastWallRef.current = Date.now()
    })
    player.on('playbackratechange', (rate) => {
      const value = typeof rate === 'number' ? rate : Number(rate)
      if (Number.isFinite(value) && value > 0) rateRef.current = value
    })
    player.on('timeupdate', (payload) => {
      const data = typeof payload === 'string' ? JSON.parse(payload) : payload
      if (typeof data?.seconds === 'number') {
        timeRef.current?.(data.seconds)
        if (data.seconds >= 1 && !secondReported.current) {
          secondReported.current = true
          reportPlayback('second')
        }
        try {
          onEffectiveSample(data.seconds)
        } catch {
          // Watch tracking must never break playback.
        }
      }
    })

    const heartbeat = window.setInterval(() => {
      try { flushWatch() } catch { /* ignore */ }
    }, WATCH_HEARTBEAT_INTERVAL_MS)

    const onVisibility = () => {
      if (document.visibilityState !== 'visible') {
        playingRef.current = false
        try { flushWatch() } catch { /* ignore */ }
      } else {
        lastWallRef.current = Date.now()
        lastMediaRef.current = null
      }
    }
    const onPageHide = () => {
      try { flushWatch() } catch { /* ignore */ }
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onPageHide)

    return () => {
      window.clearInterval(heartbeat)
      window.clearTimeout(seekTimerRef.current)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onPageHide)
      try { flushWatch() } catch { /* ignore */ }
      instanceRef.current = null
      if (playerRef) playerRef.current = null
    }
  }, [playerRef, courseId])

  function toggle() {
    const player = instanceRef.current
    if (!player) return
    if (typeof player.getPaused === 'function') {
      player.getPaused((paused) => {
        if (paused) player.play()
        else player.pause()
      })
      return
    }
    if (playing) player.pause()
    else player.play()
  }

  return (
    <div className="le-player">
      <div className="le-video">
        <iframe
          ref={frameRef}
          title={title}
          src={src}
          allow={ALLOW}
          allowFullScreen
          playsInline
        />
      </div>
      <div className="le-transport">
        <button type="button" onClick={toggle} aria-pressed={playing}>
          {playing ? 'Mettre en pause' : 'Lecture'}
        </button>
      </div>
    </div>
  )
}
