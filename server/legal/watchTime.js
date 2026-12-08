export const WATCH_MILESTONES = [1, 30, 60, 300, 600]
export const WATCH_HEARTBEAT_MAX_SECONDS = 30
export const WATCH_HEARTBEAT_INTERVAL_MS = 15_000

export function isWatchTimeEnabled(env = process.env) {
  const value = String(env.WATCH_TIME_ENABLED || '').trim().toLowerCase()
  return value === '1' || value === 'true' || value === 'yes' || value === 'on'
}

const HEARTBEAT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function parseWatchHeartbeat(body) {
  const courseId = String(body?.courseId || '')
  const heartbeatId = String(body?.heartbeatId || '')
  const deltaRaw = Number(body?.deltaSeconds)
  if (!HEARTBEAT_ID.test(heartbeatId)) return null
  if (!Number.isFinite(deltaRaw)) return null
  const deltaSeconds = Math.max(0, Math.min(WATCH_HEARTBEAT_MAX_SECONDS, Math.floor(deltaRaw)))
  if (deltaSeconds < 1) return null
  return { courseId, heartbeatId, deltaSeconds }
}

/** Pure helper used by the client accumulator and unit tests. */
export function creditEffectiveWatch({
  playing,
  visible = true,
  mediaSeconds,
  lastMediaSeconds,
  lastWallMs,
  nowMs,
  playbackRate = 1,
  seekGrace = false,
}) {
  if (!playing || !visible || seekGrace) {
    return {
      credit: 0,
      nextMediaSeconds: mediaSeconds,
      nextWallMs: nowMs,
      skipped: true,
    }
  }
  if (typeof mediaSeconds !== 'number' || !Number.isFinite(mediaSeconds)) {
    return {
      credit: 0,
      nextMediaSeconds: lastMediaSeconds,
      nextWallMs: nowMs,
      skipped: true,
    }
  }
  if (typeof lastMediaSeconds !== 'number' || !Number.isFinite(lastMediaSeconds)) {
    return {
      credit: 0,
      nextMediaSeconds: mediaSeconds,
      nextWallMs: nowMs,
      skipped: true,
    }
  }

  const mediaDelta = mediaSeconds - lastMediaSeconds
  const wallDelta = Math.max(0, (nowMs - lastWallMs) / 1000)
  const rate = Math.min(2.5, Math.max(0.5, Number(playbackRate) || 1))

  // Seek, rewind, or stall: never invent watch time from cursor jumps.
  if (mediaDelta <= 0) {
    return {
      credit: 0,
      nextMediaSeconds: mediaSeconds,
      nextWallMs: nowMs,
      skipped: mediaDelta < 0,
    }
  }
  if (mediaDelta > wallDelta * rate + 1.25) {
    return {
      credit: 0,
      nextMediaSeconds: mediaSeconds,
      nextWallMs: nowMs,
      skipped: true,
    }
  }

  const credit = Math.min(mediaDelta, wallDelta * rate + 0.25)
  return {
    credit: credit > 0 ? credit : 0,
    nextMediaSeconds: mediaSeconds,
    nextWallMs: nowMs,
    skipped: false,
  }
}

export function wallCapSeconds(lastWatchAcceptedAt, now = new Date(), max = WATCH_HEARTBEAT_MAX_SECONDS) {
  if (!lastWatchAcceptedAt) return max
  const elapsed = Math.floor((now.getTime() - new Date(lastWatchAcceptedAt).getTime()) / 1000) + 2
  return Math.max(0, Math.min(max, elapsed))
}

export function estimateMilestoneCrossing({
  watchedBefore,
  watchedAfter,
  acceptedSeconds,
  recordedAt,
  threshold,
}) {
  if (!(watchedBefore < threshold && watchedAfter >= threshold)) return null
  const recorded = new Date(recordedAt)
  const estimatedMs = recorded.getTime() - Math.max(0, watchedAfter - threshold) * 1000
  const windowStart = recorded.getTime() - Math.max(0, acceptedSeconds) * 1000
  return new Date(Math.min(recorded.getTime(), Math.max(windowStart, estimatedMs)))
}

export function hasEffectiveWatchMeasurement(row) {
  return Boolean(row?.watch_tracking_started_at) || Number(row?.watched_seconds || 0) > 0
}
